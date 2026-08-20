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
  Award,
  CheckCircle2,
  Clock
} from 'lucide-react';
import { AppLayout } from '../layout/AppLayout';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { StatCard } from '../app/ui/StatCard';
import { CircleCard } from '../app/ui/CircleCard';
import { QuickActionButton } from '../app/ui/QuickActionButton';
import { ActivityTimeline, TimelineItem } from '../app/ui/ActivityTimeline';
import { HealthScoreCard } from '../app/ui/HealthScoreCard';
import { PayModal } from '../app/ui/PayModal';
import { Contribution } from '../../types';

export const DashboardPage: React.FC = () => {
  const { userProfile } = useAuth();
  const { circles, contributions, payContribution } = useApp();
  const navigate = useNavigate();

  const [payModalOpen, setPayModalOpen] = useState(false);
  const [selectedContribution, setSelectedContribution] = useState<Contribution | null>(null);

  const firstName = userProfile?.firstName || (userProfile?.displayName ? userProfile.displayName.split(' ')[0] : 'Marcus');

  // Active circles for this member
  const activeCircles = circles.filter((c) => c.status === 'active' || c.status === 'locked' || c.status === 'open');

  // Next pending contribution
  const pendingContribution = contributions.find((c) => c.status === 'pending' || c.status === 'overdue') || contributions[0];

  const handlePayNow = () => {
    setSelectedContribution(pendingContribution);
    setPayModalOpen(true);
  };

  const handlePaymentSuccess = async (id: string, method: 'card' | 'bank_transfer', ref: string) => {
    await payContribution(id, method, ref);
  };

  // Recent timeline events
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
    <AppLayout>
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
              <span>Explore Circles</span>
            </button>
          </div>
        </div>

        {/* 4 Core StatCards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          <StatCard
            title="Active Circles"
            value={`${activeCircles.length} Circles`}
            subtitle="All circles in good standing"
            icon={Users}
            highlight={true}
            onClick={() => navigate('/app/circles')}
          />
          <StatCard
            title="Total Contributed"
            value="£4,250"
            subtitle="+£250 this month"
            icon={CreditCard}
            trend={{ value: '100% on time', positive: true }}
            onClick={() => navigate('/app/contributions')}
          />
          <StatCard
            title="Next Contribution"
            value="£50 Due"
            subtitle="Due Friday • Brixton Pardner"
            icon={Clock}
            onClick={handlePayNow}
          />
          <StatCard
            title="Next Hand Payout"
            value="£2,000"
            subtitle="Position #4 • 15 August"
            icon={Calendar}
            onClick={() => navigate('/app/hands')}
          />
        </div>

        {/* Quick Action Buttons */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <QuickActionButton
            title="Pay Contribution"
            description="Clear upcoming round"
            icon={CreditCard}
            badge="£50 Due"
            color="emerald"
            onClick={handlePayNow}
          />
          <QuickActionButton
            title="View Hand Schedule"
            description="Check round payout queue"
            icon={Calendar}
            color="amber"
            onClick={() => navigate('/app/hands')}
          />
          <QuickActionButton
            title="Join New Circle"
            description="Explore community groups"
            icon={Compass}
            color="blue"
            onClick={() => navigate('/app/join')}
          />
          <QuickActionButton
            title="Documents Vault"
            description="Signed trust agreements"
            icon={FileText}
            color="slate"
            onClick={() => navigate('/app/documents')}
          />
        </div>

        {/* Interactive Active Circles Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 tracking-tight">
                My Active Circles
              </h2>
              <p className="text-xs text-slate-500">
                Track rotation progress, schedules, and health metrics
              </p>
            </div>
            <button
              onClick={() => navigate('/app/circles')}
              className="text-xs font-bold text-emerald-800 hover:text-emerald-700 flex items-center gap-1 cursor-pointer"
            >
              <span>View all circles ({circles.length})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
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
        </div>

        {/* Bottom Section: Health Score & Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Health Score Card */}
          <div className="lg:col-span-1">
            <HealthScoreCard
              score={userProfile?.healthScore || 98}
              onTimeRate="100%"
              circlesCompleted={3}
              trustTier="Verified Champion"
            />
          </div>

          {/* Activity Timeline */}
          <div className="lg:col-span-2">
            <ActivityTimeline
              items={timelineItems}
              onActionClick={(item) => {
                if (item.type === 'contribution') handlePayNow();
                else if (item.type === 'payout') navigate('/app/hands');
                else navigate('/app/documents');
              }}
            />
          </div>
        </div>

        {/* Pay Modal */}
        {selectedContribution && (
          <PayModal
            isOpen={payModalOpen}
            onClose={() => setPayModalOpen(false)}
            contribution={selectedContribution}
            onSuccess={handlePaymentSuccess}
          />
        )}
      </div>
    </AppLayout>
  );
};

export default DashboardPage;
