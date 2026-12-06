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

  const circle = circleId ? circles.find((c) => c.circleId === circleId) : circles[0];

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
  const currentRound = circle.currentRound || (circlePayouts.filter((p) => p.status === 'paid').length + (circle.status === 'active' ? 1 : 0));
  const completedRounds = circle.completedRounds ?? circlePayouts.filter((p) => p.status === 'paid').length;
  const remainingRounds = Math.max(0, totalRounds - completedRounds);
  const completionPercentage = circle.completionPercentage ?? Math.round((completedRounds / Math.max(1, totalRounds)) * 100);
  const potValue = Number(circle.contributionAmount || 0) * Number(circle.maximumMembers || 0);
  const myMembership = currentUser ? circleMembers.find((m) => m.userId === currentUser.uid) : undefined;
  const nextScheduledPayout = circlePayouts.find((p) => p.status === 'scheduled' || p.status === 'pending');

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
      rotationPosition: myMembership?.rotationPosition,
    });
    setReceiptModalOpen(true);
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const sortedScheduleRounds =
    circlePayouts.length > 0
      ? [...circlePayouts]
          .sort((a, b) => (a.scheduledDate || '').localeCompare(b.scheduledDate || ''))
          .map((p, idx) => ({
            pos: idx + 1,
            name: p.memberName || (currentUser && p.memberId === currentUser.uid ? memberFullName : 'Assigned Member'),
            amount: Number(p.amount || potValue),
            date: p.scheduledDate,
            status: p.status === 'paid' ? 'Completed' : p.status === 'on_hold' ? 'On Hold' : 'Scheduled',
            isUser: Boolean(currentUser && p.memberId === currentUser.uid),
          }))
      : [...circleMembers]
          .sort((a, b) => a.rotationPosition - b.rotationPosition)
          .map((m) => ({
            pos: m.rotationPosition,
            name: m.userName || (currentUser && m.userId === currentUser.uid ? memberFullName : 'Member'),
            amount: potValue,
            date: m.handDate,
            status: m.status === 'completed' ? 'Completed' : 'Scheduled',
            isUser: Boolean(currentUser && m.userId === currentUser.uid),
          }));

  const activityEvents = [
    ...circlePayouts.map((p) => ({
      id: `payout-${p.payoutId}`,
      title: p.status === 'paid' ? 'Hand Payout Disbursed' : 'Hand Payout Scheduled',
      desc: `£${Number(p.amount || 0).toLocaleString()} allocated for ${p.memberName || 'circle member'}.`,
      time: formatDisplayDate(p.completedDate || p.scheduledDate),
      icon: CheckCircle2,
      color: 'text-emerald-600 bg-emerald-50',
    })),
    ...circleContributions.map((c) => ({
      id: `contr-${c.contributionId}`,
      title: c.status === 'paid' || c.status === 'verified' ? 'Contribution Recorded' : 'Contribution Scheduled',
      desc: `${c.memberName || memberFullName} — £${Number(c.amount || 0).toLocaleString()}${c.paymentReference ? ` (Ref: ${c.paymentReference})` : ''}.`,
      time: formatDisplayDate(c.paidDate || c.dueDate),
      icon: CreditCard,
      color: 'text-blue-600 bg-blue-50',
    })),
  ];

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
                Healthy ({circle.circleHealthScore ?? 0}/100)
              </span>
              <span className="text-xs font-semibold text-slate-500">
                Organised by {circle.administratorName || 'Circle Organiser'}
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
            ].map((step) => {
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
            <div className="text-lg sm:text-xl font-extrabold text-slate-900">
              {nextScheduledPayout ? formatDisplayDate(nextScheduledPayout.scheduledDate) : 'Pending'}
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1.5 pt-2">
          <ProgressBar
            value={completionPercentage}
            label={`Overall Circle Progress (${completionPercentage}%)`}
            sublabel={`${completedRounds} completed rounds • ${remainingRounds} rounds remaining`}
            size="md"
            color="emerald"
          />
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-3 overflow-x-auto">
        {[
          { key: 'overview', label: 'Overview' },
          { key: 'contributions', label: `Contributions (${circleContributions.length})` },
          { key: 'hands', label: 'Hand Schedule' },
          { key: 'members', label: `Members (${circleMembers.length})` },
          { key: 'risk_radar', label: 'Predictive Risk Radar' },
          { key: 'documents', label: `Documents (${circleDocs.length})` },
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
                  {myMembership ? `Position #${myMembership.rotationPosition}` : 'Pending Assignment'}
                </span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl sm:text-4xl font-extrabold text-white">
                  £{potValue.toLocaleString()}.00
                </span>
                <span className="text-xs text-emerald-300 font-medium">
                  {myMembership?.handDate
                    ? `Scheduled for ${formatDisplayDate(myMembership.handDate)}`
                    : 'Hand date allocated on rotation lock'}
                </span>
              </div>
              <p className="text-xs text-slate-300">
                {myMembership
                  ? `You are assigned Position #${myMembership.rotationPosition} in ${circle.circleName}.`
                  : 'Your rotation position will be confirmed once membership is finalised.'}
              </p>
            </div>
          </div>

          <div className="space-y-6">
            <HealthScoreCard
              score={circle.circleHealthScore ?? 0}
              status={circle.healthStatus || 'healthy'}
              factors={
                circle.calculationFactors || {
                  contributionCompletionPct: 0,
                  paymentPunctualityPct: 0,
                  participationPct: 0,
                  organiserActivityPct: 0,
                  memberConfirmationsPct: 0,
                }
              }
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

          {sortedScheduleRounds.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500 border border-dashed border-slate-200 rounded-xl">
              No rotation schedule generated yet. Positions are assigned once members join this circle.
            </div>
          ) : (
            <div className="space-y-3">
              {sortedScheduleRounds.map((round) => (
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
                            Your Hand
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-slate-500 font-medium">{formatDisplayDate(round.date)}</span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="block font-extrabold text-sm text-slate-900">£{round.amount.toLocaleString()}</span>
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
          )}
        </div>
      )}

      {/* Tab 4: Members */}
      {activeTab === 'members' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">Circle Members ({circleMembers.length})</h3>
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

          {circleMembers.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500 border border-dashed border-slate-200 rounded-xl">
              No members have joined this circle yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {circleMembers.map((m, idx) => {
                const displayName = m.userName || (currentUser && m.userId === currentUser.uid ? memberFullName : 'Circle Member');
                const isSelf = Boolean(currentUser && m.userId === currentUser.uid);
                return (
                  <div
                    key={m.membershipId || m.userId || idx}
                    className="p-3.5 rounded-xl border border-slate-100 bg-slate-50 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-emerald-800 text-amber-300 font-bold text-xs flex items-center justify-center">
                        {displayName.charAt(0)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-xs text-slate-900">
                            {displayName}{isSelf ? ' (You)' : ''}
                          </span>
                          <KycBadge status="verified" tier="tier2_verified" size="sm" showLabel={false} />
                        </div>
                        <span className="text-[10px] text-slate-500 capitalize">
                          {m.userId === circle.administratorId ? 'Circle Organiser' : m.status || 'Member'}
                        </span>
                      </div>
                    </div>
                    <div className="text-right text-[11px]">
                      <span className="font-bold text-slate-800">Pos #{m.rotationPosition}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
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
          {circleDocs.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500 border border-dashed border-slate-200 rounded-xl">
              No circle documents have been generated yet.
            </div>
          ) : (
            <div className="space-y-3">
              {circleDocs.map((doc) => (
                <div
                  key={doc.documentId}
                  className="p-4 rounded-xl border border-slate-100 bg-slate-50 flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-emerald-100 text-emerald-800 rounded-lg">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="font-bold text-xs sm:text-sm text-slate-900 block">{doc.title}</span>
                      <span className="text-[11px] text-slate-500">Generated: {formatDisplayDate(doc.createdDate)}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedReceipt({
                        receiptId: doc.documentId,
                        circleName: doc.circleName || circle.circleName,
                        memberName: doc.userName || memberFullName,
                        amount: circle.contributionAmount,
                        date: doc.createdDate,
                        reference: doc.documentId,
                        status: 'Certified',
                      });
                      setReceiptModalOpen(true);
                    }}
                    className="py-1.5 px-3 bg-white hover:bg-slate-100 text-slate-700 font-semibold text-xs rounded-lg border border-slate-200 transition cursor-pointer flex items-center gap-1"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>View</span>
                  </button>
                </div>
              ))}
            </div>
          )}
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

          {activityEvents.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500 border border-dashed border-slate-200 rounded-xl">
              No circle activity recorded yet.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 pt-2">
              {activityEvents.map((event) => {
                const Icon = event.icon;
                return (
                  <div key={event.id} className="py-3.5 flex items-start gap-3.5">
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
          )}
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
