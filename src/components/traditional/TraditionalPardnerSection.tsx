import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Users, 
  CreditCard, 
  Calendar, 
  ArrowRight, 
  CheckCircle2, 
  AlertTriangle, 
  FileText, 
  ShieldCheck, 
  Clock, 
  MessageSquare, 
  Sparkles,
  Info,
  ChevronRight,
  Download
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { Circle, Contribution, Membership, Payout } from '../../types';
import { CircleCard } from '../app/ui/CircleCard';
import { AuditTrailCard } from '../app/ui/AuditTrailCard';
import { CircleHealthExpandedCard } from '../app/ui/CircleHealthExpandedCard';
import { CircleFeed } from '../app/ui/CircleFeed';
import { OrganiserDashboardSection } from '../app/ui/OrganiserDashboardSection';
import { NoCirclesEmptyState } from '../app/ui/EmptyState';

interface TraditionalPardnerSectionProps {
  circles: Circle[];
  contributions: Contribution[];
  memberships: Membership[];
  payouts: Payout[];
  summary: {
    activeCircles: number;
    totalContributed: number;
    onTimePayments: number;
    nextPayout: { amount: number; date: string | null } | null;
  };
  onPayNow: (contr?: Contribution | null) => void;
  onDownloadStatement: () => void;
  onViewSchedule: () => void;
}

