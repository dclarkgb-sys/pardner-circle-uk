import React from 'react';
import { ShieldCheck, CheckCircle2, TrendingUp, Info } from 'lucide-react';
import { CircleHealthFactors, CircleHealthStatusType } from '../../../types';

interface HealthScoreCardProps {
  score?: number;
  status?: CircleHealthStatusType | string;
  factors?: CircleHealthFactors;
  compact?: boolean;
}

export const HealthScoreCard: React.FC<HealthScoreCardProps> = ({
  score = 94,
  status = 'excellent',
  factors = {
    contributionCompletionPct: 100,
    paymentPunctualityPct: 95,
    participationPct: 90,
    organiserActivityPct: 100,
    memberConfirmationsPct: 95,
  },
  compact = false,
}) => {
  const isExcellent = score >= 90;
  const isHealthy = score >= 75 && score < 90;

  const statusBadge = isExcellent ? (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
      🟢 Excellent
    </span>
  ) : isHealthy ? (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
      <span className="w-2 h-2 rounded-full bg-emerald-400" />
      🟢 Healthy
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200">
      <span className="w-2 h-2 rounded-full bg-amber-400" />
      🟡 Attention Required
    </span>
  );

  if (compact) {
    return (
      <div className="flex items-center gap-3 p-3 bg-emerald-50/60 rounded-xl border border-emerald-200/60">
        <div className="p-2 bg-emerald-100 text-emerald-700 rounded-lg">
          <ShieldCheck className="w-5 h-5" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-extrabold text-slate-900">{score}/100</span>
            {statusBadge}
          </div>
          <p className="text-[11px] text-slate-500 font-medium">Non-custodial Trust & Verification Score</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-5">
      <div className="flex items-start justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Circle Trust & Health
          </span>
          <div className="mt-1 flex items-baseline gap-3">
            <span className="text-3xl font-extrabold text-slate-900">{score}</span>
            <span className="text-sm font-bold text-slate-400">/ 100</span>
            {statusBadge}
          </div>
        </div>
        <div className="p-2.5 bg-emerald-50 text-emerald-700 rounded-xl border border-emerald-100">
          <ShieldCheck className="w-6 h-6" />
        </div>
      </div>

      {/* Breakdown Factors */}
      <div className="space-y-3 pt-2 border-t border-slate-100">
        <div className="flex items-center justify-between text-xs font-medium text-slate-700">
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            Contribution completion
          </span>
          <span className="font-bold text-slate-900">{factors.contributionCompletionPct}%</span>
        </div>
        <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
          <div
            className="bg-emerald-600 h-full rounded-full"
            style={{ width: `${factors.contributionCompletionPct}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-xs font-medium text-slate-700">
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            Payment reliability
          </span>
          <span className="font-bold text-slate-900">{factors.paymentPunctualityPct}%</span>
        </div>
        <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
          <div
            className="bg-emerald-600 h-full rounded-full"
            style={{ width: `${factors.paymentPunctualityPct}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-xs font-medium text-slate-700">
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            Participation & Confirmations
          </span>
          <span className="font-bold text-slate-900">{factors.participationPct}%</span>
        </div>
        <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
          <div
            className="bg-emerald-600 h-full rounded-full"
            style={{ width: `${factors.participationPct}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-xs font-medium text-slate-700">
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            Organiser activity & logs
          </span>
          <span className="font-bold text-slate-900">{factors.organiserActivityPct}%</span>
        </div>
        <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
          <div
            className="bg-emerald-600 h-full rounded-full"
            style={{ width: `${factors.organiserActivityPct}%` }}
          />
        </div>
      </div>

      <div className="pt-2 flex items-center gap-2 text-[11px] text-slate-500 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
        <Info className="w-4 h-4 text-slate-400 shrink-0" />
        <span>Strict zero-knowledge policy: Individual banking details are never exposed to other members.</span>
      </div>
    </div>
  );
};
