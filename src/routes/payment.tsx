// src/routes/payment.tsx
import { useState, useEffect, useId } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { courseIndex as courses } from "@/lib/course-index";
import {
  getPaymentConfig,
  submitPayment,
  isCourseUnlocked,
  type PaymentConfig,
} from "@/lib/payment-service";
import { buildUpiUri, getUpiQrCodeUrl } from "@/lib/qr-generator";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import {
  QrCode,
  Copy,
  Check,
  Upload,
  Image as ImageIcon,
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  Lock,
  Sparkles,
  AlertCircle,
  ExternalLink,
  CheckCircle2,
} from "lucide-react";

export const Route = createFileRoute("/payment")({
  validateSearch: (search: Record<string, unknown>): { course?: string } => {
    return {
      course: typeof search.course === "string" ? search.course : undefined,
    };
  },
  component: PaymentPage,
});

// Requests live in localStorage (~5 MB in total), so a raw phone screenshot can make the
// submission fail after the student has already paid. Downscale it first.
async function shrinkImage(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff"; // JPEG has no transparency
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.7);
}

function PaymentPage() {
  const { course: searchCourse } = Route.useSearch();
  const navigate = useNavigate();
  const config = getPaymentConfig();

  // Selected course state
  const courseKeys = Object.keys(courses);
  const initialCourse = searchCourse && courses[searchCourse] ? searchCourse : courseKeys[0] || "";
  const [selectedCourseId, setSelectedCourseId] = useState(initialCourse);

  const selectedCourse = courses[selectedCourseId];
  const experimentsCount = selectedCourse?.experiments.length || 0;

  // Form states
  const [studentId, setStudentId] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [utrNumber, setUtrNumber] = useState("");
  const [screenshotData, setScreenshotData] = useState<string>("");
  const [screenshotFileName, setScreenshotFileName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [isAlreadyUnlocked, setIsAlreadyUnlocked] = useState(false);

  // Auto-populate from Supabase auth session if available
  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        if (!studentId) setStudentId(user.email || user.id);
        supabase
          .from("profiles")
          .select("name")
          .eq("id", user.id)
          .single()
          .then(({ data }) => {
            if (data?.name && !fullName) {
              setFullName(data.name);
            }
          });
      } else {
        // Fall back to saved local user ID if any
        const savedId = localStorage.getItem("vlms_user_id");
        if (savedId && !studentId) setStudentId(savedId);
      }
    });
  }, []);

  // Check if course is already unlocked
  useEffect(() => {
    if (selectedCourseId) {
      const unlocked = isCourseUnlocked(selectedCourseId, studentId);
      setIsAlreadyUnlocked(unlocked);
    }
  }, [selectedCourseId, studentId]);

  // UPI deep link & QR Code
  const upiUri = buildUpiUri({
    upiId: config.upiId,
    payeeName: config.payeeName,
    amount: config.coursePrice,
    transactionNote: `VLMS ${selectedCourse?.title || "Course"} Access`,
  });

  const qrCodeUrl = getUpiQrCodeUrl(upiUri, 320);

  const handleCopyUpi = () => {
    navigator.clipboard.writeText(config.upiId);
    setCopiedUpi(true);
    toast.success("UPI ID copied to clipboard!");
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  // Handle screenshot image upload and base64 conversion
  const handleImageUpload = async (file: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please upload an image file (JPG, PNG, WEBP)");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      toast.error("File size must be under 8MB");
      return;
    }

    setScreenshotFileName(file.name);
    try {
      setScreenshotData(await shrinkImage(file));
      toast.success("Payment screenshot uploaded!");
    } catch {
      setScreenshotFileName("");
      toast.error("Could not read that image. Please try a JPG or PNG screenshot.");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedCourseId) {
      toast.error("Please select a course to unlock.");
      return;
    }

    if (!studentId.trim()) {
      toast.error("Please enter your Student ID or Registered Email.");
      return;
    }

    if (!fullName.trim()) {
      toast.error("Please enter your full name.");
      return;
    }

    const cleanUtr = utrNumber.trim();
    if (!cleanUtr || cleanUtr.length < 8) {
      toast.error("Please enter a valid 12-digit UPI UTR / Transaction Reference ID.");
      return;
    }

    if (!screenshotData) {
      toast.error("Please upload the payment screenshot / receipt.");
      return;
    }

    setIsSubmitting(true);

    try {
      // Save student ID for future convenience
      localStorage.setItem("vlms_user_id", studentId.trim());

      const request = submitPayment({
        userId: studentId.trim(),
        userName: fullName.trim(),
        userPhone: phone.trim() || undefined,
        courseId: selectedCourseId,
        courseTitle: selectedCourse?.title || selectedCourseId,
        utrNumber: cleanUtr,
        screenshotData,
        amount: config.coursePrice,
      });

      toast.success("Payment submitted successfully! Directing to verification...");
      setTimeout(() => {
        navigate({
          to: "/verification",
          search: { id: request.id },
        });
      }, 700);
    } catch (err) {
      console.error("Submission failed:", err);
      toast.error("Failed to submit payment. Please try again.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
      {/* Back button */}
      <div className="mb-6 flex items-center justify-between">
        <Link
          to="/course/$courseId"
          params={{ courseId: selectedCourseId }}
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="size-4" />
          <span>Back to {selectedCourse?.title ? selectedCourse.title : "Courses"}</span>
        </Link>

        <Link
          to="/verification"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-cyan hover:underline"
        >
          <ShieldCheck className="size-4" />
          <span>Track Verification Status</span>
        </Link>
      </div>

      {/* Header */}
      <div className="text-center max-w-2xl mx-auto mb-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-xs font-semibold text-amber-500 mb-3">
          <Sparkles className="size-3.5" />
          <span>Student Discount: Flat ₹50 Per Course</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold font-display tracking-tight text-foreground">
          Course Unlock & Payment Desk
        </h1>
        <p className="mt-2 text-sm sm:text-base text-muted-foreground">
          Scan the official UPI QR code below, pay <span className="font-bold text-foreground">₹{config.coursePrice}</span>, and upload your payment receipt for instant admin approval.
        </p>
      </div>

      {/* Already Unlocked Banner */}
      {isAlreadyUnlocked && (
        <div className="mb-8 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="size-5 text-emerald-500 shrink-0" />
            <div>
              <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                This course is already unlocked for you!
              </p>
              <p className="text-xs text-muted-foreground">
                You already have full access to the handbook and all experiments.
              </p>
            </div>
          </div>
          <Link
            to="/course/$courseId"
            params={{ courseId: selectedCourseId }}
            className="px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs hover:bg-emerald-400 transition-colors"
          >
            Go to Course
          </Link>
        </div>
      )}

      {/* Main Grid: Payment Details & Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column (5 cols): QR Code & Course Summary */}
        <div className="lg:col-span-5 space-y-6">
          {/* Course Selection Card */}
          <div className="p-6 rounded-3xl border border-border/60 bg-card/70 backdrop-blur-md shadow-xl">
            <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
              Select Course to Unlock
            </label>
            <select
              value={selectedCourseId}
              onChange={(e) => setSelectedCourseId(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-border/80 bg-background text-foreground text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-cyan"
            >
              {courseKeys.map((id) => (
                <option key={id} value={id}>
                  {courses[id]?.title || id}
                </option>
              ))}
            </select>

            {selectedCourse && (
              <div className="mt-4 pt-4 border-t border-border/50 text-xs text-muted-foreground space-y-1.5">
                <div className="flex justify-between">
                  <span>Curricular Scope:</span>
                  <span className="font-semibold text-foreground">
                    {selectedCourse.modules} Modules / Units
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Lab Experiments:</span>
                  <span className="font-semibold text-foreground">
                    {experimentsCount} Experiments
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Access Tier:</span>
                  <span className="font-semibold text-emerald-500">
                    Lifetime Complete Access
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-border/40 text-sm">
                  <span className="font-bold text-foreground">Amount Payable:</span>
                  <span className="font-extrabold text-amber-500 text-base">
                    ₹{config.coursePrice}.00
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* QR Code Card */}
          <div className="p-6 rounded-3xl border border-amber-500/30 bg-gradient-to-b from-amber-500/5 via-card to-card shadow-2xl flex flex-col items-center text-center relative overflow-hidden">
            <div className="flex items-center gap-2 mb-3">
              <QrCode className="size-5 text-amber-500" />
              <h2 className="text-base font-bold text-foreground">Scan & Pay ₹{config.coursePrice}</h2>
            </div>

            <p className="text-xs text-muted-foreground mb-4">
              Supports GPay, PhonePe, Paytm, Amazon Pay, BHIM & all UPI apps
            </p>

            {/* QR Code Container */}
            <div className="relative p-3.5 bg-white rounded-2xl shadow-lg border border-slate-200">
              <img
                src={qrCodeUrl}
                alt="UPI Payment QR Code"
                className="size-56 object-contain rounded-lg"
              />
              <div className="absolute inset-x-0 bottom-1 flex justify-center">
                <span className="px-2 py-0.5 rounded-full bg-slate-900 text-white text-[10px] font-bold">
                  ₹{config.coursePrice} INR
                </span>
              </div>
            </div>

            {/* UPI ID copy pill */}
            <div className="mt-4 w-full p-2.5 rounded-xl bg-secondary/60 border border-border/60 flex items-center justify-between text-xs">
              <div className="text-left overflow-hidden">
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
                  UPI ID
                </div>
                <div className="font-mono font-bold text-foreground truncate">
                  {config.upiId}
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopyUpi}
                className="shrink-0 px-3 py-1.5 rounded-lg bg-cyan text-slate-950 font-bold text-xs flex items-center gap-1.5 hover:bg-cyan/90 transition-all"
              >
                {copiedUpi ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                <span>{copiedUpi ? "Copied" : "Copy"}</span>
              </button>
            </div>

            {/* Deep link for mobile users */}
            <a
              href={upiUri}
              className="mt-3 inline-flex items-center gap-1.5 text-xs text-cyan hover:underline font-semibold"
            >
              <span>Tap to Open in UPI App (Mobile)</span>
              <ExternalLink className="size-3" />
            </a>

            {/* Payee name note */}
            <div className="mt-3 text-[11px] text-muted-foreground">
              Payee: <span className="font-semibold text-foreground">{config.payeeName}</span>
            </div>
          </div>
        </div>

        {/* Right Column (7 cols): Payment Verification Submission Form */}
        <div className="lg:col-span-7">
          <div className="p-6 sm:p-8 rounded-3xl border border-border/60 bg-card/70 backdrop-blur-md shadow-2xl">
            <div className="flex items-center gap-3 pb-5 border-b border-border/50 mb-6">
              <div className="size-10 rounded-xl bg-cyan/10 border border-cyan/30 flex items-center justify-center text-cyan">
                <ShieldCheck className="size-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold font-display text-foreground">
                  Step 2: Submit Payment Details
                </h2>
                <p className="text-xs text-muted-foreground">
                  Fill in your transaction details for admin verification.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Student ID / Email */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                  Student ID / Roll No / Email <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  placeholder="e.g. 21B91A0501 or student@jntugv.edu.in"
                  className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-cyan placeholder:text-muted-foreground/50"
                />
                <p className="mt-1 text-[11px] text-muted-foreground">
                  This ID will be used to unlock the course for your account.
                </p>
              </div>

              {/* Student Name */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                    Student Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Sai Rupini"
                    className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-cyan placeholder:text-muted-foreground/50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                    Contact / WhatsApp Number
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. +91 9876543210"
                    className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-cyan placeholder:text-muted-foreground/50"
                  />
                </div>
              </div>

              {/* UTR / Transaction ID */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                  UPI UTR / 12-Digit Transaction Reference ID <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  maxLength={20}
                  value={utrNumber}
                  onChange={(e) => setUtrNumber(e.target.value)}
                  placeholder="e.g. 430588291044 or UPI Ref ID"
                  className="w-full px-4 py-2.5 rounded-xl border border-border bg-background font-mono text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-cyan placeholder:text-muted-foreground/50"
                />
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Found in your UPI app payment receipt (Google Pay, PhonePe, Paytm).
                </p>
              </div>

              {/* Screenshot Upload */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                  Upload Payment Screenshot / Receipt <span className="text-red-500">*</span>
                </label>

                {!screenshotData ? (
                  <label className="flex flex-col items-center justify-center border-2 border-dashed border-border/80 hover:border-cyan/60 rounded-2xl p-6 cursor-pointer bg-secondary/20 hover:bg-secondary/40 transition-all group">
                    <div className="size-12 rounded-xl bg-cyan/10 group-hover:bg-cyan/20 flex items-center justify-center text-cyan mb-2 transition-colors">
                      <Upload className="size-6" />
                    </div>
                    <span className="text-sm font-semibold text-foreground">
                      Click to upload screenshot
                    </span>
                    <span className="text-xs text-muted-foreground mt-0.5">
                      Supports JPG, PNG, WEBP (Max 8MB)
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleImageUpload(file);
                      }}
                    />
                  </label>
                ) : (
                  <div className="relative rounded-2xl border border-emerald-500/40 p-3 bg-secondary/30 flex items-center gap-4">
                    <img
                      src={screenshotData}
                      alt="Payment screenshot preview"
                      className="size-16 object-cover rounded-xl border border-border"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-500">
                        <CheckCircle2 className="size-4 shrink-0" />
                        <span>Screenshot Attached</span>
                      </div>
                      <p className="text-xs text-muted-foreground truncate mt-0.5">
                        {screenshotFileName || "payment_receipt.png"}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setScreenshotData("");
                        setScreenshotFileName("");
                      }}
                      className="px-3 py-1 rounded-lg border border-red-500/30 text-red-500 text-xs font-semibold hover:bg-red-500/10 transition-colors"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>

              {/* Notice */}
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-500 flex items-start gap-2">
                <AlertCircle className="size-4 shrink-0 mt-0.5" />
                <span>
                  Admin will match your UTR and screenshot. Once verified, the course handbook and all experiments will unlock automatically.
                </span>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-cyan to-primary hover:from-cyan/90 hover:to-primary/90 text-white font-bold text-base shadow-lg shadow-cyan/25 hover:scale-[1.01] active:scale-98 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <div className="size-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Submitting Payment...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="size-5" />
                    <span>Submit Payment for Verification (₹{config.coursePrice})</span>
                    <ArrowRight className="size-4 ml-1" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