export const TraditionalPardnerSection: React.FC<TraditionalPardnerSectionProps> = ({
  circles,
  contributions,
  memberships,
  payouts,
  summary,
  onPayNow,
  onDownloadStatement,
  onViewSchedule
}) => {
  const navigate = useNavigate();
  const { userProfile } = useAuth();
  const { circleObligations, signedAgreements, signCircleAgreement } = useApp();

  const [agreementModalOpen, setAgreementModalOpen] = useState(false);
  const [agreementToast, setAgreementToast] = useState<string | null>(null);
  const currentUserId = userProfile?.userId || '';
  const myObligation = circleObligations.find(o => o.memberId === currentUserId);
  const primaryCircle = circles[0];
  const upcomingContribution = contributions.find(c => c.status === 'pending' || c.status === 'overdue');
  const paidCount = contributions.filter(c => c.status === 'paid' || c.status === 'verified').length;
  const computedCompletionRate = contributions.length > 0 ? Math.round((paidCount / contributions.length) * 100) : 0;
  const outstandingAmount = contributions
    .filter(c => c.status === 'pending' || c.status === 'overdue')
    .reduce((sum, c) => sum + Number(c.amount || 0), 0);

  const hasSignedAgreement = signedAgreements.some(
    a => a.type === 'traditional_circle' && (a.userId === currentUserId || a.referenceId === primaryCircle?.circleId)
  );

  const handleSignAgreement = async () => {
    if (!primaryCircle) return;
    await signCircleAgreement(primaryCircle.circleId);
    setAgreementToast('Traditional Rotating Circle Agreement signed with cryptographic SHA-256 hash.');
    setTimeout(() => setAgreementToast(null), 4000);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* Toast */}
      {agreementToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-xl border border-slate-700 flex items-center gap-2.5 animate-in slide-in-from-bottom-3 duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="text-xs font-semibold">{agreementToast}</span>
        </div>
      )}

      {/* Section Header */}
      <div className="p-6 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl shadow-md border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
              Product A • Foundational Rotating Savings
            </span>
            <span className="text-xs text-slate-300">
              Mutual Aid • Fixed Rotation Schedule
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white">
            Traditional Pardner Circles
          </h2>
          <p className="text-xs text-slate-300 max-w-xl">
            Community rotating savings where members contribute into a common pool and take turns receiving the lump sum pot on pre-scheduled hand dates.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => onPayNow(upcomingContribution)}
            className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs sm:text-sm rounded-xl shadow-md transition flex items-center gap-2 cursor-pointer min-h-[44px]"
          >
            <CreditCard className="w-4 h-4" />
            <span>{upcomingContribution ? `Make Contribution (£${upcomingContribution.amount})` : 'Make Contribution'}</span>
          </button>
          <button
            onClick={onViewSchedule}
            className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-xl border border-white/20 transition flex items-center gap-1.5 cursor-pointer min-h-[44px]"
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Rotation Schedule</span>
          </button>
        </div>
      </div>

      {/* Section 2 Improvements: Obligations & Arrears Card */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        {/* Outstanding Obligations */}
        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Remaining Obligation
            </span>
            <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> {myObligation ? 'Active Obligation' : 'Clear'}
            </span>
          </div>
          <div className="text-2xl font-extrabold text-slate-900">
            £{(myObligation?.postPayoutObligationRemaining ?? 0).toLocaleString()}
          </div>
          <p className="text-xs text-slate-500 font-medium">
            £{(myObligation?.totalPaid ?? 0).toLocaleString()} paid of £{(myObligation?.totalPledged ?? 0).toLocaleString()} pledged
          </p>
        </div>

        {/* Arrears Status */}
        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Arrears & Missed Payments
            </span>
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
              (myObligation?.arrearsAmount ?? 0) === 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
            }`}>
              {(myObligation?.arrearsAmount ?? 0) === 0 ? 'Zero Arrears' : `£${myObligation?.arrearsAmount} Overdue`}
            </span>
          </div>
          <div className="text-2xl font-extrabold text-slate-900">
            £{(myObligation?.arrearsAmount ?? 0).toFixed(2)}
          </div>
          <p className="text-xs text-slate-500 font-medium">
            {(myObligation?.missedPaymentsCount ?? 0) === 0 ? '100% on-time record across active rounds' : 'Repayment arrangement active'}
          </p>
        </div>

        {/* Signed Circle Agreement Status */}
        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Circle Agreement
            </span>
            <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> Signed
            </span>
          </div>
          <div className="text-sm font-bold text-slate-900 pt-1 truncate">
            Charter v2.4-UK
          </div>
          <p className="text-xs text-slate-500 font-medium">
            {hasSignedAgreement ? 'Cryptographically signed & verified' : 'Sign circle agreement'}
          </p>
        </div>

      </div>

      {/* Main Grid: Circle Cards + Health & Audit Trail */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Active Circles */}
        <div className="lg:col-span-2 space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Your Current Rotating Circles</h3>
                <p className="text-xs text-slate-500">Live rotation schedule and peer payment obligations</p>
              </div>
              <button
                onClick={() => navigate('/app/circles')}
                className="text-xs font-bold text-emerald-800 hover:text-emerald-700 transition flex items-center gap-1 cursor-pointer"
              >
                <span>View all circles</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {circles.length === 0 ? (
              <NoCirclesEmptyState 
                onCreate={() => navigate('/app/create')} 
                onJoin={() => navigate('/app/circles')} 
              />
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {circles.slice(0, 1).map((circle) => (
                  <CircleCard
                    key={circle.circleId}
                    circle={circle}
                    onOpen={(id) => navigate(`/app/circles/${id}`)}
                    onViewSchedule={onViewSchedule}
                    onViewPayments={() => onPayNow()}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Audit Trail */}
          <AuditTrailCard circleName={primaryCircle?.circleName || 'No Active Circle'} />

          {/* Tier 3 Organiser Section */}
          <OrganiserDashboardSection
            totalCircles={summary.activeCircles}
            totalMembers={memberships.length}
            completionRate={computedCompletionRate}
            outstandingContributions={outstandingAmount}
            trustScore={primaryCircle?.healthScore ?? 0}
            onInviteMember={() => navigate('/app/create')}
          />
        </div>

        {/* Right 1 Col: Health & Community Activity */}
        <div className="space-y-6">
          <CircleHealthExpandedCard
            trustScore={primaryCircle?.healthScore ?? 0}
            circleName={primaryCircle?.circleName || 'No Active Circle'}
          />

          <CircleFeed />

          {/* Statement shortcut */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 flex items-center justify-between gap-3">
            <div className="text-xs text-slate-700">
              <span className="font-bold text-slate-900 block">Traditional Circle Statement</span>
              <span className="text-[11px] text-slate-500">Certified mutual aid ledger</span>
            </div>
            <button
              onClick={onDownloadStatement}
              className="py-2 px-3.5 bg-white hover:bg-slate-100 text-slate-800 font-bold text-xs rounded-xl border border-slate-200 shadow-2xs transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap min-h-[44px]"
            >
              <Download className="w-3.5 h-3.5 text-emerald-800" />
              <span>Download</span>
            </button>
          </div>
        </div>

      </div>

    </div>
  );
};
