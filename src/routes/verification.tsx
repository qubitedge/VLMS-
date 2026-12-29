// src/routes/verification.tsx
import { useState, useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  getAllPaymentRequests,
  getPaymentRequestById,
  getUserPaymentRequests,
  subscribeToPaymentUpdates,
  isCourseUnlocked,
  type PaymentRequest,
} from "@/lib/payment-service";
import {
  Clock,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  ArrowRight,
  RefreshCw,
  Eye,
  BookOpen,
  Beaker,
  Lock,
  Sparkles,
  ExternalLink,
  ChevronRight,
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/verification")({
  validateSearch: (search: Record<string, unknown>): { id?: string } => {
    return {
      id: typeof search.id === "string" ? search.id : undefined,
    };
  },
  component: VerificationPage,
});

function VerificationPage() {
  const { id: searchId } = Route.useSearch();
  const [selectedId, setSelectedId] = useState<string>(searchId || "");
  const [activeRequest, setActiveRequest] = useState<PaymentRequest | null>(null);
  const [allRequests, setAllRequests] = useState<PaymentRequest[]>([]);
  const [showImageModal, setShowImageModal] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Load and refresh requests
  const loadRequests = () => {
    const all = getAllPaymentRequests();
    setAllRequests(all);

    const targetId = selectedId || searchId || (all[0]?.id ?? "");
    if (targetId) {
      const found = all.find((r) => r.id === targetId) || null;
      setActiveRequest(found);
      if (!selectedId) setSelectedId(targetId);
    }
  };

  useEffect(() => {
    loadRequests();
    const unsubscribe = subscribeToPaymentUpdates(() => {
      loadRequests();
    });

    // Auto-poll every 4 seconds in case admin approves in another tab/window
    const interval = setInterval(() => {
      loadRequests();
    }, 4000);

    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, [selectedId, searchId]);

  const handleManualRefresh = () => {
    setIsRefreshing(true);
    loadRequests();
    toast.success("Status refreshed!");
    setTimeout(() => setIsRefreshing(false), 500);
  };

  const isUnlockedNow = activeRequest
    ? isCourseUnlocked(activeRequest.courseId, activeRequest.userId)
    : false;

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan/10 border border-cyan/20 text-xs font-semibold text-cyan mb-2">
            <ShieldCheck className="size-3.5" />
            <span>Verification Desk</span>
          </div>
          <h1 className="text-3xl font-extrabold font-display tracking-tight text-foreground">
            Payment & Access Verification
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Real-time status of your course unlock requests and administrative approvals.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleManualRefresh}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-border bg-card/60 hover:bg-secondary text-xs font-semibold text-foreground transition-all"
          >
            <RefreshCw className={`size-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
            <span>Refresh Status</span>
          </button>
          <Link
            to="/payment"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan to-primary text-white text-xs font-bold shadow hover:scale-105 transition-all"
          >
            <span>Unlock Another Course</span>
          </Link>
        </div>
      </div>

      {/* Main Content */}
      {allRequests.length === 0 ? (
        <div className="p-12 text-center rounded-3xl border border-border/60 bg-card/60 backdrop-blur-md">
          <div className="size-16 rounded-2xl bg-secondary/80 flex items-center justify-center mx-auto mb-4 text-muted-foreground">
            <Clock className="size-8" />
          </div>
          <h2 className="text-xl font-bold font-display text-foreground mb-2">
            No Payment Submissions Yet
          </h2>
          <p className="text-sm text-muted-foreground max-w-md mx-auto mb-6">
            You haven't submitted any course unlock requests on this device yet. Select any course to unlock it for ₹50.
          </p>
          <Link
            to="/courses"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-cyan text-slate-950 font-bold text-sm hover:bg-cyan/90 transition-all"
          >
            <span>Explore Courses</span>
            <ArrowRight className="size-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Active Request Status Hero (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            {activeRequest ? (
              <div className="p-6 sm:p-8 rounded-3xl border border-border/60 bg-card/70 backdrop-blur-md shadow-2xl relative overflow-hidden">
                {/* Status Header Badge */}
                <div className="flex items-center justify-between pb-5 border-b border-border/50 mb-6">
                  <div>
                    <span className="text-[11px] uppercase tracking-wider text-muted-foreground font-bold">
                      Submission Reference
                    </span>
                    <div className="font-mono text-sm font-bold text-foreground">
                      {activeRequest.id}
                    </div>
                  </div>

                  {activeRequest.status === "approved" || isUnlockedNow ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 font-bold text-xs">
                      <CheckCircle2 className="size-4" />
                      <span>Approved & Unlocked</span>
                    </span>
                  ) : activeRequest.status === "rejected" ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-500/10 border border-red-500/30 text-red-500 font-bold text-xs">
                      <XCircle className="size-4" />
                      <span>Verification Rejected</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-500 font-bold text-xs animate-pulse">
                      <Clock className="size-4" />
                      <span>Verification In Progress</span>
                    </span>
                  )}
                </div>

                {/* Course Info */}
                <div className="mb-6">
                  <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-secondary text-[11px] font-semibold text-muted-foreground mb-2">
                    <Sparkles className="size-3 text-cyan" />
                    <span>Laboratory Course</span>
                  </div>
                  <h2 className="text-2xl font-bold font-display text-foreground">
                    {activeRequest.courseTitle}
                  </h2>
                  <p className="text-xs text-muted-foreground mt-1">
                    Student ID: <span className="font-semibold text-foreground">{activeRequest.userId}</span> ({activeRequest.userName})
                  </p>
                </div>

                {/* Progress Steps / Status Explanation */}
                {activeRequest.status === "approved" || isUnlockedNow ? (
                  <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-500/15 via-emerald-500/5 to-transparent border border-emerald-500/30 mb-6">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="size-9 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center font-bold">
                        <CheckCircle2 className="size-5" />
                      </div>
                      <div>
                        <h3 className="font-bold text-emerald-600 dark:text-emerald-400 text-base">
                          Course Unlocked Successfully!
                        </h3>
                        <p className="text-xs text-muted-foreground">
                          Approved by {activeRequest.reviewedBy || "Administration"}. You now have permanent access.
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-emerald-500/20 flex flex-wrap gap-2">
                      <Link
                        to="/course/$courseId"
                        params={{ courseId: activeRequest.courseId }}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition-all shadow-md shadow-emerald-500/20"
                      >
                        <BookOpen className="size-4" />
                        <span>Open Course Handbook & Notes</span>
                        <ArrowRight className="size-3.5" />
                      </Link>
                    </div>
                  </div>
                ) : activeRequest.status === "rejected" ? (
                  <div className="p-5 rounded-2xl bg-red-500/10 border border-red-500/30 mb-6">
                    <div className="flex items-start gap-3">
                      <XCircle className="size-5 text-red-500 shrink-0 mt-0.5" />
                      <div>
                        <h3 className="font-bold text-red-500 text-sm">
                          Payment Verification Failed
                        </h3>
                        <p className="text-xs text-foreground/80 mt-1">
                          Reason: {activeRequest.rejectionReason || "UTR number or payment screenshot could not be verified in the bank statement."}
                        </p>
                        <Link
                          to="/payment"
                          search={{ course: activeRequest.courseId }}
                          className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-red-500 text-white font-bold text-xs hover:bg-red-600 transition-colors"
                        >
                          <span>Resubmit Payment Proof</span>
                          <ArrowRight className="size-3" />
                        </Link>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-5 rounded-2xl bg-amber-500/10 border border-amber-500/30 mb-6">
                    <div className="flex items-start gap-3">
                      <div className="size-8 rounded-full bg-amber-500/20 text-amber-500 flex items-center justify-center shrink-0 mt-0.5">
                        <Clock className="size-4 animate-spin" />
                      </div>
                      <div>
                        <h3 className="font-bold text-amber-500 text-sm">
                          Verification in Progress
                        </h3>
                        <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                          Our lab administrator will cross-reference your UTR number (<span className="font-mono font-bold text-foreground">{activeRequest.utrNumber}</span>) with the bank settlement records. This typically takes 5 to 15 minutes.
                        </p>
                        <p className="text-[11px] text-muted-foreground/80 mt-2">
                          💡 You don't need to refresh; this page will automatically update once approved.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Details Grid */}
                <div className="p-4 rounded-2xl bg-secondary/30 border border-border/50 text-xs space-y-2.5">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Amount Paid:</span>
                    <span className="font-bold text-foreground">₹{activeRequest.amount}.00</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">UTR / Transaction ID:</span>
                    <span className="font-mono font-semibold text-foreground">
                      {activeRequest.utrNumber}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Submitted At:</span>
                    <span className="text-foreground">
                      {new Date(activeRequest.submittedAt).toLocaleString()}
                    </span>
                  </div>
                  {activeRequest.screenshotData && (
                    <div className="flex justify-between items-center pt-2 border-t border-border/40">
                      <span className="text-muted-foreground">Payment Proof:</span>
                      <button
                        onClick={() => setShowImageModal(true)}
                        className="inline-flex items-center gap-1.5 text-cyan hover:underline font-semibold text-xs"
                      >
                        <Eye className="size-3.5" />
                        <span>View Attached Screenshot</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : null}
          </div>

          {/* Submissions List Sidebar (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
              Your Submissions ({allRequests.length})
            </h2>

            <div className="space-y-3">
              {allRequests.map((req) => {
                const isSelected = req.id === activeRequest?.id;
                const unlocked = isCourseUnlocked(req.courseId, req.userId);

                return (
                  <button
                    key={req.id}
                    onClick={() => {
                      setSelectedId(req.id);
                      setActiveRequest(req);
                    }}
                    className={`w-full text-left p-4 rounded-2xl border transition-all ${
                      isSelected
                        ? "border-cyan bg-cyan/5 shadow-md"
                        : "border-border/60 bg-card/60 hover:bg-secondary/40"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {req.id}
                      </span>
                      {req.status === "approved" || unlocked ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 text-[10px] font-bold">
                          <CheckCircle2 className="size-3" /> Approved
                        </span>
                      ) : req.status === "rejected" ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-500/10 text-red-500 text-[10px] font-bold">
                          <XCircle className="size-3" /> Rejected
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-500 text-[10px] font-bold">
                          <Clock className="size-3" /> Pending
                        </span>
                      )}
                    </div>

                    <div className="font-bold text-sm text-foreground truncate">
                      {req.courseTitle}
                    </div>

                    <div className="flex items-center justify-between text-xs text-muted-foreground mt-1">
                      <span>₹{req.amount}</span>
                      <span>{new Date(req.submittedAt).toLocaleDateString()}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Screenshot Modal */}
      {showImageModal && activeRequest?.screenshotData && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setShowImageModal(false)}
        >
          <div
            className="relative max-w-2xl max-h-[90vh] bg-card rounded-3xl border border-border overflow-hidden p-4 flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-full flex justify-between items-center pb-3 border-b border-border/50 mb-3">
              <span className="text-sm font-bold text-foreground">
                Payment Proof Screenshot ({activeRequest.utrNumber})
              </span>
              <button
                onClick={() => setShowImageModal(false)}
                className="px-2.5 py-1 rounded-lg bg-secondary text-xs font-bold hover:bg-secondary/80"
              >
                Close
              </button>
            </div>
            <img
              src={activeRequest.screenshotData}
              alt="Payment screenshot receipt"
              className="max-h-[75vh] w-auto object-contain rounded-xl"
            />
          </div>
        </div>
      )}
    </div>
  );
}

