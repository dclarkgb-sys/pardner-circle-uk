import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  UserCheck,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  TrendingUp,
  Award,
  ChevronRight,
  Info,
  Lock,
} from 'lucide-react';
import { Circle, Membership } from '../../types';

interface Props {
  circle: Circle;
  members: Membership[];
  currentUserId?: string;
  className?: string;
}

export const RotationTimeline: React.FC<Props> = ({
  circle,
  members,
  currentUserId,
  className = '',
}) => {
  const [filter, setFilter] = useState<'all' | 'mine' | 'upcoming'>('all');

  // Sort members by rotation position (1, 2, 3...)
  const sortedMembers = [...members].sort(
    (a, b) => (a.rotationPosition || 99) - (b.rotationPosition || 99)
  );

  // Total Hand Pot Payout
  const totalHandAmount = circle.contributionAmount * (circle.maximumMembers || sortedMembers.length || 1);

  // Calculate current active cycle / round
  const currentRound = circle.currentRound || 1;

  // Format rotation type label
  const getRotationTypeLabel = (type: string) => {
    switch (type) {
      case 'fixed_order':
        return 'Clear Fixed Order (Organiser Assigned)';
      case 'random':
        return 'Automated Random Draw Order';
      case 'bidding':
        return 'Need-Based / Bidding Assignment';
      default:
        return 'Clear Rotation Order';
    }
  };

  const filteredMembers = sortedMembers.filter((m) => {
    const isMe = m.userId === currentUserId;
    if (filter === 'mine') return isMe;
    if (filter === 'upcoming') return m.rotationPosition >= currentRound;
    return true;
  });

  return (
    <div className={`bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6 ${className}`}>
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 bg-emerald-100 text-emerald-900 rounded-full text-[11px] font-extrabold uppercase tracking-wide flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-700" /> Rotation Timeline
            </span>
            <span className="px-2.5 py-1 bg-amber-50 text-amber-900 border border-amber-200 rounded-full text-[10px] font-bold uppercase">
              {getRotationTypeLabel(circle.rotationType)}
            </span>
          </div>
          <h3 className="font-serif font-bold text-xl text-slate-900 pt-1">
            Circle Hand Rotation Schedule
          </h3>
          <p className="text-slate-500 text-xs">
            Clear rotation order mapping each member to their scheduled lump-sum payout date.
          </p>
        </div>

        {/* Pot Summary Stat */}
        <div className="bg-slate-900 text-white p-3.5 rounded-2xl border border-slate-800 flex items-center gap-3 shrink-0 shadow-sm">
          <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-xl">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 uppercase font-semibold block">Scheduled Hand Payout</span>
            <span className="font-serif font-bold text-lg text-amber-400">
              £{totalHandAmount.toLocaleString()}
            </span>
            <span className="text-[10px] text-slate-300 block capitalize">
              £{circle.contributionAmount} / {circle.paymentFrequency}
            </span>
          </div>
        </div>
      </div>

      {/* Filter Toggles */}
      <div className="flex items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
              filter === 'all'
                ? 'bg-white text-emerald-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Members ({sortedMembers.length})
          </button>
          {currentUserId && (
            <button
              type="button"
              onClick={() => setFilter('mine')}
              className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                filter === 'mine'
                  ? 'bg-amber-500 text-slate-950 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              My Hand Position
            </button>
          )}
          <button
            type="button"
            onClick={() => setFilter('upcoming')}
            className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
              filter === 'upcoming'
                ? 'bg-white text-emerald-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Upcoming Hands
          </button>
        </div>

        <div className="hidden sm:flex items-center gap-1.5 text-slate-500 text-[11px] font-semibold">
          <ShieldCheck className="w-4 h-4 text-emerald-700" /> Clear Rotation Order Guaranteed
        </div>
      </div>

      {/* TIMELINE LIST VIEW */}
      <div className="relative pt-2">
        {/* Timeline Connecting Line */}
        <div className="absolute left-6 top-6 bottom-6 w-0.5 bg-gradient-to-b from-emerald-600 via-amber-400 to-slate-200 hidden sm:block" />

        <div className="space-y-4">
          {filteredMembers.map((m, idx) => {
            const isMe = m.userId === currentUserId;
            const position = m.rotationPosition || idx + 1;
            const isCompleted = position < currentRound;
            const isCurrent = position === currentRound;

            return (
              <div
                key={m.userId || `pos_${position}`}
                className={`relative pl-0 sm:pl-12 transition-all ${
                  isCurrent
                    ? 'ring-2 ring-emerald-600/40 rounded-2xl'
                    : ''
                }`}
              >
                {/* Desktop Node Badge on Line */}
                <div
                  className={`absolute left-3.5 top-4 -translate-x-1/2 w-6 h-6 rounded-full flex items-center justify-center font-bold text-[10px] hidden sm:flex transition shadow-sm ${
                    isCurrent
                      ? 'bg-amber-500 text-slate-950 ring-4 ring-amber-100 border border-amber-600 z-10'
                      : isCompleted
                      ? 'bg-emerald-700 text-white border border-emerald-800'
                      : 'bg-white text-slate-600 border-2 border-slate-300'
                  }`}
                >
                  {isCompleted ? <CheckCircle2 className="w-3.5 h-3.5" /> : position}
                </div>

                {/* Member Timeline Card */}
                <div
                  className={`p-4 sm:p-5 rounded-2xl border transition flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    isCurrent
                      ? 'bg-amber-50/60 border-amber-300 shadow-sm'
                      : isMe
                      ? 'bg-emerald-50/60 border-emerald-300'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {/* Left Column: Member Info & Rotation Step */}
                  <div className="flex items-center gap-3.5">
                    {/* Mobile Position Circle */}
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 sm:hidden ${
                        isCurrent
                          ? 'bg-amber-500 text-slate-950'
                          : isCompleted
                          ? 'bg-emerald-800 text-white'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      #{position}
                    </div>

                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-serif font-bold text-slate-900 text-sm sm:text-base">
                          {m.userName || m.userEmail || `Member ${position}`}
                        </span>

                        {isMe && (
                          <span className="px-2 py-0.5 bg-amber-500 text-slate-950 font-extrabold text-[10px] rounded-md uppercase tracking-wider shadow-2xs">
                            YOUR HAND
                          </span>
                        )}

                        {isCurrent && (
                          <span className="px-2 py-0.5 bg-emerald-800 text-white font-extrabold text-[10px] rounded-md uppercase tracking-wider flex items-center gap-1 animate-pulse">
                            <Sparkles className="w-3 h-3 text-amber-300" /> Current Hand Recipient
                          </span>
                        )}

                        {isCompleted && (
                          <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 font-bold text-[10px] rounded-md uppercase tracking-wider">
                            Disbursed
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-3 text-xs text-slate-500">
                        <span className="font-medium text-slate-700">
                          Rotation Position #{position}
                        </span>
                        <span>•</span>
                        <span>Joined: {m.joinedDate || 'Verified Member'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Hand Payout Date & Arrow Visualizer */}
                  <div className="flex items-center justify-between sm:justify-end gap-4 border-t sm:border-t-0 border-slate-200/60 pt-2 sm:pt-0">
                    <div className="flex items-center gap-2 text-slate-400 hidden lg:flex">
                      <span className="text-[11px] font-semibold text-slate-500">Member {position}</span>
                      <ArrowRight className="w-4 h-4 text-emerald-700" />
                    </div>

                    <div className="text-left sm:text-right bg-white sm:bg-transparent p-2.5 sm:p-0 rounded-xl border sm:border-none border-slate-200 w-full sm:w-auto">
                      <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold block">
                        Scheduled Hand Date
                      </span>
                      <div className="flex items-center gap-1.5 font-bold text-emerald-900 text-sm sm:text-base">
                        <Calendar className="w-4 h-4 text-emerald-700 shrink-0" />
                        <span>{m.handDate || 'TBD'}</span>
                      </div>
                      <span className="text-[11px] font-serif font-bold text-amber-600 block">
                        Payout: £{totalHandAmount.toLocaleString()}
                      </span>
                    </div>
                  </div>

                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer Info Box */}
      <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 text-xs text-slate-600 flex items-start gap-3">
        <Info className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <span className="font-bold text-slate-900">How Rotation Payouts Work</span>
          <p className="text-slate-500 text-[11px] leading-relaxed">
            In accordance with Pardner Circle UK rules, every member receives their assigned full lump-sum hand payout of <strong className="text-slate-900">£{totalHandAmount.toLocaleString()}</strong> exactly once per cycle on their scheduled hand date. Rotation positions are locked at kickoff to ensure 100% transparency.
          </p>
        </div>
      </div>

    </div>
  );
};
