import React from 'react';
import { 
  ShieldCheck, 
  CheckCircle2, 
  Clock, 
  Calendar, 
  Users, 
  PoundSterling, 
  Activity, 
  Lock, 
  Sparkles, 
  CheckSquare, 
  Square,
  Award
} from 'lucide-react';
import { Circle, Membership, Contribution, UserProfile } from '../../types';
import { CircleHealthBadge, HealthScoreType } from './CircleHealthBadge';
import { MemberReliabilityBadge } from './MemberReliabilityBadge';
import { OrganiserBadge } from './OrganiserBadge';

interface Props {
  circle: Circle;
  membership?: Membership;
  contributions?: Contribution[];
  userProfile?: UserProfile | null;
  onOpenCertificate?: () => void;
}

export const TrustDashboard: React.FC<Props> = ({
  circle,
  membership,
  contributions = [],
  userProfile,
  onOpenCertificate
}) => {
  const memberContributions = contributions.filter(
    c => c.circleId === circle.circleId && (userProfile?.userId ? c.memberId === userProfile.userId : false)
  );

  const completedContributions = memberContributions.filter(c => c.status === 'paid').length;
  const currentRound = circle.currentRound ?? 0;
  const totalRounds = circle.totalRounds || circle.maximumMembers || 1;
  const completionPercentage = circle.completionPercentage ?? Math.round((circle.currentMembers / Math.max(1, circle.maximumMembers)) * 100);
  const onTimePct = memberContributions.length > 0
    ? Math.round((completedContributions / memberContributions.length) * 100)
    : 0;
  const completedCirclesCount = userProfile?.circlesCompleted ?? 0;
  const reliabilityRating = memberContributions.length === 0 ? 0 : onTimePct >= 95 ? 5 : onTimePct >= 85 ? 4 : onTimePct >= 70 ? 3 : 2;

  // Health calculation based on overdue contributions
  const overdueCount = contributions.filter(c => c.circleId === circle.circleId && c.status === 'overdue').length;
  let healthScore: HealthScoreType = 'excellent';
  if (overdueCount === 0) healthScore = 'excellent';
  else if (overdueCount === 1) healthScore = 'needs_attention';
  else if (overdueCount <= 3) healthScore = 'action_required';
  else healthScore = 'critical';

  // Timeline Stages
  const stages = [
    { id: 'open', label: 'Open' },
    { id: 'ready', label: 'Ready' },
    { id: 'locked', label: 'Locked' },
    { id: 'active', label: 'Active' },
    { id: 'completed', label: 'Completed' },
    { id: 'archived', label: 'Archived' }
  ];

  const getStageIndex = (status: string) => {
    switch (status) {
      case 'open': return 0;
      case 'ready': return 1;
      case 'locked': return 2;
      case 'active': return 3;
      case 'completed': return 4;
      case 'archived': return 5;
      default: return 0;
    }
  };

  const currentStageIndex = getStageIndex(circle.status);

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-100 text-emerald-950 rounded-full text-xs font-bold border border-emerald-300">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-800" /> Trust & Transparency Dashboard
          </div>
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900">
            {circle.circleName}
          </h2>
          <div className="flex items-center gap-3 pt-1">
            <OrganiserBadge tier="new" completedCircles={0} size="sm" />
            <CircleHealthBadge score={healthScore} showDetails={false} />
          </div>
        </div>

        {circle.status === 'completed' && onOpenCertificate && (
          <button
            onClick={onOpenCertificate}
            className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl shadow transition flex items-center gap-2 self-start sm:self-auto cursor-pointer"
          >
            <Award className="w-4 h-4" /> View Completion Certificate
          </button>
        )}
      </div>

      {/* Feature 4: Circle Timeline */}
      <div className="space-y-2">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Circle Lifecycle Stage</span>
        <div className="grid grid-cols-6 gap-1 sm:gap-2">
          {stages.map((stg, idx) => {
            const isDone = idx < currentStageIndex;
            const isCurrent = idx === currentStageIndex;

            return (
              <div
                key={stg.id}
                className={`p-2 rounded-xl text-center border text-[10px] transition font-bold flex flex-col items-center justify-center gap-1 ${
                  isCurrent
                    ? 'bg-emerald-800 text-amber-300 border-emerald-900 ring-2 ring-emerald-700/50 shadow-xs'
                    : isDone
                    ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                    : 'bg-slate-50 text-slate-400 border-slate-200'
                }`}
              >
                <span>{stg.label}</span>
                {isCurrent && <span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-ping" />}
              </div>
            );
          })}
        </div>
      </div>

      {/* Feature 2: Circle Progress Tracker */}
      <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
        <div className="flex justify-between items-center text-xs">
          <span className="font-serif font-bold text-slate-900">Circle Progress</span>
          <span className="font-bold text-emerald-800">{completionPercentage}% Complete</span>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-slate-200 h-3 rounded-full overflow-hidden p-0.5">
          <div
            className="bg-emerald-800 h-2 rounded-full transition-all duration-500"
            style={{ width: `${completionPercentage}%` }}
          />
        </div>

        <div className="grid grid-cols-3 gap-2 text-center text-xs pt-1">
          <div className="bg-white p-2 rounded-xl border border-slate-200">
            <span className="text-[10px] text-slate-400 block uppercase">Round Progress</span>
            <strong className="text-slate-900">
              {circle.paymentFrequency === 'weekly' ? 'Week' : 'Month'} {currentRound} of {totalRounds}
            </strong>
          </div>
          <div className="bg-white p-2 rounded-xl border border-slate-200">
            <span className="text-[10px] text-slate-400 block uppercase">Members</span>
            <strong className="text-emerald-800 font-bold">{circle.currentMembers} of {circle.maximumMembers}</strong>
          </div>
          <div className="bg-white p-2 rounded-xl border border-slate-200">
            <span className="text-[10px] text-slate-400 block uppercase">Total Pot</span>
            <strong className="text-amber-700 font-serif font-bold">£{(circle.contributionAmount * circle.maximumMembers).toLocaleString()}</strong>
          </div>
        </div>
      </div>

      {/* Feature 5: Trust Dashboard Summary Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
          <span className="text-[10px] text-slate-500 uppercase block font-semibold">Circle Status</span>
          <strong className="text-slate-900 font-bold capitalize">{circle.status}</strong>
        </div>
        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
          <span className="text-[10px] text-slate-500 uppercase block font-semibold">Members Joined</span>
          <strong className="text-slate-900 font-bold">{circle.currentMembers} / {circle.maximumMembers}</strong>
        </div>
        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
          <span className="text-[10px] text-slate-500 uppercase block font-semibold">Scheduled Hand Date</span>
          <strong className="text-emerald-800 font-bold">{membership?.handDate || 'Pending Assignment'}</strong>
        </div>
        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
          <span className="text-[10px] text-slate-500 uppercase block font-semibold">Contributions Recorded</span>
          <strong className="text-slate-900 font-bold">{contributions.filter(c => c.status === 'paid').length} Payments</strong>
        </div>
      </div>

      {/* Feature 3: Personal Contribution Tracker */}
      <div className="p-4 bg-emerald-50/70 rounded-2xl border border-emerald-200/80 space-y-3">
        <div className="flex items-center justify-between border-b border-emerald-200/60 pb-2">
          <span className="font-serif font-bold text-xs text-emerald-950">Your Personal Contribution Status</span>
          <span className="text-[11px] font-bold text-emerald-800">
            Instalment: £{circle.contributionAmount} / <span className="capitalize">{circle.paymentFrequency}</span>
          </span>
        </div>

        {memberContributions.length === 0 ? (
          <p className="text-xs text-slate-600">
            No personal contributions recorded in this circle yet. Paid and upcoming instalments will appear here.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2 text-xs">
            {memberContributions.map((c, idx) => (
              <div
                key={c.contributionId}
                className={`px-2.5 py-1 rounded-lg border font-semibold flex items-center gap-1 shadow-2xs ${
                  c.status === 'paid'
                    ? 'bg-white border-emerald-300 text-emerald-900'
                    : 'bg-amber-100 border-amber-300 text-amber-950 font-bold'
                }`}
              >
                {c.status === 'paid' ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                ) : (
                  <Clock className="w-3.5 h-3.5 text-amber-700" />
                )}
                <span>
                  #{idx + 1}: {c.status === 'paid' ? 'Paid' : `Due (£${c.amount})`}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Feature 6: Private Member Reliability Score */}
      <MemberReliabilityBadge
        rating={reliabilityRating as any}
        onTimePercentage={onTimePct}
        completedCirclesCount={completedCirclesCount}
      />

    </div>
  );
};
