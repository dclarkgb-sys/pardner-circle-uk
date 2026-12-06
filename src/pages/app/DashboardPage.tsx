import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Users, 
  CreditCard, 
  Calendar, 
  PlusCircle, 
  Compass, 
  ShieldCheck, 
  ArrowRight,
  Sparkles,
  BarChart3,
  Activity,
  CheckCircle2,
  AlertTriangle,
  Download,
  Check,
  Clock,
  X,
  Award,
  Layers
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { StatCard } from '../../components/app/ui/StatCard';
import { CircleCard } from '../../components/app/ui/CircleCard';
import { PayModal } from '../../components/app/ui/PayModal';
import { ReceiptModal } from '../../components/app/ui/ReceiptModal';
import { TrustBanner } from '../../components/app/ui/TrustBanner';
import { VerificationCentre } from '../../components/app/ui/VerificationCentre';
import { AuditTrailCard } from '../../components/app/ui/AuditTrailCard';
import { CircleHealthExpandedCard } from '../../components/app/ui/CircleHealthExpandedCard';
import { CircleFeed } from '../../components/app/ui/CircleFeed';
import { CompletionCertificateModal } from '../../components/app/ui/CompletionCertificateModal';
import { SecurityReconciliationModal } from '../../components/app/ui/SecurityReconciliationModal';
import { OrganiserDashboardSection } from '../../components/app/ui/OrganiserDashboardSection';
import { 
  NoCirclesEmptyState, 
  NoPayoutEmptyState, 
  NoContributionsEmptyState, 
  VerificationPendingEmptyState, 
  NoNotificationsEmptyState 
} from '../../components/app/ui/EmptyState';
import { TraditionalPardnerSection } from '../../components/traditional/TraditionalPardnerSection';
import { PardnerCircleSaveSection } from '../../components/save/PardnerCircleSaveSection';
import { PardnerCircleFlexSection } from '../../components/flex/PardnerCircleFlexSection';
import { fetchDashboardSummary, DashboardSummary, DEFAULT_DASHBOARD_SUMMARY } from '../../services/dashboardSummaryService';
import { Contribution } from '../../types';
import { Zap } from 'lucide-react';
import { ErrorBoundary } from '../../components/common/ErrorBoundary';
import { formatDisplayDate } from '../../utils/dateUtils';

