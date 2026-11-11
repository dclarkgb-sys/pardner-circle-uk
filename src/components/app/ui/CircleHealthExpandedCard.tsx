import React from 'react';
import { ShieldCheck, Info, Sparkles, CheckCircle2, TrendingUp } from 'lucide-react';

interface MetricItem {
  id: string;
  label: string;
  percentage: number;
  description: string;
}

const HEALTH_METRICS: MetricItem[] = [
  {
    id: 'contribution-reliability',
    label: 'Contribution Reliability',
    percentage: 100,
    description: 'All instalments settled on or before due date with zero defaults.',
  },
  {
    id: 'attendance',
    label: 'Attendance',
    percentage: 92,
    description: 'Member presence and confirmation rate across monthly rotation checkpoints.',
  },
  {
    id: 'organiser-activity',
    label: 'Organiser Activity',
    percentage: 100,
    description: 'Active reconciliation, fast approval turnaround, and continuous communications.',
  },
  {
    id: 'dispute-resolution',
    label: 'Dispute Resolution',
    percentage: 98,
    description: 'Instant mutual accord on payout dates and transparent rotation management.',
  },
];

interface CircleHealthExpandedCardProps {
  trustScore?: number;
  circleName?: string;
}

export const CircleHealthExpandedCard: React.FC<CircleHealthExpandedCardProps> = ({
  trustScore = 94,
  circleName = 'Brixton Community Pardner #12',
}) => {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-5">
      {/* Top Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
            Differentiator Metric
          </span>
          <h3 className="text-lg font-bold text-slate-900">Circle Health Dashboard</h3>
          <p className="text-xs text-slate-500 font-medium">
            Empirical trust and reliability scoring for {circleName}
          </p>
        </div>

        <div className="text-right">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Trust Score</span>
          <div className="flex items-baseline justify-end gap-1">
            <span className="text-3xl font-extrabold text-slate-900 tabular-nums">
              {trustScore}
            </span>
            <span className="text-xs font-semibold text-slate-400">/ 100</span>
          </div>
          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 mt-0.5">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            Excellent
          </span>
        </div>
      </div>

      {/* 4 Health Breakdown Factors */}
      <div className="space-y-4 pt-1">
        {HEALTH_METRICS.map((metric) => (
          <div key={metric.id} className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-800">{metric.label}</span>
              <span className="font-mono font-extrabold text-slate-900 tabular-nums">
                {metric.percentage}%
              </span>
            </div>

            {/* Visual Bar (Representing ██████████) */}
            <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
              <div
                className="bg-emerald-600 h-full rounded-full transition-all duration-500 ease-out"
                style={{ width: `${metric.percentage}%` }}
              />
            </div>

            <p className="text-[11px] text-slate-400 font-medium">
              {metric.description}
            </p>
          </div>
        ))}
      </div>

      {/* Trust Guarantee Footnote */}
      <div className="pt-2 flex items-center justify-between text-[11px] text-slate-500 border-t border-slate-100">
        <span className="flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>Non-Custodial Transparency Index</span>
        </span>
        <span className="font-semibold text-slate-700">Top 5% in UK</span>
      </div>
    </div>
  );
};
