import React, { useState } from 'react';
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
  BarChart3
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { StatCard } from '../../components/app/ui/StatCard';
import { CircleCard } from '../../components/app/ui/CircleCard';
import { QuickActionButton } from '../../components/app/ui/QuickActionButton';
import { ActivityTimeline, TimelineItem } from '../../components/app/ui/ActivityTimeline';
import { HealthScoreCard } from '../../components/app/ui/HealthScoreCard';
import { PayModal } from '../../components/app/ui/PayModal';
import { Contribution } from '../../types';

export const DashboardPage: React.FC = () => {
  const { userProfile } = useAuth();
  const { circles, contributions, payContribution } = useApp();
  const navigate = useNavigate();

  const [payModalOpen, setPayModalOpen] = useState(false);
  const [selectedContribution, setSelectedContribution] = useState<Contribution | null>(null);

  const firstName = userProfile?.firstName || 'Marcus';

  // Active circles for this member
  const activeCircles = circles.filter((c) => c.status === 'active' || c.status === 'locked');

  // Next pending contribution
  const pendingContribution = contributions.find((c) => c.status === 'pending' || c.status === 'overdue') || contributions[0];

  const handlePayNow = () => {
    setSelectedContribution(pendingContribution);
    setPayModalOpen(true);
  };

  const handlePaymentSuccess = async (id: string, method: 'card' | 'bank_transfer', ref: string) => {
    await payContribution(id, method, ref);
  };

  // Timeline events
  const timelineItems: TimelineItem[] = [
    {
      id: 'event-1',
      title: 'Monthly Contribution Due',
      subtitle: 'Brixton Community Pardner #12',
      date: 'This Friday',
      timeLabel: 'Friday',
      amount: 50,
      type: 'contribution',
      status: 'due',
    },
    {
      id: 'event-2',
      title: 'Hand Payout Scheduled',
      subtitle: 'Position #4 Payout • Business Builders #15',
      date: '15 August 2026',
      timeLabel: '15 Aug',
      amount: 2000,
      type: 'payout',
      status: 'upcoming',
    },
    {
      id: 'event-3',
      title: 'Circle Agreement Verified',
      subtitle: 'Digital certificate generated',
      date: '01 August 2026',
      timeLabel: '01 Aug',
      type: 'document',
      status: 'completed',
    },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Top Greeting Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Good afternoon, {firstName} 👋
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 font-medium">
            Here's what's happening with your community savings circles.
          </p>
        </div>

        <div className="flex items-center gap-3">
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
            <span>Explore</span>
          </button>
        </div>
      </div>

      {/* 4 Key Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Active Circles"
          value={activeCircles.length}
          subtitle="All circles in good standing"
          icon={Users}
          onClick={() => navigate('/app/circles')}
        />
        <StatCard
          title="Total Contributed"
          value="£1,250"
          subtitle="Across 3 circles this year"
          icon={CreditCard}
          trend={{ value: '100% on-time', positive: true }}
          onClick={() => navigate('/app/contributions')}
        />
        <StatCard
          title="Next Contribution"
          value="£50"
          subtitle="Friday • Brixton Circle #12"
          icon={TrendingUp}
          highlight={true}
          onClick={handlePayNow}
        />
        <StatCard
          title="Next Hand"
          value="£2,000"
          subtitle="15 August • Hand Position #4"
          icon={Calendar}
          onClick={() => navigate('/app/hands')}
        />
      </div>

      {/* Main Grid: My Active Circles + Quick Actions / Upcoming */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Columns: My Active Circles */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">My Active Circles</h2>
              <p className="text-xs text-slate-500">Live progress and rotation schedules</p>
            </div>
            <button
              onClick={() => navigate('/app/circles')}
              className="text-xs font-bold text-emerald-800 hover:text-emerald-700 transition flex items-center gap-1"
            >
              <span>View all ({activeCircles.length})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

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

          {/* Quick Actions Grid */}
          <div className="pt-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Quick Actions & Intelligence</h3>
              <button
                onClick={() => navigate('/app/reports')}
                className="text-xs font-bold text-emerald-800 hover:text-emerald-700 transition flex items-center gap-1"
              >
                <span>Cash Flow Projections</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <QuickActionButton
                label="Join Circle"
                description="Browse open groups"
                icon={Compass}
                variant="accent"
                onClick={() => navigate('/app/join')}
              />
              <QuickActionButton
                label="Create Circle"
                description="Launch new savings group"
                icon={PlusCircle}
                variant="primary"
                onClick={() => navigate('/app/create')}
              />
              <QuickActionButton
                label="Make Payment"
                description="Pay next contribution"
                icon={CreditCard}
                variant="secondary"
                onClick={handlePayNow}
              />
              <QuickActionButton
                label="Cash Flow Reports"
                description="3-cycle liquidity model"
                icon={BarChart3}
                variant="default"
                onClick={() => navigate('/app/reports')}
              />
            </div>
          </div>
        </div>

        {/* Right 1 Column: Trust Health Score + Upcoming Activity */}
        <div className="space-y-6">
          {/* Health Score Card */}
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
        circleName="Brixton Community Pardner #12"
        onPaymentSuccess={handlePaymentSuccess}
      />
    </div>
  );
};
