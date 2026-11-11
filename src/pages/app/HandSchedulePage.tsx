import React, { useState } from 'react';
import { 
  Calendar, 
  CheckCircle2, 
  Clock, 
  Sparkles, 
  ShieldCheck, 
  DollarSign, 
  Users, 
  ArrowRight,
  Filter
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';

export const HandSchedulePage: React.FC = () => {
  const { circles } = useApp();
  const { userProfile } = useAuth();

  const [selectedCircleId, setSelectedCircleId] = useState<string>(circles[0]?.circleId || 'circle_brixton_01');

  const activeCircle = circles.find((c) => c.circleId === selectedCircleId) || circles[0];
  const potAmount = activeCircle.contributionAmount * activeCircle.maximumMembers;

  const scheduleRounds = [
    { pos: 1, name: 'Sarah Jenkins', amount: potAmount, date: '15 May 2026', status: 'Completed', paidOn: '15 May 2026' },
    { pos: 2, name: 'Michael Osei', amount: potAmount, date: '15 June 2026', status: 'Completed', paidOn: '15 June 2026' },
    { pos: 3, name: 'Grace Taylor', amount: potAmount, date: '15 July 2026', status: 'Completed', paidOn: '15 July 2026' },
    { 
      pos: 4, 
      name: `${userProfile ? `${userProfile.firstName || ''} ${userProfile.lastName || ''}`.trim() || userProfile.displayName || 'You' : 'You'} (YOU)`, 
      amount: potAmount, 
      date: '15 August 2026', 
      status: 'Current Payout', 
      isUser: true 
    },
    { pos: 5, name: 'Aisha Okonkwo', amount: potAmount, date: '15 September 2026', status: 'Scheduled' },
    { pos: 6, name: 'Kofi Mensa', amount: potAmount, date: '15 October 2026', status: 'Scheduled' },
    { pos: 7, name: 'David Smith', amount: potAmount, date: '15 November 2026', status: 'Scheduled' },
    { pos: 8, name: 'Fatima Al-Sayed', amount: potAmount, date: '15 December 2026', status: 'Scheduled' },
    { pos: 9, name: 'Leroy Johnson', amount: potAmount, date: '15 January 2027', status: 'Scheduled' },
    { pos: 10, name: 'Hannah Clarke', amount: potAmount, date: '15 February 2027', status: 'Scheduled' },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Hand Rotation Schedule</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Full rotating payout schedule and countdown to your designated hand.
          </p>
        </div>

        {/* Circle Selector */}
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={selectedCircleId}
            onChange={(e) => setSelectedCircleId(e.target.value)}
            className="py-2.5 px-3.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800 shadow-2xs outline-none focus:ring-2 focus:ring-emerald-600"
          >
            {circles.map((c) => (
              <option key={c.circleId} value={c.circleId}>
                {c.circleName}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Large Highlight Hero Card */}
      <div className="bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-950 text-white rounded-3xl p-6 sm:p-8 border border-amber-400/40 shadow-xl space-y-5 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 text-xs font-extrabold border border-amber-400/40">
            <Sparkles className="w-3.5 h-3.5" />
            <span>YOUR UPCOMING HAND</span>
          </div>

          <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-500/30">
            Position #4 in Rotation
          </span>
        </div>

        <div className="space-y-1">
          <div className="flex items-baseline gap-3">
            <span className="text-4xl sm:text-5xl font-black text-white tracking-tight">
              £{potAmount.toLocaleString()}.00
            </span>
          </div>
          <p className="text-emerald-200/90 text-sm font-semibold flex items-center gap-2">
            <Calendar className="w-4 h-4 text-amber-400" />
            Payout Date: 15 August 2026 (Round 4 of {activeCircle.maximumMembers})
          </p>
        </div>

        <div className="p-4 bg-slate-900/80 rounded-2xl border border-slate-800 text-xs text-slate-300 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            All 10 members contribute £{activeCircle.contributionAmount} into this round. Upon round completion, the full £{potAmount.toLocaleString()} pot is disbursed to you directly with digital receipt records.
          </p>
        </div>
      </div>

      {/* Rotation Timeline Grid */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-2xs">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            Sequential Hand Schedule — {activeCircle.circleName}
          </h3>
          <p className="text-xs text-slate-500">Transparent order for all {activeCircle.maximumMembers} rounds</p>
        </div>

        <div className="space-y-3">
          {scheduleRounds.map((round) => (
            <div
              key={round.pos}
              className={`p-4 sm:p-5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition ${
                round.isUser
                  ? 'bg-amber-50/90 border-amber-300 ring-2 ring-amber-400/40 shadow-sm'
                  : round.status === 'Completed'
                  ? 'bg-slate-50 border-slate-200/80'
                  : 'bg-white border-slate-200'
              }`}
            >
              <div className="flex items-center gap-4">
                <div
                  className={`w-10 h-10 rounded-2xl font-extrabold text-sm flex items-center justify-center shrink-0 ${
                    round.isUser
                      ? 'bg-amber-400 text-slate-950 shadow-xs'
                      : round.status === 'Completed'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  #{round.pos}
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`font-bold text-sm ${
                        round.isUser ? 'text-amber-950 font-black' : 'text-slate-900'
                      }`}
                    >
                      {round.name}
                    </span>
                    {round.isUser && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-200 text-amber-950 border border-amber-300">
                        ⭐ Your Hand
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                    <span>Scheduled: {round.date}</span>
                    {round.paidOn && <span>• Disbursed on {round.paidOn}</span>}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-4 border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-100">
                <span className="text-base font-extrabold text-slate-900">£{round.amount}</span>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold ${
                    round.status === 'Completed'
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : round.isUser
                      ? 'bg-amber-100 text-amber-900 border border-amber-300'
                      : 'bg-slate-100 text-slate-600 border border-slate-200'
                  }`}
                >
                  {round.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
