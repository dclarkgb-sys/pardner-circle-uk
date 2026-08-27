import React from 'react';
import { ShieldCheck, CheckCircle2, AlertTriangle, AlertCircle, Info } from 'lucide-react';
import { CircleHealthFactors } from '../../../types';

interface HealthScoreCardProps {
  score?: number;
  factors?: {
    contributionCompletionPct?: number;
    paymentReliabilityPct?: number;
    organiserGovernancePct?: number;
  } | CircleHealthFactors;
  compact?: boolean;
  circleName?: string;
}

export const HealthScoreCard: React.FC<HealthScoreCardProps> = ({
  score = 94,
  factors = {
    contributionCompletionPct: 100,
    paymentReliabilityPct: 96,
    organiserGovernancePct: 100,
  },
  compact = false,
  circleName,
}) => {
  // Status bands:
  // 100: Excellent
  // 90–99: Healthy
  // 70–89: Needs Attention
  // 40–69: Action Required
  // 0–39: Critical
  const getStatus = (s: number) => {
    if (s >= 100) return { label: 'Excellent', color: 'emerald', bg: 'bg-emerald-100 text-emerald-800 border-emerald-300', dot: 'bg-emerald-500' };
    if (s >= 90) return { label: 'Healthy', color: 'emerald', bg: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' };
    if (s >= 70) return { label: 'Needs Attention', color: 'amber', bg: 'bg-amber-50 text-amber-800 border-amber-200', dot: 'bg-amber-500' };
    if (s >= 40) return { label: 'Action Required', color: 'orange', bg: 'bg-orange-50 text-orange-800 border-orange-200', dot: 'bg-orange-500' };
    return { label: 'Critical', color: 'rose', bg: 'bg-rose-50 text-rose-800 border-rose-200', dot: 'bg-rose-500' };
  };

  const status = getStatus(score);

  const completion = (factors as any).contributionCompletionPct ?? 100;
  const reliability = (factors as any).paymentReliabilityPct ?? (factors as any).paymentPunctualityPct ?? 96;
  const governance = (factors as any).organiserGovernancePct ?? (factors as any).organiserActivityPct ?? 100;

  if (compact) {
    return (
      <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-xl border border-slate-200">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-100 text-emerald-800 rounded-lg">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-900">Circle Health Score™</span>
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${status.bg}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
                {status.label}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 font-medium">Empirical payment & governance record</p>
          </div>
        </div>
        <div className="text-right">
          <span className="text-base font-extrabold text-slate-900">{score}</span>
          <span className="text-xs font-semibold text-slate-400">/100</span>
        </div>
      </div>
    );
  }

  return (
    <div className="p-5 sm:p-6 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
            {circleName ? `${circleName} Health` : 'Circle Health Score™'}
          </span>
          <div className="mt-1 flex items-baseline gap-2.5">
            <span className="text-3xl font-extrabold text-slate-900">{score}</span>
            <span className="text-sm font-bold text-slate-400">/ 100</span>
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold border ${status.bg}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
              {status.label}
            </span>
          </div>
        </div>
        <div className="p-2 bg-emerald-50 text-emerald-700 rounded-xl border border-emerald-100">
          <ShieldCheck className="w-5 h-5" />
        </div>
      </div>

      {/* Breakdown Factors */}
      <div className="space-y-3 pt-3 border-t border-slate-100">
        {/* Factor 1: Contribution Completion */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-600 font-medium flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              Contribution Completion
            </span>
            <span className="font-bold text-slate-900">{completion}%</span>
          </div>
          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-emerald-600 h-full rounded-full transition-all duration-300"
              style={{ width: `${Math.min(100, completion)}%` }}
            />
          </div>
        </div>

        {/* Factor 2: Payment Reliability */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-600 font-medium flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              Payment Reliability
            </span>
            <span className="font-bold text-slate-900">{reliability}%</span>
          </div>
          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-emerald-600 h-full rounded-full transition-all duration-300"
              style={{ width: `${Math.min(100, reliability)}%` }}
            />
          </div>
        </div>

        {/* Factor 3: Organiser Governance */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-600 font-medium flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              Organiser Governance
            </span>
            <span className="font-bold text-slate-900">{governance}%</span>
          </div>
          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-emerald-600 h-full rounded-full transition-all duration-300"
              style={{ width: `${Math.min(100, governance)}%` }}
            />
          </div>
        </div>
      </div>

      <div className="pt-2 text-[10px] text-slate-400 flex items-center gap-1">
        <Info className="w-3 h-3 text-slate-400 shrink-0" />
        <span>Derived from real settlement logs • Non-custodial privacy enforced</span>
      </div>
    </div>
  );
};
