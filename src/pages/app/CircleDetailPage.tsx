import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Users, 
  CreditCard, 
  Calendar, 
  ShieldCheck, 
  ArrowLeft, 
  FileText, 
  CheckCircle2, 
  Clock, 
  Share2, 
  MessageSquare,
  Lock,
  Download,
  AlertCircle
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { ProgressBar } from '../../components/app/ui/ProgressBar';
import { PaymentStatusChip } from '../../components/app/ui/PaymentStatusChip';
import { HealthScoreCard } from '../../components/app/ui/HealthScoreCard';
import { PayModal } from '../../components/app/ui/PayModal';
import { ReceiptModal } from '../../components/app/ui/ReceiptModal';
import { KycBadge } from '../../components/kyc/KycBadge';
import { HighRiskMembersSection } from '../../components/app/ui/HighRiskMembersSection';
import { NoCirclesEmptyState } from '../../components/app/ui/EmptyState';
import { formatDisplayDate } from '../../utils/dateUtils';
import { Contribution } from '../../types';

export const CircleDetailPage: React.FC = () => {
  const { circleId } = useParams<{ circleId: string }>();
  const { circles, memberships, contributions, payouts, documents, payContribution } = useApp();
  const { userProfile, currentUser } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<'overview' | 'contributions' | 'hands' | 'members' | 'risk_radar' | 'documents' | 'activity'>('overview');
  const [payModalOpen, setPayModalOpen] = useState(false);
  const [receiptModalOpen, setReceiptModalOpen] = useState(false);
  const [selectedContribution, setSelectedContribution] = useState<Contribution | null>(null);
  const [selectedReceipt, setSelectedReceipt] = useState<any>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [downloadToast, setDownloadToast] = useState<string | null>(null);

  const circle = (circleId ? circles.find((c) => c.circleId === circleId) : undefined) || circles[0];

  if (!circle) {
    return (
      <div className="space-y-6 animate-in fade-in duration-200">
        <div>
          <button
            onClick={() => navigate('/app/circles')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-900 transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Circles</span>
          </button>
        </div>
        <NoCirclesEmptyState />
      </div>
    );
  }

  const circleMembers = memberships.filter((m) => m.circleId === circle.circleId);
  const circleContributions = contributions.filter((c) => c.circleId === circle.circleId);
  const circlePayouts = payouts.filter((p) => p.circleId === circle.circleId);
  const circleDocs = documents.filter((d) => d.circleId === circle.circleId);

  const totalRounds = circle.totalRounds || circle.maximumMembers || 10;
  const currentRound = circle.currentRound || 1;
  const completionPercentage = circle.completionPercentage || Math.round((currentRound / totalRounds) * 100);

  const memberFullName = userProfile?.firstName
    ? `${userProfile.firstName} ${userProfile.lastName || ''}`.trim()
    : currentUser?.displayName || 'Member';

  const handlePayClick = (c?: Contribution) => {
    if (!c) return;
    setSelectedContribution(c);
    setPayModalOpen(true);
  };

  const handleViewReceipt = (c?: Contribution) => {
    if (!c) return;
    const safeId = c.contributionId || 'unknown';
    setSelectedReceipt({
      receiptId: `REC-${safeId.slice(-6).toUpperCase()}`,
      circleName: circle.circleName,
      memberName: memberFullName,
      amount: c.amount,
      date: c.paidDate || c.dueDate || null,
      reference: c.paymentReference || `PCUK-${safeId.slice(-6).toUpperCase()}`,
      status: c.status === 'paid' || c.status === 'verified' ? 'Paid' : 'Recorded',
      rotationPosition: undefined,
    });
    setReceiptModalOpen(true);
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Back button */}
      <div>
        <button
          onClick={() => navigate('/app/circles')}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-900 transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Circles</span>
        </button>
      </div>

      {/* Circle Header Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                {circle.category || 'General Savings'}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                🟢 Healthy ({circle.circleHealthScore || 94}/100)
              </span>
              <span className="text-xs font-semibold text-slate-500">
                Organised by {circle.administratorName || 'Aisha Okonkwo'}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{circle.circleName}</h1>
            <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">{circle.description}</p>
          </div>

          {/* Action Buttons: Invite Member, View Schedule, View Contributions, Download Statement */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={handleShare}
              className="py-2.5 px-3.5 bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer"
            >
              <Share2 className="w-4 h-4" />
              <span>{copiedLink ? 'Copied Link!' : 'Invite Member'}</span>
            </button>

            <button
              onClick={() => setActiveTab('hands')}
              className="py-2.5 px-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition flex items-center gap-1.5 cursor-pointer"
            >
              <Calendar className="w-4 h-4 text-slate-600" />
              <span>View Schedule</span>
            </button>

            <button
              onClick={() => setActiveTab('contributions')}
              className="py-2.5 px-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition flex items-center gap-1.5 cursor-pointer"
            >
              <CreditCard className="w-4 h-4 text-slate-600" />
              <span>View Contributions</span>
            </button>

            <button
              onClick={() => {
                setDownloadToast(`Official ledger statement generated for ${circle.circleName}. Download started.`);
                setTimeout(() => setDownloadToast(null), 3500);
              }}
              className="py-2.5 px-3.5 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-xl border border-slate-200 shadow-2xs transition flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-4 h-4 text-slate-600" />
              <span>{downloadToast ? 'Statement Ready!' : 'Download Statement'}</span>
            </button>
          </div>
        </div>

        {/* Circle Notes & Community Guidelines */}
        {circle.circleNotes && (
          <div className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-4 sm:p-5 space-y-1.5 animate-in fade-in duration-200">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-900">
              <FileText className="w-4 h-4 text-amber-700 shrink-0" />
              <span className="uppercase tracking-wider">Circle Notes & Community Guidelines</span>
            </div>
            <p className="text-xs text-amber-950 font-medium whitespace-pre-wrap leading-relaxed">
              {circle.circleNotes}
            </p>
          </div>
        )}

        {/* Section 9: Circle Timeline Lifecycle (OPEN -> READY -> LOCKED -> ACTIVE -> COMPLETED -> ARCHIVED) */}
        <div className="bg-slate-50/80 rounded-2xl p-4 border border-slate-200/80 space-y-2">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 uppercase tracking-wider">
            <span>Circle Lifecycle Status</span>
            <span className="text-emerald-700 font-extrabold">Current Phase: {circle.status?.toUpperCase() || 'ACTIVE'}</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 pt-1">
            {[
              { id: 'open', label: '1. OPEN' },
              { id: 'ready', label: '2. READY' },
              { id: 'locked', label: '3. LOCKED' },
              { id: 'active', label: '4. ACTIVE' },
              { id: 'completed', label: '5. COMPLETED' },
              { id: 'archived', label: '6. ARCHIVED' },
            ].map((step, idx) => {
              const currentStatus = circle.status || 'active';
              const isCurrent = currentStatus === step.id || (currentStatus === 'open' && step.id === 'open');
              const isPast = (currentStatus === 'active' && ['open', 'ready', 'locked'].includes(step.id)) ||
                             (currentStatus === 'completed' && ['open', 'ready', 'locked', 'active'].includes(step.id));

              return (
                <div
                  key={step.id}
                  className={`py-2 px-2.5 rounded-xl text-center text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                    isCurrent
                      ? 'bg-emerald-800 text-white shadow-xs ring-2 ring-emerald-600/30'
                      : isPast
                      ? 'bg-emerald-100/70 text-emerald-800 border border-emerald-200'
                      : 'bg-white text-slate-400 border border-slate-200/60'
                  }`}
                >
                  {isPast && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />}
                  {isCurrent && <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />}
                  <span>{step.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Section 8: Summary Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 pt-4 border-t border-slate-100">
          <div>
            <span className="text-xs text-slate-400 font-medium">Contribution</span>
            <div className="text-xl sm:text-2xl font-extrabold text-slate-900">
              £{circle.contributionAmount}
              <span className="text-xs font-semibold text-slate-500 ml-1">/{circle.paymentFrequency}</span>
            </div>
          </div>

          <div>
            <span className="text-xs text-slate-400 font-medium">Members</span>
            <div className="text-xl sm:text-2xl font-extrabold text-slate-900">
              {circle.currentMembers} / {circle.maximumMembers}
            </div>
          </div>

          <div>
            <span className="text-xs text-slate-400 font-medium">Rounds</span>
            <div className="text-xl sm:text-2xl font-extrabold text-slate-900">
              {currentRound} / {totalRounds}
            </div>
          </div>

          <div>
            <span className="text-xs text-slate-400 font-medium">Completion</span>
            <div className="text-xl sm:text-2xl font-extrabold text-emerald-800">
              {completionPercentage}%
            </div>
          </div>

          <div>
            <span className="text-xs text-slate-400 font-medium">Next Hand</span>
            <div className="text-xl sm:text-2xl font-extrabold text-slate-900">
              15 September
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1.5 pt-2">
          <ProgressBar
            value={completionPercentage}
            label={`Overall Circle Progress (${completionPercentage}%)`}
            sublabel="8 completed rounds • 2 rounds remaining"
            size="md"
            color="emerald"
          />
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-3 overflow-x-auto">
        {[
          { key: 'overview', label: 'Overview' },
          { key: 'contributions', label: `Contributions (${circleContributions.length || 10})` },
          { key: 'hands', label: 'Hand Schedule' },
          { key: 'members', label: `Members (${circleMembers.length || 10})` },
          { key: 'risk_radar', label: 'Predictive Risk Radar' },
          { key: 'documents', label: `Documents (${circleDocs.length || 3})` },
          { key: 'activity', label: 'Activity' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as any)}
            className={`py-2 px-4 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
              activeTab === tab.key
                ? 'bg-emerald-800 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Overview */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Rules & Governance */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <h3 className="text-base font-bold text-slate-900">Circle Guidelines & Governance</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                  <span className="font-bold text-slate-900 block">Payment Cutoff</span>
                  <p className="text-slate-600">All contributions due by 6:00 PM on payment day.</p>
                </div>
                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                  <span className="font-bold text-slate-900 block">Rotation Method</span>
                  <p className="text-slate-600">Fixed rotating order established at circle launch.</p>
                </div>
                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                  <span className="font-bold text-slate-900 block">Payout Timing</span>
                  <p className="text-slate-600">Disbursed directly within 24 hours of round completion.</p>
                </div>
                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                  <span className="font-bold text-slate-900 block">Organiser Oversight</span>
                  <p className="text-slate-600">Administered under UK Community Savings charter.</p>
                </div>
              </div>
            </div>

            {/* Hand Summary Card */}
            <div className="bg-gradient-to-br from-slate-900 to-emerald-950 text-white rounded-2xl p-6 border border-emerald-500/40 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                  Your Assigned Hand
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-400 text-slate-950">
                  Position #4
                </span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl sm:text-4xl font-extrabold text-white">£2,000.00</span>
                <span className="text-xs text-emerald-300 font-medium">Scheduled for 15 August 2026</span>
              </div>
              <p className="text-xs text-slate-300">
                You are on track to receive the full pot on Round 4. All previous 3 rounds were paid punctually.
              </p>
            </div>
          </div>

          <div className="space-y-6">
            <HealthScoreCard
              score={94}
              status="excellent"
              factors={{
                contributionCompletionPct: 100,
                paymentPunctualityPct: 96,
                participationPct: 92,
                organiserActivityPct: 100,
                memberConfirmationsPct: 95,
              }}
            />
          </div>
        </div>
      )}

      {/* Tab 2: Contributions */}
      {activeTab === 'contributions' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
          <div className="p-4 sm:p-6 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">Rounds & Contribution Records</h3>
              <p className="text-xs text-slate-500">Every contribution produces an official digital receipt</p>
            </div>
            {circleContributions.length > 0 && (
              <button
                onClick={() => handlePayClick(circleContributions[0])}
                className="py-2 px-4 bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition cursor-pointer"
              >
                + Record Payment
              </button>
            )}
          </div>

          {circleContributions.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              No contribution records yet for this circle.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {circleContributions.map((c, idx) => (
                <div
                  key={c.contributionId}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50 transition"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-700 font-bold text-xs flex items-center justify-center">
                      #{idx + 1}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs sm:text-sm text-slate-900">
                          Round {idx + 1} Contribution
                        </span>
                        <PaymentStatusChip status={c.status} size="sm" />
                      </div>
                      <p className="text-[11px] text-slate-500">
                        Due: {formatDisplayDate(c.dueDate)} {c.paidDate && `• Paid on ${formatDisplayDate(c.paidDate)}`}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 self-end sm:self-center">
                    <span className="font-extrabold text-sm text-slate-900">£{c.amount}</span>
                    {c.status === 'paid' || c.status === 'verified' ? (
                      <button
                        onClick={() => handleViewReceipt(c)}
                        className="py-1.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-lg transition cursor-pointer flex items-center gap-1.5"
                      >
                        <FileText className="w-3.5 h-3.5 text-emerald-700" />
                        <span>Receipt</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => handlePayClick(c)}
                        className="py-1.5 px-3 bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg transition cursor-pointer"
                      >
                        Pay Now
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Hand Schedule */}
      {activeTab === 'hands' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6">
          <div>
            <h3 className="text-base font-bold text-slate-900">Full Rotating Hand Schedule</h3>
            <p className="text-xs text-slate-500">Sequential order of payouts for all {circle.maximumMembers} members</p>
          </div>

          <div className="space-y-3">
            {[
              { pos: 1, name: 'Sarah Jenkins', amount: 2000, date: '15 May 2026', status: 'Completed' },
              { pos: 2, name: 'Michael Osei', amount: 2000, date: '15 June 2026', status: 'Completed' },
              { pos: 3, name: 'Grace Taylor', amount: 2000, date: '15 July 2026', status: 'Completed' },
              { pos: 4, name: `${memberFullName} (YOU)`, amount: 2000, date: '15 August 2026', status: 'Scheduled (Current)', isUser: true },
              { pos: 5, name: 'Aisha Okonkwo', amount: 2000, date: '15 September 2026', status: 'Upcoming' },
              { pos: 6, name: 'Kofi Mensa', amount: 2000, date: '15 October 2026', status: 'Upcoming' },
              { pos: 7, name: 'David Smith', amount: 2000, date: '15 November 2026', status: 'Upcoming' },
              { pos: 8, name: 'Fatima Al-Sayed', amount: 2000, date: '15 December 2026', status: 'Upcoming' },
              { pos: 9, name: 'Leroy Johnson', amount: 2000, date: '15 January 2027', status: 'Upcoming' },
              { pos: 10, name: 'Hannah Clarke', amount: 2000, date: '15 February 2027', status: 'Upcoming' },
            ].map((round) => (
              <div
                key={round.pos}
                className={`p-4 rounded-xl border flex items-center justify-between transition ${
                  round.isUser
                    ? 'bg-amber-50/80 border-amber-300 ring-2 ring-amber-400/40 shadow-xs'
                    : round.status === 'Completed'
                    ? 'bg-slate-50 border-slate-200/80'
                    : 'bg-white border-slate-200'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <div
                    className={`w-9 h-9 rounded-xl font-bold text-xs flex items-center justify-center ${
                      round.isUser
                        ? 'bg-amber-400 text-slate-950'
                        : round.status === 'Completed'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    #{round.pos}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`font-bold text-xs sm:text-sm ${round.isUser ? 'text-amber-950 font-extrabold' : 'text-slate-900'}`}>
                        {round.name}
                      </span>
                      {round.isUser && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-200 text-amber-950">
                          Your Turn Next
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-slate-500 font-medium">{formatDisplayDate(round?.date)}</span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="block font-extrabold text-sm text-slate-900">£{round.amount}</span>
                  <span
                    className={`text-[11px] font-semibold ${
                      round.status === 'Completed'
                        ? 'text-emerald-700'
                        : round.isUser
                        ? 'text-amber-800'
                        : 'text-slate-400'
                    }`}
                  >
                    {round.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Members */}
      {activeTab === 'members' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">Circle Members ({circleMembers.length || 10})</h3>
              <p className="text-xs text-slate-500">Verified members participating in this savings cycle</p>
            </div>
            <button
              onClick={handleShare}
              className="py-2 px-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition flex items-center gap-1.5 cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Invite Member</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            {[
              { name: 'Aisha Okonkwo', role: 'Circle Organiser', tier: 'tier3_organiser' as const, status: 'verified' as const, joined: '01 Jan 2026', pos: 5 },
              { name: memberFullName, role: 'Member (You)', tier: 'tier2_verified' as const, status: 'verified' as const, joined: '01 Jan 2026', pos: 4 },
              { name: 'Sarah Jenkins', role: 'Member', tier: 'tier2_verified' as const, status: 'verified' as const, joined: '02 Jan 2026', pos: 1 },
              { name: 'Michael Osei', role: 'Member', tier: 'tier2_verified' as const, status: 'verified' as const, joined: '02 Jan 2026', pos: 2 },
              { name: 'Grace Taylor', role: 'Member', tier: 'tier2_verified' as const, status: 'verified' as const, joined: '03 Jan 2026', pos: 3 },
              { name: 'Kofi Mensa', role: 'Member', tier: 'tier1_basic' as const, status: 'in_review' as const, joined: '03 Jan 2026', pos: 6 },
              { name: 'David Smith', role: 'Member', tier: 'tier2_verified' as const, status: 'verified' as const, joined: '04 Jan 2026', pos: 7 },
              { name: 'Fatima Al-Sayed', role: 'Member', tier: 'tier2_verified' as const, status: 'verified' as const, joined: '05 Jan 2026', pos: 8 },
              { name: 'Leroy Johnson', role: 'Member', tier: 'tier2_verified' as const, status: 'verified' as const, joined: '05 Jan 2026', pos: 9 },
              { name: 'Hannah Clarke', role: 'Member', tier: 'tier2_verified' as const, status: 'verified' as const, joined: '06 Jan 2026', pos: 10 },
            ].map((m, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl border border-slate-100 bg-slate-50 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-emerald-800 text-amber-300 font-bold text-xs flex items-center justify-center">
                    {m.name.charAt(0)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs text-slate-900">{m.name}</span>
                      <KycBadge status={m.status} tier={m.tier} size="sm" showLabel={false} />
                    </div>
                    <span className="text-[10px] text-slate-500">{m.role}</span>
                  </div>
                </div>
                <div className="text-right text-[11px]">
                  <span className="font-bold text-slate-800">Pos #{m.pos}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab: Predictive Risk Radar */}
      {activeTab === 'risk_radar' && (
        <div>
          <HighRiskMembersSection circleId={circle.circleId} isOrganiserView={true} />
        </div>
      )}

      {/* Tab 5: Documents */}
      {activeTab === 'documents' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <h3 className="text-base font-bold text-slate-900">Circle Legal Documents & Vault</h3>
          <div className="space-y-3">
            {[
              { title: 'Pardner Circle Governance Agreement', date: '2026-01-01', type: 'Agreement' },
              { title: 'Digital Hand Rotation Charter', date: '2026-01-01', type: 'Schedule' },
              { title: 'Monthly Contribution Statement', date: '2026-08-01', type: 'Statement' },
            ].map((doc, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl border border-slate-100 bg-slate-50 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-emerald-100 text-emerald-800 rounded-lg">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-xs sm:text-sm text-slate-900 block">{doc.title}</span>
                    <span className="text-[11px] text-slate-500">Generated: {formatDisplayDate(doc.date)}</span>
                  </div>
                </div>
                <button
                  onClick={() => {
                    if (circleContributions[0]) {
                      handleViewReceipt(circleContributions[0]);
                    } else {
                      setSelectedReceipt({
                        receiptId: `DOC-${circle.circleId.slice(-4).toUpperCase()}-${idx + 1}`,
                        circleName: circle.circleName,
                        memberName: memberFullName,
                        amount: circle.contributionAmount,
                        date: doc.date,
                        reference: `${circle.circleId.toUpperCase()}-${doc.type.toUpperCase()}`,
                        status: 'Certified',
                      });
                      setReceiptModalOpen(true);
                    }
                  }}
                  className="py-1.5 px-3 bg-white hover:bg-slate-100 text-slate-700 font-semibold text-xs rounded-lg border border-slate-200 transition cursor-pointer flex items-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 6: Activity */}
      {activeTab === 'activity' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">Circle Audit & Activity Feed</h3>
              <p className="text-xs text-slate-500">Immutable ledger events, milestone confirmations, and notifications</p>
            </div>
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
              Live Ledger Stream
            </span>
          </div>

          <div className="divide-y divide-slate-100 pt-2">
            {[
              {
                title: 'Hand Payout Disbursed',
                desc: 'Round 3 Hand of £2,000 disbursed to Grace Taylor by Organiser.',
                time: '2 hours ago',
                icon: CheckCircle2,
                color: 'text-emerald-600 bg-emerald-50'
              },
              {
                title: 'Contribution Recorded',
                desc: `${memberFullName} recorded £200.00 contribution for Round 3 (Ref: PCUK-948123).`,
                time: '1 day ago',
                icon: CreditCard,
                color: 'text-blue-600 bg-blue-50'
              },
              {
                title: 'Circle Milestone Reached',
                desc: 'Brixton Community Circle achieved 80% completion with 100% on-time payment reliability.',
                time: '3 days ago',
                icon: ShieldCheck,
                color: 'text-amber-600 bg-amber-50'
              },
              {
                title: 'Member Verification Completed',
                desc: 'Hannah Clarke completed identity verification and accepted charter rules.',
                time: '1 week ago',
                icon: Users,
                color: 'text-slate-600 bg-slate-100'
              }
            ].map((event, idx) => {
              const Icon = event.icon;
              return (
                <div key={idx} className="py-3.5 flex items-start gap-3.5">
                  <div className={`p-2 rounded-xl shrink-0 ${event.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-xs sm:text-sm font-bold text-slate-900">{event.title}</h4>
                      <span className="text-[11px] text-slate-400 shrink-0">{event.time}</span>
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{event.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Pay Modal */}
      <PayModal
        isOpen={payModalOpen}
        onClose={() => setPayModalOpen(false)}
        contribution={selectedContribution}
        circleName={circle.circleName}
        onPaymentSuccess={async (id, method, ref) => {
          await payContribution(id, method, ref);
        }}
      />

      {/* Receipt Modal */}
      <ReceiptModal
        isOpen={receiptModalOpen}
        onClose={() => setReceiptModalOpen(false)}
        receiptData={selectedReceipt}
      />
    </div>
  );
};
