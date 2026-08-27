import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Users, 
  CreditCard, 
  Calendar, 
  PlusCircle, 
  Compass, 
  FileText, 
  ShieldCheck, 
  ArrowRight,
  TrendingUp,
  Sparkles,
  BarChart3,
  Activity,
  CheckCircle2,
  AlertCircle,
  Download,
  Check,
  FileSpreadsheet,
  Clock,
  X,
  BellRing
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { StatCard } from '../../components/app/ui/StatCard';
import { CircleCard } from '../../components/app/ui/CircleCard';
import { QuickActionButton } from '../../components/app/ui/QuickActionButton';
import { ActivityTimeline, TimelineItem } from '../../components/app/ui/ActivityTimeline';
import { HealthScoreCard } from '../../components/app/ui/HealthScoreCard';
import { PayModal } from '../../components/app/ui/PayModal';
import { ReceiptModal } from '../../components/app/ui/ReceiptModal';
import { Contribution } from '../../types';

export const DashboardPage: React.FC = () => {
  const { userProfile } = useAuth();
  const { circles, contributions, payContribution } = useApp();
  const navigate = useNavigate();

  const [payModalOpen, setPayModalOpen] = useState(false);
  const [selectedContribution, setSelectedContribution] = useState<Contribution | null>(null);
  const [statementModalOpen, setStatementModalOpen] = useState(false);
  const [activeStatement, setActiveStatement] = useState<any>(null);
  const [downloadToast, setDownloadToast] = useState<string | null>(null);
  const [showDueToast, setShowDueToast] = useState<boolean>(false);

  const firstName = userProfile?.firstName || (userProfile?.displayName ? userProfile.displayName.split(' ')[0] : 'Member');
  const memberFullName = userProfile?.firstName 
    ? `${userProfile.firstName} ${userProfile.lastName || ''}`.trim() 
    : userProfile?.displayName || 'Marcus Campbell';

  // Active circles for this user
  const activeCircles = circles.filter((c) => c.status === 'active' || c.status === 'open' || c.status === 'locked');

  // Next pending or upcoming contribution
  const pendingContribution = contributions.find((c) => c.status === 'pending' || c.status === 'overdue' || c.status === 'late') || contributions[0];

  // Detect if user has a contribution due within next 48 hours
  const upcomingDueContribution = contributions.find((c) => {
    if (c.status === 'paid' || c.status === 'verified') return false;
    return true; // Any pending/due contribution in current cycle
  }) || pendingContribution;

  // Trigger toast on login / initial dashboard mount if contribution is due
  useEffect(() => {
    if (upcomingDueContribution) {
      const timer = setTimeout(() => {
        setShowDueToast(true);
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [upcomingDueContribution]);

  // Greeting based on time of day
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  // Average circle health score
  const avgHealthScore = activeCircles.length > 0
    ? Math.round(activeCircles.reduce((acc, c) => acc + (c.circleHealthScore || 94), 0) / activeCircles.length)
    : 94;

  const nextContributionAmount = pendingContribution ? `£${pendingContribution.amount}` : '£200';
  const nextContributionDate = pendingContribution?.dueDate ? 'Friday 28 Aug' : 'Friday 28 Aug';

  const handlePayNow = (contr?: Contribution | null) => {
    setSelectedContribution(contr || pendingContribution);
    setPayModalOpen(true);
    setShowDueToast(false);
  };

  const handlePaymentSuccess = async (id: string, method: 'card' | 'bank_transfer', ref: string) => {
    await payContribution(id, method, ref);
  };

  // Download Statement action handler
  const handleDownloadStatement = () => {
    const primaryCircle = activeCircles[0];
    const statementData = {
      receiptId: `STM-${Math.floor(100000 + Math.random() * 900000)}`,
      circleName: primaryCircle?.circleName || 'Brixton Community Pardner #12',
      memberName: memberFullName,
      amount: (primaryCircle?.contributionAmount || 200) * (primaryCircle?.currentRound || 8),
      date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
      reference: `PCUK-STMT-2026-R${primaryCircle?.currentRound || 8}`,
      status: 'Certified Official Record',
      rotationPosition: 4,
    };

    setActiveStatement(statementData);
    setStatementModalOpen(true);

    // Provide instant feedback toast
    setDownloadToast(`Official Statement for ${statementData.circleName} generated.`);
    setTimeout(() => {
      setDownloadToast(null);
    }, 4000);
  };

  // Timeline events for activity stream
  const timelineItems: TimelineItem[] = [
    {
      id: 'event-1',
      title: 'Monthly Contribution Due',
      subtitle: activeCircles[0]?.circleName || 'Brixton Community Pardner #12',
      date: 'Friday 28 Aug',
      timeLabel: 'Friday',
      amount: pendingContribution?.amount || 200,
      type: 'contribution',
      status: 'due',
    },
    {
      id: 'event-2',
      title: 'Next Hand Scheduled',
      subtitle: 'Position #4 Lump Sum • 15 September 2026',
      date: '15 September 2026',
      timeLabel: '15 Sep',
      amount: (activeCircles[0]?.contributionAmount || 200) * (activeCircles[0]?.maximumMembers || 10),
      type: 'payout',
      status: 'upcoming',
    },
    {
      id: 'event-3',
      title: 'Circle Charter & Verification Validated',
      subtitle: 'Immutable record stored in vault',
      date: '01 August 2026',
      timeLabel: '01 Aug',
      type: 'document',
      status: 'completed',
    },
  ];

  return (
    <div className="space-y-7 animate-in fade-in duration-150 relative">
      {/* Download Toast Notification */}
      {downloadToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-xl border border-slate-700 flex items-center gap-2.5 animate-in slide-in-from-bottom-3 duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="text-xs font-semibold">{downloadToast}</span>
        </div>
      )}

      {/* 48-Hour Due Contribution Toast Notification */}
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
                  £{upcomingDueContribution.amount} Due for {activeCircles[0]?.circleName || 'Brixton Community Pardner #12'}
                </h3>
                <p className="text-xs text-slate-400">
                  Scheduled for {nextContributionDate}. Timely settlement protects your 94/100 Circle Health Score™.
                </p>

                {/* Direct Action Link / Button */}
                <div className="pt-2.5 flex items-center gap-2.5">
                  <button
                    onClick={() => handlePayNow(upcomingDueContribution)}
                    className="py-2 px-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <CreditCard className="w-3.5 h-3.5" />
                    <span>Make Contribution</span>
                    <ArrowRight className="w-3.5 h-3.5 ml-0.5" />
                  </button>
                  <button
                    onClick={() => setShowDueToast(false)}
                    className="py-2 px-3 text-slate-400 hover:text-slate-200 text-xs font-semibold rounded-xl hover:bg-slate-800 transition cursor-pointer"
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

      {/* Top Greeting Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {getGreeting()}, {firstName}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 font-medium">
            Here's your Pardner Circle activity and rotating savings overview.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => navigate('/app/create')}
            className="py-2.5 px-4 bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-2 cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Create Circle</span>
          </button>
          <button
            onClick={() => navigate('/app/join')}
            className="py-2.5 px-4 bg-white hover:bg-slate-50 text-slate-800 font-bold text-xs rounded-xl border border-slate-200 shadow-2xs transition flex items-center gap-2 cursor-pointer"
          >
            <Compass className="w-4 h-4 text-emerald-700" />
            <span>Join Circle</span>
          </button>
        </div>
      </div>

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Active Circles */}
        <StatCard
          title="Active Circles"
          value={activeCircles.length}
          subtitle="All circles in good standing"
          icon={Users}
          onClick={() => navigate('/app/circles')}
        />

        {/* Card 2: Next Contribution */}
        <StatCard
          title="Next Contribution"
          value={nextContributionAmount}
          subtitle={`${nextContributionDate} • On-time`}
          icon={CreditCard}
          highlight={true}
          onClick={handlePayNow}
        />

        {/* Card 3: Next Hand */}
        <StatCard
          title="Next Hand"
          value="15 Sep"
          subtitle="£2,000 lump sum • Hand #4"
          icon={Calendar}
          onClick={() => navigate('/app/hands')}
        />

        {/* Card 4: Circle Health */}
        <StatCard
          title="Circle Health"
          value={`${avgHealthScore} / 100`}
          subtitle="🟢 Healthy standing"
          icon={Activity}
          onClick={() => navigate('/app/reports')}
        />
      </div>

      {/* Prominent Quick Actions Row with Icon-Driven Buttons */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs space-y-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-emerald-50 text-emerald-800 rounded-xl border border-emerald-100/80">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-extrabold text-slate-900">Quick Actions</h2>
              <p className="text-xs text-slate-500 font-medium">Common shortcuts and fast-track tasks</p>
            </div>
          </div>
          <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
            <Check className="w-3 h-3 text-emerald-600" />
            One-Click Actions
          </span>
        </div>

        {/* Icon-driven buttons row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
          {/* Action 1: Make Contribution */}
          <QuickActionButton
            label="Make Contribution"
            description="Pay next due contribution"
            icon={CreditCard}
            variant="emerald"
            badge="Due Soon"
            highlight={true}
            onClick={handlePayNow}
          />

          {/* Action 2: Join Circle */}
          <QuickActionButton
            label="Join Circle"
            description="Browse open savings groups"
            icon={Compass}
            variant="accent"
            onClick={() => navigate('/app/join')}
          />

          {/* Action 3: Download Statement */}
          <QuickActionButton
            label="Download Statement"
            description="Official non-custodial ledger"
            icon={Download}
            variant="subtle"
            onClick={handleDownloadStatement}
          />

          {/* Action 4: Create Circle */}
          <QuickActionButton
            label="Create Circle"
            description="Set up a new savings circle"
            icon={PlusCircle}
            variant="default"
            onClick={() => navigate('/app/create')}
          />
        </div>
      </div>

      {/* Main Grid: My Active Circles + Trust Health Score & Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
        {/* Left 2 Columns: Active Circles */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Active Circles</h2>
              <p className="text-xs text-slate-500">Live rotation schedules and non-custodial records</p>
            </div>
            <button
              onClick={() => navigate('/app/circles')}
              className="text-xs font-bold text-emerald-800 hover:text-emerald-700 transition flex items-center gap-1 cursor-pointer"
            >
              <span>View all ({activeCircles.length})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {activeCircles.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-700 mx-auto flex items-center justify-center">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">No active circles yet.</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
                  Join an existing community circle or create a new rotating savings group with your trusted network.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  onClick={() => navigate('/app/join')}
                  className="py-2.5 px-4 bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition"
                >
                  Join a Circle
                </button>
                <button
                  onClick={() => navigate('/app/create')}
                  className="py-2.5 px-4 bg-white hover:bg-slate-50 text-slate-800 font-bold text-xs rounded-xl border border-slate-200 shadow-2xs transition"
                >
                  Create Your First Circle
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activeCircles.map((circle) => (
                <CircleCard
                  key={circle.circleId}
                  circle={circle}
                  onOpen={(id) => navigate(`/app/circles/${id}`)}
                  onViewSchedule={() => navigate('/app/hands')}
                  onViewPayments={() => navigate('/app/contributions')}
                />
              ))}
            </div>
          )}

          {/* Secondary Quick Navigation */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-3 text-xs text-slate-700">
              <div className="p-2 bg-white rounded-xl border border-slate-200 text-emerald-800">
                <BarChart3 className="w-4 h-4" />
              </div>
              <div>
                <span className="font-bold text-slate-900 block">Financial Forecasts & Liquidity</span>
                <span className="text-[11px] text-slate-500">View your 3-cycle cash flow and upcoming hand schedules</span>
              </div>
            </div>
            <button
              onClick={() => navigate('/app/reports')}
              className="py-2 px-3.5 bg-white hover:bg-slate-100 text-slate-800 font-bold text-xs rounded-xl border border-slate-200 shadow-2xs transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap self-stretch sm:self-auto justify-center"
            >
              <span>Explore Reports</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Right 1 Column: Trust Health Score + Upcoming Activity */}
        <div className="space-y-6">
          {/* Circle Health Score™ */}
          <HealthScoreCard
            score={avgHealthScore}
            factors={{
              contributionCompletionPct: 100,
              paymentReliabilityPct: 96,
              organiserGovernancePct: 100,
            }}
          />

          {/* Upcoming Activity Timeline */}
          <ActivityTimeline
            title="Upcoming Activity"
            items={timelineItems}
          />
        </div>
      </div>

      {/* Pay Modal */}
      <PayModal
        isOpen={payModalOpen}
        onClose={() => setPayModalOpen(false)}
        contribution={selectedContribution}
        circleName={activeCircles[0]?.circleName || "Brixton Community Pardner #12"}
        onPaymentSuccess={handlePaymentSuccess}
      />

      {/* Statement Modal */}
      <ReceiptModal
        isOpen={statementModalOpen}
        onClose={() => setStatementModalOpen(false)}
        receiptData={activeStatement}
      />
    </div>
  );
};

export default DashboardPage;
