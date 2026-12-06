import React from 'react';
import { Star, ShieldCheck, Lock, Info } from 'lucide-react';

export type ReliabilityRating = 5 | 4 | 3 | 2 | 1 | 0;

interface Props {
  rating?: ReliabilityRating;
  onTimePercentage?: number;
  completedCirclesCount?: number;
  showBreakdown?: boolean;
}

export const MemberReliabilityBadge: React.FC<Props> = ({
  rating = 0,
  onTimePercentage = 0,
  completedCirclesCount = 0,
  showBreakdown = true
}) => {
  const getRatingInfo = (r: number) => {
    switch (r) {
      case 5:
        return { label: 'Outstanding', color: 'text-amber-500 bg-amber-50 border-amber-200' };
      case 4:
        return { label: 'Excellent', color: 'text-emerald-700 bg-emerald-50 border-emerald-200' };
      case 3:
        return { label: 'Good Standing', color: 'text-blue-700 bg-blue-50 border-blue-200' };
      case 2:
        return { label: 'Needs Improvement', color: 'text-amber-700 bg-amber-50 border-amber-200' };
      case 1:
        return { label: 'Restricted', color: 'text-rose-700 bg-rose-50 border-rose-200' };
      default:
        return { label: 'No History Yet', color: 'text-slate-600 bg-slate-100 border-slate-200' };
    }
  };

  const ratingInfo = getRatingInfo(rating);

  return (
    <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-2xs space-y-3">
      
      {/* Header with Private indicator */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
        <div className="flex items-center gap-1.5 text-xs font-serif font-bold text-slate-900">
          <ShieldCheck className="w-4 h-4 text-emerald-800" />
          <span>Member Reliability Score™</span>
        </div>
        <span className="inline-flex items-center gap-1 text-[10px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full font-semibold">
          <Lock className="w-3 h-3 text-slate-400" /> Private to You & Organiser
        </span>
      </div>

      {/* Stars & Rating Label */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              className={`w-4 h-4 ${
                star <= rating ? 'fill-amber-400 text-amber-500' : 'text-slate-200'
              }`}
            />
          ))}
          <span className={`ml-2 px-2.5 py-0.5 rounded-full text-xs font-bold border ${ratingInfo.color}`}>
            {ratingInfo.label}
          </span>
        </div>

        <span className="text-xs font-bold text-slate-900">{onTimePercentage}% On-Time</span>
      </div>

      {showBreakdown && (
        <div className="grid grid-cols-2 gap-2 text-[11px] bg-slate-50 p-2.5 rounded-xl border border-slate-100">
          <div>
            <span className="text-slate-500 block">On-Time Contributions</span>
            <strong className="text-slate-900 font-bold">{onTimePercentage}%</strong>
          </div>
          <div>
            <span className="text-slate-500 block">Circles Completed</span>
            <strong className="text-emerald-800 font-bold">{completedCirclesCount} Circles</strong>
          </div>
        </div>
      )}

      <p className="text-[10px] text-slate-500 leading-snug flex items-center gap-1 pt-1">
        <Info className="w-3 h-3 text-slate-400 shrink-0" />
        Calculated using contribution punctuality, circle completion history, and group commitment.
      </p>

    </div>
  );
};
