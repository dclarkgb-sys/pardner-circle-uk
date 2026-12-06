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
  const { circles, contributions, payouts, payContribution } = useApp();
  const navigate = useNavigate();

  const [payModalOpen, setPayModalOpen] = useState(false);
  const [selectedContribution, setSelectedContribution] = useState<Contribution | null>(null);

  const firstName = userProfile?.firstName || (userProfile?.displayName ? userProfile.displayName.split(' ')[0] : 'Member');

  // Active circles for this member
  const activeCircles = circles.filter((c) => c.status === 'active' || c.status === 'locked' || c.status === 'open');

  // Next pending contribution
  const pendingContribution = contributions.find((c) => c.status === 'pending' || c.status === 'overdue');
  const paidContributions = contributions.filter((c) => c.status === 'paid' || c.status === 'verified');
  const totalContributed = paidContributions.reduce((sum, c) => sum + Number(c.amount || 0), 0);
  const nextScheduledPayout = payouts.find((p) => p.status === 'scheduled');

  const handlePayNow = () => {
    if (!pendingContribution) {
      navigate('/app/contributions');
      return;
    }
    setSelectedContribution(pendingContribution);
    setPayModalOpen(true);
  };

  const handlePaymentSuccess = async (id: string, method: 'card' | 'bank_transfer', ref: string) => {
    await payContribution(id, method, ref);
  };

  // Recent timeline events derived from real records
  const timelineItems: TimelineItem[] = contributions.slice(0, 5).map((c) => {
    const relatedCircle = circles.find((cir) => cir.circleId === c.circleId);
    const isPaid = c.status === 'paid' || c.status === 'verified';
    return {
      id: c.contributionId,
      title: isPaid ? 'Contribution Paid' : 'Contribution Due',
      subtitle: relatedCircle?.circleName || 'Savings Circle',
      date: c.paidDate || c.dueDate || 'Date unavailable',
      timeLabel: c.dueDate || '—',
      amount: c.amount,
      type: 'contribution',
      status: isPaid ? 'completed' : 'due',
    };
  });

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
            value={`${activeCircles.length} ${activeCircles.length === 1 ? 'Circle' : 'Circles'}`}
            subtitle={activeCircles.length > 0 ? 'All circles in good standing' : 'No active circles yet'}
            icon={Users}
            highlight={true}
            onClick={() => navigate('/app/circles')}
          />
          <StatCard
            title="Total Contributed"
            value={`£${totalContributed.toLocaleString()}`}
            subtitle={paidContributions.length > 0 ? `${paidContributions.length} verified payments` : 'No contributions yet'}
            icon={CreditCard}
            onClick={() => navigate('/app/contributions')}
          />
          <StatCard
            title="Next Contribution"
            value={pendingContribution ? `£${pendingContribution.amount} Due` : '£0 Due'}
            subtitle={pendingContribution ? `Due ${pendingContribution.dueDate || 'Soon'}` : 'No payments due'}
            icon={Clock}
            onClick={handlePayNow}
          />
          <StatCard
            title="Next Hand Payout"
            value={nextScheduledPayout ? `£${nextScheduledPayout.amount.toLocaleString()}` : '£0'}
            subtitle={nextScheduledPayout?.scheduledDate ? `Scheduled • ${nextScheduledPayout.scheduledDate}` : 'No scheduled payout'}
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
            badge={pendingContribution ? `£${pendingContribution.amount} Due` : undefined}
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

          {activeCircles.length === 0 ? (
            <div className="p-8 bg-white rounded-2xl border border-slate-200 text-center space-y-2">
              <p className="text-sm font-bold text-slate-900">No active circles yet</p>
              <p className="text-xs text-slate-500">Create your own savings circle or enter an invite code to join one.</p>
            </div>
          ) : (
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
          )}
        </div>

        {/* Bottom Section: Health Score & Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Health Score Card */}
          <div className="lg:col-span-1">
            <HealthScoreCard
              score={userProfile?.healthScore ?? 0}
              factors={{
                contributionCompletionPct: contributions.length > 0 ? Math.round((paidContributions.length / contributions.length) * 100) : 0,
                paymentReliabilityPct: userProfile?.reliabilityScore ?? 0,
                organiserGovernancePct: activeCircles.length > 0 ? 100 : 0,
              }}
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
