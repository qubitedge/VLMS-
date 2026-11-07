// src/routes/admin.tsx
import { useState, useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  getAllPaymentRequests,
  approvePayment,
  rejectPayment,
  getPaymentConfig,
  savePaymentConfig,
  grantManualAccess,
  revokeAccess,
  getAllAccessRecords,
  getPendingCount,
  subscribeToPaymentUpdates,
  type PaymentRequest,
  type CourseAccess,
  type PaymentConfig,
} from "@/lib/payment-service";
import { courses } from "@/lib/course-data";
import {
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Clock,
  Eye,
  Search,
  Filter,
  DollarSign,
  Users,
  Bell,
  Lock,
  Unlock,
  Settings,
  RefreshCw,
  Sparkles,
  ExternalLink,
  ChevronDown,
  Trash2,
  KeyRound,
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin")({
  component: AdminPage,
});

const DEFAULT_ADMIN_PASSCODE = "admin123";

function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passcode, setPasscode] = useState("");
  const [passcodeError, setPasscodeError] = useState(false);

  // Data states
  const [requests, setRequests] = useState<PaymentRequest[]>([]);
  const [accessRecords, setAccessRecords] = useState<CourseAccess[]>([]);
  const [config, setConfig] = useState<PaymentConfig>(getPaymentConfig());
  const [pendingCount, setPendingCount] = useState(0);

  // Filters & Search
  const [filterStatus, setFilterStatus] = useState<"all" | "pending" | "approved" | "rejected">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"payments" | "access" | "config">("payments");

  // Screenshot Preview Modal
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [previewTitle, setPreviewTitle] = useState("");

  // Reject Reason Modal
  const [rejectId, setRejectId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("UTR reference not found in bank statement");

  // Manual Grant State
  const [manualUserId, setManualUserId] = useState("");
  const [manualCourseId, setManualCourseId] = useState(Object.keys(courses)[0] || "");

  // Check existing session
  useEffect(() => {
    if (typeof window !== "undefined") {
      const authSession = sessionStorage.getItem("vlms_admin_auth");
      if (authSession === "true") {
        setIsAuthenticated(true);
      }
    }
  }, []);

  // Reload data
  const loadData = () => {
    const all = getAllPaymentRequests();
    setRequests(all);
    setAccessRecords(getAllAccessRecords());
    setConfig(getPaymentConfig());
    setPendingCount(getPendingCount());
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadData();
      const unsubscribe = subscribeToPaymentUpdates(() => {
        loadData();
      });
      return () => unsubscribe();
    }
  }, [isAuthenticated]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode.trim() === DEFAULT_ADMIN_PASSCODE || passcode.trim() === "vlms@admin2026") {
      setIsAuthenticated(true);
      sessionStorage.setItem("vlms_admin_auth", "true");
      setPasscodeError(false);
      toast.success("Welcome back, Administrator!");
    } else {
      setPasscodeError(true);
      toast.error("Invalid passcode. Use default: admin123");
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem("vlms_admin_auth");
    setIsAuthenticated(false);
    toast.info("Logged out of Admin Portal");
  };

  const handleApprove = (paymentId: string, courseTitle: string, studentId: string) => {
    const success = approvePayment(paymentId, "Admin Desk");
    if (success) {
      toast.success(`Approved! ${courseTitle} unlocked for ${studentId}.`);
      loadData();
    } else {
      toast.error("Failed to approve payment.");
    }
  };

  const handleReject = () => {
    if (!rejectId) return;
    const success = rejectPayment(rejectId, rejectReason, "Admin Desk");
    if (success) {
      toast.info("Payment marked as rejected.");
      setRejectId(null);
      loadData();
    } else {
      toast.error("Failed to reject payment.");
    }
  };

  const handleManualGrant = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualUserId.trim() || !manualCourseId) {
      toast.error("Please enter a student ID and select a course");
      return;
    }
    grantManualAccess(manualUserId.trim(), manualCourseId);
    toast.success(`Access granted to ${courses[manualCourseId]?.title} for ${manualUserId}!`);
    setManualUserId("");
    loadData();
  };

  const handleRevoke = (userId: string, courseId: string) => {
    if (confirm(`Revoke access to ${courses[courseId]?.title || courseId} for ${userId}?`)) {
      revokeAccess(userId, courseId);
      toast.info(`Access revoked for ${userId}`);
      loadData();
    }
  };

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    savePaymentConfig(config);
    toast.success("UPI Configuration updated successfully!");
  };

  // Filtered requests
  const filteredRequests = requests.filter((r) => {
    const matchesFilter = filterStatus === "all" ? true : r.status === filterStatus;
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      r.id.toLowerCase().includes(q) ||
      r.userId.toLowerCase().includes(q) ||
      r.userName.toLowerCase().includes(q) ||
      r.courseTitle.toLowerCase().includes(q) ||
      r.utrNumber.toLowerCase().includes(q);
    return matchesFilter && matchesSearch;
  });

  // Financial stats
  const approvedCount = requests.filter((r) => r.status === "approved").length;
  const totalRevenue = approvedCount * (config.coursePrice || 50);

  // If not authenticated, show passcode screen
  if (!isAuthenticated) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4">
        <div className="w-full max-w-md p-8 rounded-3xl border border-border/80 bg-card/80 backdrop-blur-xl shadow-2xl text-center">
          <div className="size-16 rounded-2xl bg-cyan/10 border border-cyan/30 flex items-center justify-center mx-auto mb-4 text-cyan">
            <KeyRound className="size-8" />
          </div>
          <h1 className="text-2xl font-bold font-display text-foreground">
            VLMS Administrator Portal
          </h1>
          <p className="text-xs text-muted-foreground mt-1 mb-6">
            Enter administrative passcode to manage payments, subscriptions, and course unlocks.
          </p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <input
                type="password"
                required
                value={passcode}
                onChange={(e) => {
                  setPasscode(e.target.value);
                  setPasscodeError(false);
                }}
                placeholder="Enter passcode (default: admin123)"
                className={`w-full px-4 py-3 rounded-xl border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-cyan ${
                  passcodeError ? "border-red-500" : "border-border"
                }`}
              />
              {passcodeError && (
                <p className="text-xs text-red-500 mt-1">
                  Incorrect passcode. Hint: admin123
                </p>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan to-primary text-white font-bold text-sm shadow-lg shadow-cyan/20 hover:scale-[1.01] active:scale-98 transition-all"
            >
              Sign In to Admin Console
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-border/40 text-[11px] text-muted-foreground">
            Protected endpoint for course verification & enrollment management.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border/60 mb-8">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan/10 border border-cyan/20 text-xs font-semibold text-cyan">
              <ShieldCheck className="size-3.5" />
              <span>Admin Console</span>
            </span>
            {pendingCount > 0 && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-xs font-bold text-amber-500 animate-pulse">
                <Bell className="size-3.5" />
                <span>{pendingCount} Pending Approval{pendingCount > 1 ? "s" : ""}</span>
              </span>
            )}
          </div>
          <h1 className="text-3xl font-extrabold font-display tracking-tight text-foreground mt-2">
            Course Payments & Access Management
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Review UPI payments, verify transaction UTRs, and grant course access.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={loadData}
            className="p-2.5 rounded-xl border border-border bg-card/60 hover:bg-secondary text-muted-foreground hover:text-foreground transition-all"
            title="Refresh records"
          >
            <RefreshCw className="size-4" />
          </button>
          <button
            onClick={handleLogout}
            className="px-4 py-2 rounded-xl border border-red-500/30 text-red-500 hover:bg-red-500/10 text-xs font-bold transition-all"
          >
            Log Out
          </button>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {/* Total Revenue */}
        <div className="p-5 rounded-2xl border border-border/60 bg-card/70 backdrop-blur-md shadow-md">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Total Revenue
            </span>
            <div className="size-8 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
              <DollarSign className="size-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-foreground">
            ₹{totalRevenue.toLocaleString()}
          </div>
          <p className="text-[11px] text-muted-foreground mt-1">
            {approvedCount} unlocked course{approvedCount !== 1 ? "s" : ""} @ ₹{config.coursePrice}
          </p>
        </div>

        {/* Pending Verifications */}
        <div className={`p-5 rounded-2xl border bg-card/70 backdrop-blur-md shadow-md ${
          pendingCount > 0 ? "border-amber-500/40 bg-amber-500/5" : "border-border/60"
        }`}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Pending Approvals
            </span>
            <div className="size-8 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center">
              <Clock className="size-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-amber-500">
            {pendingCount}
          </div>
          <p className="text-[11px] text-muted-foreground mt-1">
            Require admin review & verification
          </p>
        </div>

        {/* Approved Submissions */}
        <div className="p-5 rounded-2xl border border-border/60 bg-card/70 backdrop-blur-md shadow-md">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Approved
            </span>
            <div className="size-8 rounded-lg bg-cyan/10 text-cyan flex items-center justify-center">
              <CheckCircle2 className="size-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-foreground">
            {approvedCount}
          </div>
          <p className="text-[11px] text-muted-foreground mt-1">
            Successfully verified
          </p>
        </div>

        {/* Active Access Grants */}
        <div className="p-5 rounded-2xl border border-border/60 bg-card/70 backdrop-blur-md shadow-md">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Total Active Grants
            </span>
            <div className="size-8 rounded-lg bg-purple-500/10 text-purple-500 flex items-center justify-center">
              <Users className="size-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-foreground">
            {accessRecords.length}
          </div>
          <p className="text-[11px] text-muted-foreground mt-1">
            Unlocked course seats
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border/60 mb-6 gap-2">
        <button
          onClick={() => setActiveTab("payments")}
          className={`px-4 py-2.5 font-bold text-sm border-b-2 transition-all flex items-center gap-2 ${
            activeTab === "payments"
              ? "border-cyan text-cyan"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          <Clock className="size-4" />
          <span>Payment Submissions ({requests.length})</span>
          {pendingCount > 0 && (
            <span className="size-2 rounded-full bg-amber-500 animate-ping" />
          )}
        </button>

        <button
          onClick={() => setActiveTab("access")}
          className={`px-4 py-2.5 font-bold text-sm border-b-2 transition-all flex items-center gap-2 ${
            activeTab === "access"
              ? "border-cyan text-cyan"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          <Unlock className="size-4" />
          <span>Manual Access & Enrollment</span>
        </button>

        <button
          onClick={() => setActiveTab("config")}
          className={`px-4 py-2.5 font-bold text-sm border-b-2 transition-all flex items-center gap-2 ${
            activeTab === "config"
              ? "border-cyan text-cyan"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          <Settings className="size-4" />
          <span>UPI & QR Settings</span>
        </button>
      </div>

      {/* TAB 1: Payment Submissions */}
      {activeTab === "payments" && (
        <div className="space-y-6">
          {/* Filter Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 p-4 rounded-2xl bg-card/60 border border-border/60">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-semibold text-muted-foreground mr-1 flex items-center gap-1">
                <Filter className="size-3.5" /> Filter:
              </span>
              {(["all", "pending", "approved", "rejected"] as const).map((st) => (
                <button
                  key={st}
                  onClick={() => setFilterStatus(st)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition-all ${
                    filterStatus === st
                      ? "bg-cyan text-slate-950 shadow"
                      : "bg-secondary/60 text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {st} {st === "pending" && pendingCount > 0 && `(${pendingCount})`}
                </button>
              ))}
            </div>

            <div className="relative min-w-[260px]">
              <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Student, UTR, Course..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-cyan"
              />
            </div>
          </div>

          {/* Submissions Table / Cards */}
          {filteredRequests.length === 0 ? (
            <div className="p-12 text-center rounded-3xl border border-border/60 bg-card/40">
              <p className="text-sm text-muted-foreground">
                No payment submissions match the current filter.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-3xl border border-border/60 bg-card/60 backdrop-blur-md shadow-xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-secondary/50 border-b border-border/60 uppercase text-[10px] tracking-wider text-muted-foreground font-bold">
                  <tr>
                    <th className="py-3.5 px-4">Ref & Student</th>
                    <th className="py-3.5 px-4">Course</th>
                    <th className="py-3.5 px-4">Amount</th>
                    <th className="py-3.5 px-4">UTR Number</th>
                    <th className="py-3.5 px-4">Proof</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40">
                  {filteredRequests.map((req) => (
                    <tr key={req.id} className="hover:bg-secondary/30 transition-colors">
                      {/* Ref & Student */}
                      <td className="py-4 px-4">
                        <div className="font-mono text-[11px] text-muted-foreground font-bold">
                          {req.id}
                        </div>
                        <div className="font-bold text-foreground text-sm mt-0.5">
                          {req.userName}
                        </div>
                        <div className="text-[11px] text-cyan">
                          {req.userId}
                        </div>
                        {req.userPhone && (
                          <div className="text-[10px] text-muted-foreground">
                            {req.userPhone}
                          </div>
                        )}
                      </td>

                      {/* Course */}
                      <td className="py-4 px-4">
                        <div className="font-bold text-foreground">
                          {req.courseTitle}
                        </div>
                        <div className="text-[10px] text-muted-foreground mt-0.5">
                          {new Date(req.submittedAt).toLocaleString()}
                        </div>
                      </td>

                      {/* Amount */}
                      <td className="py-4 px-4 font-bold text-foreground">
                        ₹{req.amount}
                      </td>

                      {/* UTR */}
                      <td className="py-4 px-4">
                        <span className="font-mono px-2 py-1 rounded bg-secondary text-foreground text-xs font-semibold select-all">
                          {req.utrNumber}
                        </span>
                      </td>

                      {/* Screenshot */}
                      <td className="py-4 px-4">
                        {req.screenshotData ? (
                          <button
                            onClick={() => {
                              setPreviewImage(req.screenshotData);
                              setPreviewTitle(`${req.userName} - UTR: ${req.utrNumber}`);
                            }}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-cyan/10 hover:bg-cyan/20 text-cyan text-xs font-semibold transition-colors"
                          >
                            <Eye className="size-3.5" />
                            <span>View Proof</span>
                          </button>
                        ) : (
                          <span className="text-muted-foreground text-[11px]">No file</span>
                        )}
                      </td>

                      {/* Status */}
                      <td className="py-4 px-4">
                        {req.status === "approved" ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 font-bold text-[11px]">
                            <CheckCircle2 className="size-3.5" /> Approved
                          </span>
                        ) : req.status === "rejected" ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-red-500/10 border border-red-500/20 text-red-500 font-bold text-[11px]">
                            <XCircle className="size-3.5" /> Rejected
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-500 font-bold text-[11px] animate-pulse">
                            <Clock className="size-3.5" /> Pending
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {req.status === "pending" ? (
                            <>
                              <button
                                onClick={() => handleApprove(req.id, req.courseTitle, req.userId)}
                                className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow transition-all"
                              >
                                Approve & Unlock
                              </button>
                              <button
                                onClick={() => setRejectId(req.id)}
                                className="px-3 py-1.5 rounded-lg border border-red-500/40 text-red-500 hover:bg-red-500/10 font-bold text-xs transition-all"
                              >
                                Reject
                              </button>
                            </>
                          ) : req.status === "rejected" ? (
                            <button
                              onClick={() => handleApprove(req.id, req.courseTitle, req.userId)}
                              className="px-2.5 py-1 rounded-lg border border-border hover:bg-secondary text-muted-foreground text-xs"
                            >
                              Re-Approve
                            </button>
                          ) : (
                            <button
                              onClick={() => setRejectId(req.id)}
                              className="px-2.5 py-1 rounded-lg border border-border hover:bg-secondary text-muted-foreground text-xs"
                            >
                              Revoke
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Manual Access & Enrollment */}
      {activeTab === "access" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Grant Access Form (5 cols) */}
          <div className="lg:col-span-5 p-6 rounded-3xl border border-border/60 bg-card/70 backdrop-blur-md shadow-xl">
            <h2 className="text-lg font-bold font-display text-foreground mb-1">
              Direct Course Enrollment
            </h2>
            <p className="text-xs text-muted-foreground mb-6">
              Manually unlock course access for any student roll number, email, or user ID.
            </p>

            <form onSubmit={handleManualGrant} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">
                  Student ID / Roll No / Email
                </label>
                <input
                  type="text"
                  required
                  value={manualUserId}
                  onChange={(e) => setManualUserId(e.target.value)}
                  placeholder="e.g. 21B91A0501 or student@jntugv.edu.in"
                  className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-cyan"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">
                  Select Course
                </label>
                <select
                  value={manualCourseId}
                  onChange={(e) => setManualCourseId(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-cyan"
                >
                  {Object.keys(courses).map((id) => (
                    <option key={id} value={id}>
                      {courses[id]?.title || id}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-cyan hover:bg-cyan/90 text-slate-950 font-bold text-sm shadow transition-all flex items-center justify-center gap-2"
              >
                <Unlock className="size-4" />
                <span>Grant Immediate Access</span>
              </button>
            </form>
          </div>

          {/* Active Grants List (7 cols) */}
          <div className="lg:col-span-7 p-6 rounded-3xl border border-border/60 bg-card/70 backdrop-blur-md shadow-xl">
            <h2 className="text-lg font-bold font-display text-foreground mb-1">
              Active Unlocked Grants ({accessRecords.length})
            </h2>
            <p className="text-xs text-muted-foreground mb-4">
              Users with unlocked access across all disciplines.
            </p>

            {accessRecords.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">
                No manual access grants recorded yet.
              </p>
            ) : (
              <div className="max-h-[500px] overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                {accessRecords.map((rec, i) => (
                  <div
                    key={`${rec.userId}-${rec.courseId}-${i}`}
                    className="flex items-center justify-between p-3 rounded-xl border border-border/50 bg-secondary/20 hover:bg-secondary/40 text-xs"
                  >
                    <div>
                      <div className="font-bold text-foreground">
                        {rec.userId}
                      </div>
                      <div className="text-muted-foreground text-[11px]">
                        {courses[rec.courseId]?.title || rec.courseId}
                      </div>
                      <div className="text-[10px] text-muted-foreground/70">
                        Unlocked: {new Date(rec.unlockedAt).toLocaleDateString()}
                      </div>
                    </div>

                    <button
                      onClick={() => handleRevoke(rec.userId, rec.courseId)}
                      className="px-2.5 py-1 rounded-lg border border-red-500/30 text-red-500 hover:bg-red-500/10 text-xs font-semibold transition-colors flex items-center gap-1"
                    >
                      <Trash2 className="size-3" />
                      <span>Revoke</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: UPI & QR Settings */}
      {activeTab === "config" && (
        <div className="max-w-2xl p-8 rounded-3xl border border-border/60 bg-card/70 backdrop-blur-md shadow-xl">
          <h2 className="text-xl font-bold font-display text-foreground mb-1">
            UPI QR Gateway Configuration
          </h2>
          <p className="text-xs text-muted-foreground mb-6">
            Changes made here will instantly update the QR codes and payee details shown to students.
          </p>

          <form onSubmit={handleSaveConfig} className="space-y-5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                Admin UPI ID (VPA) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={config.upiId}
                onChange={(e) => setConfig({ ...config, upiId: e.target.value })}
                placeholder="e.g. qubitedge@upi or 9876543210@ybl"
                className="w-full px-4 py-2.5 rounded-xl border border-border bg-background font-mono text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-cyan"
              />
              <p className="text-[11px] text-muted-foreground mt-1">
                Where students' payments will be directed.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                Payee Display Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={config.payeeName}
                onChange={(e) => setConfig({ ...config, payeeName: e.target.value })}
                placeholder="e.g. VLMS Virtual Labs"
                className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-cyan"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                  Course Price (INR)
                </label>
                <input
                  type="number"
                  min={1}
                  value={config.coursePrice}
                  onChange={(e) => setConfig({ ...config, coursePrice: Number(e.target.value) || 50 })}
                  className="w-full px-4 py-2.5 rounded-xl border border-border bg-background font-bold text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-cyan"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                  Support Phone / WhatsApp
                </label>
                <input
                  type="text"
                  value={config.supportPhone || ""}
                  onChange={(e) => setConfig({ ...config, supportPhone: e.target.value })}
                  placeholder="+91 9390234509"
                  className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-cyan"
                />
              </div>
            </div>

            <button
              type="submit"
              className="py-3 px-6 rounded-xl bg-cyan text-slate-950 font-bold text-sm shadow hover:bg-cyan/90 transition-all"
            >
              Save Gateway Settings
            </button>
          </form>
        </div>
      )}

      {/* Full Screenshot Preview Modal */}
      {previewImage && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setPreviewImage(null)}
        >
          <div
            className="relative max-w-3xl max-h-[92vh] bg-card rounded-3xl border border-border p-4 flex flex-col items-center overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-full flex justify-between items-center pb-3 border-b border-border/50 mb-3">
              <span className="text-sm font-bold text-foreground">
                Payment Proof Screenshot — {previewTitle}
              </span>
              <button
                onClick={() => setPreviewImage(null)}
                className="px-3 py-1 rounded-lg bg-secondary text-xs font-bold hover:bg-secondary/80"
              >
                Close
              </button>
            </div>
            <img
              src={previewImage}
              alt="Payment proof screenshot"
              className="max-h-[78vh] w-auto object-contain rounded-xl"
            />
          </div>
        </div>
      )}

      {/* Rejection Modal */}
      {rejectId && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setRejectId(null)}
        >
          <div
            className="w-full max-w-md bg-card rounded-3xl border border-border p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold text-foreground mb-1">
              Reject Payment Submission
            </h3>
            <p className="text-xs text-muted-foreground mb-4">
              Specify the reason why this payment cannot be approved. The student will see this reason in their verification portal.
            </p>

            <div className="space-y-3 mb-6">
              {[
                "UTR reference not found in bank statement",
                "Payment amount mismatch (Received less than ₹50)",
                "Screenshot is blurry or unreadable",
                "Duplicate UTR number already claimed",
              ].map((reason) => (
                <button
                  key={reason}
                  type="button"
                  onClick={() => setRejectReason(reason)}
                  className={`w-full text-left p-2.5 rounded-xl border text-xs transition-colors ${
                    rejectReason === reason
                      ? "border-red-500 bg-red-500/10 text-red-500 font-semibold"
                      : "border-border hover:bg-secondary/50 text-foreground"
                  }`}
                >
                  {reason}
                </button>
              ))}

              <input
                type="text"
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Or enter custom rejection reason..."
                className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setRejectId(null)}
                className="px-4 py-2 rounded-xl border border-border text-xs font-semibold hover:bg-secondary"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleReject}
                className="px-5 py-2 rounded-xl bg-red-500 hover:bg-red-600 text-white font-bold text-xs shadow"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

