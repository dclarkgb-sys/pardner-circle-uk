import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Calendar, ArrowRight, ShieldCheck, CreditCard } from 'lucide-react';
import { Circle } from '../../../types';
import { ProgressBar } from './ProgressBar';

interface CircleCardProps {
  circle: Circle;
  onOpen?: (circleId: string) => void;
  onViewSchedule?: (circleId: string) => void;
  onViewPayments?: (circleId: string) => void;
  compact?: boolean;
}

export const CircleCard: React.FC<CircleCardProps> = ({
  circle,
  onOpen,
  onViewSchedule,
  onViewPayments,
  compact = false,
}) => {
  const navigate = useNavigate();

  const totalRounds = circle.totalRounds || circle.maximumMembers || 0;
  const currentRound = circle.currentRound ?? 0;
  const completionPercentage = circle.completionPercentage ?? (totalRounds > 0 ? Math.round((currentRound / totalRounds) * 100) : 0);
  const healthScore = circle.circleHealthScore ?? 0;

  const getHealthBadge = (s: number) => {
    if (s >= 100) return { label: '🟢 Excellent', bg: 'bg-emerald-50 text-emerald-800 border-emerald-200' };
    if (s >= 90) return { label: '🟢 Healthy', bg: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
    if (s >= 70) return { label: '🟡 Needs Attention', bg: 'bg-amber-50 text-amber-800 border-amber-200' };
    if (s >= 40) return { label: '🟠 Action Required', bg: 'bg-orange-50 text-orange-800 border-orange-200' };
    return { label: '🔴 Critical', bg: 'bg-rose-50 text-rose-800 border-rose-200' };
  };

  const healthBadge = getHealthBadge(healthScore);

  const handleCardClick = () => {
    if (onOpen) onOpen(circle.circleId);
    else navigate(`/app/circles/${circle.circleId}`);
  };

  return (
    <div className="group bg-white rounded-2xl border border-slate-200 hover:border-emerald-500/60 shadow-xs hover:shadow-md transition-all duration-200 p-5 sm:p-6 flex flex-col justify-between space-y-4">
      {/* Top Header */}
      <div className="space-y-2">
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-0.5 min-w-0">
            <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
              {circle.category || 'Community Savings'}
            </span>
            <h3 
              onClick={handleCardClick}
              className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-emerald-700 transition cursor-pointer truncate"
            >
              {circle.circleName}
            </h3>
          </div>

          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold shrink-0 border ${healthBadge.bg}`}>
            {healthBadge.label}
          </span>
        </div>

        {/* Financial Info */}
        <div className="flex items-baseline gap-1.5 pt-1">
          <span className="text-2xl font-extrabold text-slate-900">
            £{circle.contributionAmount}
          </span>
          <span className="text-xs font-semibold text-slate-500">
            / {circle.paymentFrequency}
          </span>
          <span className="text-xs text-slate-400 mx-1.5">•</span>
          <span className="text-xs text-slate-600 font-medium flex items-center gap-1">
            <Users className="w-3.5 h-3.5 text-slate-400" />
            {circle.currentMembers} / {circle.maximumMembers} Members
          </span>
        </div>
      </div>

      {/* Progress Section */}
      <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100 space-y-2">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
          <span>
            Round {currentRound} of {totalRounds}
          </span>
          <span className="text-slate-900 font-bold">{completionPercentage}%</span>
        </div>
        <ProgressBar
          value={completionPercentage}
          showPercentage={false}
          size="sm"
          color="emerald"
        />

        {/* Schedule Footnotes */}
        <div className="pt-2 grid grid-cols-2 gap-2 border-t border-slate-200/60 text-[11px]">
          <div>
            <span className="text-slate-400 block font-medium">Start Date</span>
            <span className="font-bold text-slate-800">{circle.startDate || 'Not scheduled'}</span>
          </div>
          <div className="text-right">
            <span className="text-slate-400 block font-medium">Target End Date</span>
            <span className="font-bold text-emerald-700">{circle.endDate || 'Not scheduled'}</span>
          </div>
        </div>
      </div>

      {/* Action Buttons: View Circle, Contribution, Schedule */}
      <div className="pt-1 flex items-center gap-2">
        <button
          onClick={handleCardClick}
          className="flex-1 py-2.5 px-3 bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <span>View Circle</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={() => {
            if (onViewPayments) onViewPayments(circle.circleId);
            else navigate('/app/contributions');
          }}
          className="py-2.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition cursor-pointer flex items-center gap-1"
          title="Make or View Contributions"
        >
          <CreditCard className="w-3.5 h-3.5" />
          <span>Contribution</span>
        </button>

        <button
          onClick={() => {
            if (onViewSchedule) onViewSchedule(circle.circleId);
            else navigate('/app/hands');
          }}
          className="py-2.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition cursor-pointer flex items-center gap-1"
          title="View Hand Schedule"
        >
          <Calendar className="w-3.5 h-3.5" />
          <span>Schedule</span>
        </button>
      </div>
    </div>
  );
};