export const DashboardPage: React.FC = () => {
  const { userProfile, currentUser } = useAuth();
  const { circles, contributions, memberships, payouts, savingsAccounts, payContribution } = useApp();
  const navigate = useNavigate();

  // Centralized single source of truth dashboard summary state
  const [summary, setSummary] = useState<DashboardSummary>(DEFAULT_DASHBOARD_SUMMARY);
  const [summaryLoading, setSummaryLoading] = useState<boolean>(true);
  const [summaryError, setSummaryError] = useState<string | null>(null);

  // Modals & Interactivity
  const [payModalOpen, setPayModalOpen] = useState(false);
  const [selectedContribution, setSelectedContribution] = useState<Contribution | null>(null);
  const [statementModalOpen, setStatementModalOpen] = useState(false);
  const [activeStatement, setActiveStatement] = useState<any>(null);
  const [certificateModalOpen, setCertificateModalOpen] = useState(false);
  const [securityModalOpen, setSecurityModalOpen] = useState(false);
  const [downloadToast, setDownloadToast] = useState<string | null>(null);
  const [showDueToast, setShowDueToast] = useState<boolean>(false);

  // Blueprint 2.0 Product Sections Switcher: Traditional Pardner, Save, Flex
  const [dashboardProductTab, setDashboardProductTab] = useState<'traditional' | 'save' | 'flex'>('traditional');

  // Sync tab with URL search parameter if present
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get('tab');
    if (tabParam === 'save' || tabParam === 'flex' || tabParam === 'traditional') {
      setDashboardProductTab(tabParam);
    }
  }, [window.location.search]);

  // Load single source of truth summary from API
  useEffect(() => {
    let isMounted = true;
    async function loadSummary() {
      try {
        setSummaryError(null);
        const data = await fetchDashboardSummary();
        if (isMounted) {
          setSummary(data);
          setSummaryLoading(false);
        }
      } catch {
        if (isMounted) {
          setSummary(DEFAULT_DASHBOARD_SUMMARY);
          setSummaryError('Unable to refresh live summary metrics right now.');
          setSummaryLoading(false);
        }
      }
    }
    loadSummary();
    return () => {
      isMounted = false;
    };
  }, []);

  const firstName = userProfile?.firstName || (userProfile?.displayName ? userProfile.displayName.split(' ')[0] : 'Member');
  const memberFullName = userProfile?.firstName 
    ? `${userProfile.firstName} ${userProfile.lastName || ''}`.trim() 
    : (userProfile?.displayName || userProfile?.email || 'Member');
  const currentUid = userProfile?.userId || currentUser?.uid || '';

  // Determine active circles: Match active circles
  const activeCircles = circles.filter((c) => c.status === 'active' || c.status === 'open' || c.status === 'locked');
  const mySavingsAccount = currentUid ? savingsAccounts.find((a) => a.userId === currentUid) : undefined;
  const primaryCircle = activeCircles[0];
  const primaryPotAmount = primaryCircle
    ? (Number(primaryCircle.contributionAmount) || 0) * (Number(primaryCircle.maximumMembers) || 0)
    : 0;

  // Next pending contribution
  const pendingContribution = contributions.find((c) => c.status === 'pending' || c.status === 'overdue' || c.status === 'late') || null;

  // Upcoming due contribution notification
  const upcomingDueContribution = contributions.find((c) => {
    if (c.status === 'paid' || c.status === 'verified') return false;
    return true;
  }) || pendingContribution;

  useEffect(() => {
    if (upcomingDueContribution) {
      const timer = setTimeout(() => {
        setShowDueToast(true);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [upcomingDueContribution]);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const handlePayNow = (contr?: Contribution | null) => {
    setSelectedContribution(contr || pendingContribution || null);
    setPayModalOpen(true);
    setShowDueToast(false);
  };

  const handlePaymentSuccess = async (id: string, method: 'card' | 'bank_transfer', ref: string) => {
    await payContribution(id, method, ref);
    setSummary((prev) => ({
      ...prev,
      totalContributed: prev.totalContributed + (selectedContribution?.amount || 0),
      onTimePayments: 100,
    }));
  };

  const primaryMembership = primaryCircle
    ? memberships.find((m) => m.circleId === primaryCircle.circleId && m.userId === currentUid)
    : undefined;

  const handleDownloadStatement = () => {
    const statementData = {
      receiptId: `STM-${Math.floor(100000 + Math.random() * 900000)}`,
      circleName: primaryCircle?.circleName || 'Pardner Circle UK Ledger',
      memberName: memberFullName,
      amount: summary.totalContributed,
      date: formatDisplayDate(new Date()),
      reference: `PCUK-STMT-${new Date().getFullYear()}`,
      status: 'Certified Official Record',
      rotationPosition: primaryMembership?.rotationPosition,
    };

    setActiveStatement(statementData);
    setStatementModalOpen(true);

    setDownloadToast(`Official Statement for ${statementData.circleName} generated.`);
    setTimeout(() => {
      setDownloadToast(null);
    }, 4000);
  };

  const nextPayoutDateFormatted = summary?.nextPayout
    ? formatDisplayDate(summary.nextPayout.date)
    : summaryLoading
    ? 'Loading...'
    : 'No payout scheduled';

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-150 relative overflow-x-hidden">
      {/* Toast: Statement Download Feedback */}
      {downloadToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-xl border border-slate-700 flex items-center gap-2.5 animate-in slide-in-from-bottom-3 duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="text-xs font-semibold">{downloadToast}</span>
        </div>
      )}

      {/* Toast: 48-Hour Due Contribution Toast */}
      {showDueToast && upcomingDueContribution && (
        <div 
          id="due-contribution-toast"
          className="fixed top-20 right-4 sm:right-6 z-50 max-w-md w-[calc(100vw-2rem)] sm:w-auto bg-slate-950 text-white p-4 sm:p-5 rounded-3xl shadow-2xl border border-amber-500/30 backdrop-blur-md animate-in slide-in-from-top-4 duration-300 ring-4 ring-amber-500/10"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="p-2.5 bg-amber-500/20 text-amber-400 rounded-2xl border border-amber-500/30 shrink-0 mt-0.5 animate-pulse">
                <Clock className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-amber-400 text-slate-950">
                    Due within 48h
                  </span>
                  <span className="text-xs font-bold text-slate-200">
                    Contribution Reminder
                  </span>
                </div>
                <h3 className="text-sm font-extrabold text-white">
                  £{upcomingDueContribution.amount} Due for {primaryCircle?.circleName || 'Your Active Circle'}
                </h3>
                <p className="text-xs text-slate-400">
                  Due: {formatDisplayDate(upcomingDueContribution.dueDate)}. Timely settlement protects your Circle Health Score™.
                </p>

                <div className="pt-2.5 flex items-center gap-2.5">
                  <button
                    onClick={() => handlePayNow(upcomingDueContribution)}
                    className="min-h-[44px] py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <CreditCard className="w-3.5 h-3.5" />
                    <span>Make Contribution</span>
                    <ArrowRight className="w-3.5 h-3.5 ml-0.5" />
                  </button>
                  <button
                    onClick={() => setShowDueToast(false)}
                    className="min-h-[44px] py-2.5 px-3 text-slate-400 hover:text-slate-200 text-xs font-semibold rounded-xl hover:bg-slate-800 transition cursor-pointer"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowDueToast(false)}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer shrink-0"
              aria-label="Close notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Phase 2: Top Trust Banner (FCA, UK GDPR, Identity Verified, Bank Verified) */}
      <TrustBanner />

      {summaryError && (
        <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
          <span>{summaryError}</span>
        </div>
      )}

      {/* Single Greeting Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {getGreeting()}, {firstName}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 font-medium">
            Here's your Pardner Circle activity and rotating savings overview.
            {summary?.nextPayout && (
              <span className="ml-2 text-emerald-800 font-semibold">
                • Next Scheduled Payout: {nextPayoutDateFormatted}
              </span>
            )}
          </p>
        </div>

        {/* Primary CTA and Secondary Controls: Clear Visual Hierarchy */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Primary CTA: Make Contribution (Visually Dominates) */}
          <button
            onClick={() => handlePayNow()}
            className="min-h-[44px] py-2.5 px-5 bg-emerald-800 hover:bg-emerald-700 text-white font-extrabold text-xs sm:text-sm rounded-xl shadow-md transition flex items-center gap-2 cursor-pointer ring-2 ring-emerald-800/20 active:scale-98"
          >
            <CreditCard className="w-4 h-4" />
            <span>Make Contribution</span>
          </button>

          {/* Secondary Action: Digital Certificate */}
          <button
            onClick={() => setCertificateModalOpen(true)}
            className="min-h-[44px] py-2.5 px-3.5 bg-amber-50 hover:bg-amber-100 text-amber-900 font-bold text-xs rounded-xl border border-amber-200 transition flex items-center gap-1.5 cursor-pointer"
            title="View Official Completion Certificate"
          >
            <Award className="w-4 h-4 text-amber-700" />
            <span className="hidden sm:inline">Pardner Certificate</span>
            <span className="sm:hidden">Certificate</span>
          </button>

          {/* Secondary Action: Security & Audit Center */}
          <button
            onClick={() => setSecurityModalOpen(true)}
            className="min-h-[44px] py-2.5 px-3.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-900 font-bold text-xs rounded-xl border border-indigo-200 transition flex items-center gap-1.5 cursor-pointer"
            title="Inspect Platform Security, RBAC, and Reconciliation Audit"
          >
            <ShieldCheck className="w-4 h-4 text-indigo-700" />
            <span className="hidden sm:inline">Security & Audit</span>
            <span className="sm:hidden">Audit</span>
          </button>
        </div>
      </div>

      {/* Blueprint 2.0 Platform Product Selector (Section 6: Three Separated Dashboard Sections) */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-2 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          
          {/* Section A: Traditional Pardner */}
          <button
            onClick={() => setDashboardProductTab('traditional')}
            className={`p-3.5 rounded-2xl text-left transition-all flex items-start gap-3 cursor-pointer ${
              dashboardProductTab === 'traditional'
                ? 'bg-emerald-800 text-white shadow-md'
                : 'hover:bg-slate-50 text-slate-700'
            }`}
          >
            <div className={`p-2.5 rounded-xl shrink-0 ${
              dashboardProductTab === 'traditional' ? 'bg-white/10 text-amber-300' : 'bg-emerald-50 text-emerald-800'
            }`}>
              <Users className="w-5 h-5" />
            </div>
            <div className="space-y-0.5 min-w-0">
              <div className="flex items-center gap-1.5">
                <span className={`text-[10px] font-extrabold uppercase px-1.5 py-0.2 rounded ${
                  dashboardProductTab === 'traditional' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                }`}>Section A</span>
                <span className="text-xs font-extrabold truncate">Traditional Pardner</span>
              </div>
              <p className={`text-[11px] truncate ${dashboardProductTab === 'traditional' ? 'text-emerald-100' : 'text-slate-500'}`}>
                {primaryPotAmount > 0 ? `Rotating circles • Pot £${primaryPotAmount.toLocaleString()}` : `${activeCircles.length} Active Circles`}
              </p>
            </div>
          </button>

          {/* Section B: Personal Savings (PardnerCircle Save) */}
          <button
            onClick={() => setDashboardProductTab('save')}
            className={`p-3.5 rounded-2xl text-left transition-all flex items-start gap-3 cursor-pointer ${
              dashboardProductTab === 'save'
                ? 'bg-emerald-800 text-white shadow-md'
                : 'hover:bg-slate-50 text-slate-700'
            }`}
          >
            <div className={`p-2.5 rounded-xl shrink-0 ${
              dashboardProductTab === 'save' ? 'bg-white/10 text-emerald-300' : 'bg-emerald-50 text-emerald-800'
            }`}>
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="space-y-0.5 min-w-0">
              <div className="flex items-center gap-1.5">
                <span className={`text-[10px] font-extrabold uppercase px-1.5 py-0.2 rounded ${
                  dashboardProductTab === 'save' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                }`}>Section B</span>
                <span className="text-xs font-extrabold truncate">PardnerCircle Save</span>
              </div>
              <p className={`text-[11px] truncate ${dashboardProductTab === 'save' ? 'text-emerald-100' : 'text-slate-500'}`}>
                6-Month Goal • £{(mySavingsAccount?.totalContributed ?? 0).toLocaleString()} Saved
              </p>
            </div>
          </button>

          {/* Section C: PardnerCircle Flex */}
          <button
            onClick={() => setDashboardProductTab('flex')}
            className={`p-3.5 rounded-2xl text-left transition-all flex items-start gap-3 cursor-pointer ${
              dashboardProductTab === 'flex'
                ? 'bg-amber-600 text-white shadow-md'
                : 'hover:bg-slate-50 text-slate-700'
            }`}
          >
            <div className={`p-2.5 rounded-xl shrink-0 ${
              dashboardProductTab === 'flex' ? 'bg-white/10 text-white' : 'bg-amber-50 text-amber-700'
            }`}>
              <Zap className="w-5 h-5" />
            </div>
            <div className="space-y-0.5 min-w-0">
              <div className="flex items-center gap-1.5">
                <span className={`text-[10px] font-extrabold uppercase px-1.5 py-0.2 rounded ${
                  dashboardProductTab === 'flex' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                }`}>Section C</span>
                <span className="text-xs font-extrabold truncate">PardnerCircle Flex</span>
              </div>
              <p className={`text-[11px] truncate ${dashboardProductTab === 'flex' ? 'text-amber-100' : 'text-slate-500'}`}>
                Early Access • £{(mySavingsAccount?.availableBalance ?? 0).toLocaleString()} Available
              </p>
            </div>
          </button>

        </div>
      </div>

      {/* RENDER ACTIVE PRODUCT SECTION */}
      {dashboardProductTab === 'traditional' && (
        <ErrorBoundary fallbackTitle="Unable to display Traditional Pardner section">
          <TraditionalPardnerSection
            circles={activeCircles}
            contributions={contributions}
            memberships={memberships}
            payouts={payouts}
            summary={summary}
            onPayNow={handlePayNow}
            onDownloadStatement={handleDownloadStatement}
            onViewSchedule={() => navigate('/app/hands')}
          />
        </ErrorBoundary>
      )}

      {dashboardProductTab === 'save' && (
        <ErrorBoundary fallbackTitle="Unable to display PardnerCircle Save section">
          <PardnerCircleSaveSection
            onOpenFlex={() => setDashboardProductTab('flex')}
            onMakeContribution={() => handlePayNow()}
          />
        </ErrorBoundary>
      )}

      {dashboardProductTab === 'flex' && (
        <ErrorBoundary fallbackTitle="Unable to display PardnerCircle Flex section">
          <PardnerCircleFlexSection />
        </ErrorBoundary>
      )}

      {/* Pay Modal */}
      <PayModal
        isOpen={payModalOpen}
        onClose={() => setPayModalOpen(false)}
        contribution={selectedContribution}
        circleName={activeCircles[0]?.circleName || 'Community Savings Circle'}
        onPaymentSuccess={handlePaymentSuccess}
      />

      {/* Statement Modal */}
      <ReceiptModal
        isOpen={statementModalOpen}
        onClose={() => setStatementModalOpen(false)}
        receiptData={activeStatement}
      />

      {/* Digital Completion Certificate Modal */}
      <CompletionCertificateModal
        isOpen={certificateModalOpen}
        onClose={() => setCertificateModalOpen(false)}
        memberName={memberFullName}
        circleName={activeCircles[0]?.circleName || 'No Active Circle'}
        contributionsPct={
          contributions.length > 0
            ? Math.round(
                (contributions.filter((c) => c.status === 'paid' || c.status === 'verified').length /
                  contributions.length) *
                  100
              )
            : 0
        }
        paymentsStatus={
          contributions.length === 0
            ? 'No Payments Yet'
            : contributions.some((c) => c.status === 'overdue' || c.status === 'late')
            ? 'Attention Required'
            : 'On Time'
        }
        trustScore={activeCircles[0]?.circleHealthScore ?? 0}
      />

      {/* Platform Security, RBAC & Payment Reconciliation Modal */}
      <SecurityReconciliationModal
        isOpen={securityModalOpen}
        onClose={() => setSecurityModalOpen(false)}
      />
    </div>
  );
};

export default DashboardPage;
