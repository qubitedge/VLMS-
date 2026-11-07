// src/components/CourseLockedGate.tsx
import React from 'react';
import { Link } from '@tanstack/react-router';
import { Lock, Sparkles, CheckCircle2, ShieldCheck, ArrowRight, QrCode } from 'lucide-react';

interface CourseLockedGateProps {
  courseId: string;
  courseTitle: string;
  experimentsCount?: number;
  itemType?: 'handbook' | 'experiments' | 'course';
}

export function CourseLockedGate({
  courseId,
  courseTitle,
  experimentsCount = 0,
  itemType = 'course',
}: CourseLockedGateProps) {
  const headline = itemType === 'handbook'
    ? 'Official Course Handbook & Notes Locked'
    : itemType === 'experiments'
    ? 'Laboratory Experiments & Compiler Locked'
    : 'Course Full Access Locked';

  const description = itemType === 'handbook'
    ? 'Unlock the complete academic handbook, theoretical deep dives, code listings, and downloadable reference manual for this course.'
    : `Unlock all ${experimentsCount > 0 ? experimentsCount : 'interactive'} experiments, algorithmic test suites, and hands-on laboratory compiler workspaces.`;

  return (
    <div className="relative overflow-hidden rounded-3xl border border-amber-500/30 bg-gradient-to-b from-amber-500/10 via-card/90 to-card p-8 md:p-12 text-center shadow-2xl backdrop-blur-xl">
      {/* Background ambient glow */}
      <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-96 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 right-10 w-72 h-72 bg-cyan/15 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-2xl mx-auto flex flex-col items-center">
        {/* Lock Icon Emblem */}
        <div className="relative mb-6">
          <div className="size-20 rounded-2xl bg-gradient-to-tr from-amber-500 to-amber-400 p-0.5 shadow-[0_0_35px_rgba(245,158,11,0.35)]">
            <div className="size-full rounded-[14px] bg-slate-950 flex items-center justify-center">
              <Lock className="size-9 text-amber-400 animate-pulse" />
            </div>
          </div>
          <span className="absolute -bottom-2 -right-2 px-2.5 py-0.5 rounded-full bg-cyan text-slate-950 font-black text-[11px] shadow">
            ₹50 ONLY
          </span>
        </div>

        {/* Course badge */}
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-secondary/80 border border-border/60 text-xs font-semibold text-muted-foreground mb-3">
          <Sparkles className="size-3.5 text-amber-400" />
          <span>{courseTitle}</span>
        </div>

        <h3 className="text-2xl md:text-3xl font-bold font-display tracking-tight text-foreground mb-3">
          {headline}
        </h3>

        <p className="text-sm md:text-base text-muted-foreground leading-relaxed mb-6 max-w-xl">
          {description}
        </p>

        {/* Feature bullet grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left w-full max-w-lg mb-8 bg-card/60 p-4 rounded-2xl border border-border/40">
          <div className="flex items-center gap-2 text-xs md:text-sm text-foreground/90">
            <CheckCircle2 className="size-4 text-emerald-500 shrink-0" />
            <span>Complete Handbook & Notes</span>
          </div>
          <div className="flex items-center gap-2 text-xs md:text-sm text-foreground/90">
            <CheckCircle2 className="size-4 text-emerald-500 shrink-0" />
            <span>Interactive Code Compilers</span>
          </div>
          <div className="flex items-center gap-2 text-xs md:text-sm text-foreground/90">
            <CheckCircle2 className="size-4 text-emerald-500 shrink-0" />
            <span>Step-by-Step Viva & Reviews</span>
          </div>
          <div className="flex items-center gap-2 text-xs md:text-sm text-foreground/90">
            <CheckCircle2 className="size-4 text-emerald-500 shrink-0" />
            <span>Instant UPI QR Verification</span>
          </div>
        </div>

        {/* Pricing & CTA */}
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
          <Link
            to="/payment"
            search={{ course: courseId }}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-base shadow-xl shadow-amber-500/20 hover:scale-[1.02] active:scale-95 transition-all"
          >
            <QrCode className="size-5" />
            <span>Unlock Course — ₹50</span>
            <ArrowRight className="size-4 ml-0.5" />
          </Link>

          <Link
            to="/verification"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl border border-border/60 hover:bg-secondary/60 text-sm font-semibold text-muted-foreground hover:text-foreground transition-all"
          >
            <ShieldCheck className="size-4 text-cyan" />
            <span>Already Paid? Check Status</span>
          </Link>
        </div>

        <p className="mt-4 text-[11px] text-muted-foreground/80 flex items-center gap-1.5">
          <ShieldCheck className="size-3 text-emerald-500" />
          One-time payment of ₹50 &bull; 100% verified by administrative desk
        </p>
      </div>
    </div>
  );
}

