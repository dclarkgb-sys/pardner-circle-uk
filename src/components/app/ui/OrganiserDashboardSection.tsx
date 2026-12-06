import React from 'react';
import { Users, Shield, TrendingUp, AlertCircle, Award, CheckCircle2, ArrowRight, UserPlus, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface OrganiserDashboardProps {
  totalCircles?: number;
  totalMembers?: number;
  completionRate?: number;
  outstandingContributions?: number;
  trustScore?: number;
  onInviteMember?: () => void;
}

export const OrganiserDashboardSection: React.FC<OrganiserDashboardProps> = ({
  totalCircles = 0,
  totalMembers = 0,
  completionRate = 0,
  outstandingContributions = 0,
  trustScore = 0,
  onInviteMember,
}) => {
  const navigate = useNavigate();

  return (
    <div className="bg-slate-900 text-white rounded-2xl border border-slate-800 p-5 sm:p-6 shadow-md space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-amber-500/20 text-amber-400 rounded-xl border border-amber-500/30">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
                Organiser Dashboard
              </h3>
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300 bg-amber-950/80 px-2 py-0.5 rounded-full border border-amber-600/40">
                Organiser Console
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Community governance and circle health oversight
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              if (onInviteMember) onInviteMember();
              else navigate('/app/create');
            }}
            className="py-2 px-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Invite Member</span>
          </button>
          <button
            onClick={() => navigate('/app/admin')}
            className="py-2 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl border border-slate-700 transition flex items-center gap-1.5 cursor-pointer"
          >
            <span>Full Console</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 5 Required Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {/* Metric 1: Total Circles */}
        <div className="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700/80">
          <span className="text-[10px] uppercase font-bold text-slate-400 block">Total Circles</span>
          <span className="text-xl sm:text-2xl font-extrabold text-white tabular-nums block mt-1">
            {totalCircles}
          </span>
          <span className="text-[11px] text-emerald-400 font-medium block mt-0.5">
            {totalCircles === 0 ? 'No circles created yet' : 'Active & In Good Standing'}
          </span>
        </div>

        {/* Metric 2: Total Members */}
        <div className="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700/80">
          <span className="text-[10px] uppercase font-bold text-slate-400 block">Total Members</span>
          <span className="text-xl sm:text-2xl font-extrabold text-white tabular-nums block mt-1">
            {totalMembers}
          </span>
          <span className="text-[11px] text-slate-400 font-medium block mt-0.5">
            {totalMembers === 0 ? 'No members joined yet' : 'Verified Participants'}
          </span>
        </div>

        {/* Metric 3: Completion Rate */}
        <div className="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700/80">
          <span className="text-[10px] uppercase font-bold text-slate-400 block">Completion Rate</span>
          <span className="text-xl sm:text-2xl font-extrabold text-white tabular-nums block mt-1">
            {completionRate}%
          </span>
          <span className="text-[11px] text-emerald-400 font-medium block mt-0.5">
            {completionRate === 0 ? 'No rounds recorded yet' : 'Cycle Progress'}
          </span>
        </div>

        {/* Metric 4: Outstanding Contributions */}
        <div className="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700/80">
          <span className="text-[10px] uppercase font-bold text-slate-400 block">Outstanding</span>
          <span className="text-xl sm:text-2xl font-extrabold text-emerald-400 tabular-nums block mt-1">
            £{outstandingContributions.toFixed(2)}
          </span>
          <span className="text-[11px] text-slate-400 font-medium block mt-0.5">
            {outstandingContributions === 0 ? 'Zero Arrears' : 'Pending Settlement'}
          </span>
        </div>

        {/* Metric 5: Trust Score */}
        <div className="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700/80 col-span-2 sm:col-span-1">
          <span className="text-[10px] uppercase font-bold text-slate-400 block">Trust Score</span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-xl sm:text-2xl font-extrabold text-amber-400 tabular-nums">
              {trustScore}
            </span>
            <span className="text-xs text-slate-400">/ 100</span>
          </div>
          <span className="text-[11px] text-amber-300 font-medium block mt-0.5">
            {trustScore === 0 ? 'Awaiting Activity' : trustScore >= 90 ? 'Exemplary Tier' : 'Active Standing'}
          </span>
        </div>
      </div>
    </div>
  );
};
