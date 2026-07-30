import React, { useState } from 'react';
import { 
  Users, 
  Calendar, 
  PoundSterling, 
  Clock, 
  ArrowRight, 
  CheckCircle2, 
  ShieldCheck, 
  Receipt, 
  Bell, 
  PlusCircle, 
  FileText, 
  User, 
  Settings as SettingsIcon,
  Sparkles,
  HelpCircle,
  Eye,
  Award,
  CreditCard
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Circle, Contribution, Membership, Payout, AppNotification, DocumentVaultItem } from '../../types';
import { DisclaimerBanner } from '../common/DisclaimerBanner';
import { ReceiptModal } from '../common/ReceiptModal';
import { JoinCircleModal } from './JoinCircleModal';
import { AutoRolloverModal } from '../circles/AutoRolloverModal';
import { CommunityBadges } from '../trust/CommunityBadges';
import { DocumentVault } from '../trust/DocumentVault';
import { StripePaymentModal } from '../trust/StripePaymentModal';

interface Props {
  circles: Circle[];
  memberships: Membership[];
  contributions: Contribution[];
  payouts: Payout[];
  notifications: AppNotification[];
  vaultDocuments?: DocumentVaultItem[];
  onOpenCircleDetails: (circle: Circle) => void;
  onJoinRequest: (circleId: string) => void;
  onRecordPayment: (contributionId: string, reference: string) => void;
}

export const MemberDashboard: React.FC<Props> = ({
  circles,
  memberships,
  contributions,
  payouts,
  notifications,
  vaultDocuments,
  onOpenCircleDetails,
  onJoinRequest,
  onRecordPayment,
}) => {
  const { userProfile } = useAuth();
  const [selectedReceipt, setSelectedReceipt] = useState<Contribution | null>(null);
  const [joinModalOpen, setJoinModalOpen] = useState(false);
  const [autoRolloverCircle, setAutoRolloverCircle] = useState<Circle | null>(null);
  const [stripeModalContribution, setStripeModalContribution] = useState<Contribution | null>(null);
  const [paymentRefInput, setPaymentRefInput] = useState('');
  const [paymentSubmitted, setPaymentSubmitted] = useState<string | null>(null);

  // User's memberships
  const myMemberships = memberships.filter(
    m => m.userId === userProfile?.userId || m.userEmail === userProfile?.email
  );
  const myCircleIds = myMemberships.map(m => m.circleId);
  const myCircles = circles.filter(c => myCircleIds.includes(c.circleId));
  const primaryCircle = myCircles[0] || circles[0];

  // User's contributions
  const myContributions = contributions.filter(
    c => c.memberId === userProfile?.userId || c.memberName === `${userProfile?.firstName} ${userProfile?.lastName}`
  );

  // Next upcoming contribution due
  const upcomingContribution = myContributions.find(c => c.status === 'pending' || c.status === 'overdue') || myContributions[0];

  // Next hand payout
  const myPayout = payouts.find(
    p => p.memberId === userProfile?.userId || p.memberName === `${userProfile?.firstName} ${userProfile?.lastName}`
  );

  const handleMarkPaid = (contributionId: string) => {
    onRecordPayment(contributionId, paymentRefInput || 'BANK-REF-DIRECT');
    setPaymentSubmitted(contributionId);
    setPaymentRefInput('');
    setTimeout(() => setPaymentSubmitted(null), 3000);
  };

  return (
    <div className="space-y-8 pb-12">
      
      {/* Welcome Card */}
      <div className="bg-gradient-to-r from-emerald-900 via-emerald-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-800/80 rounded-full text-amber-400 font-semibold text-xs border border-emerald-700">
              <Sparkles className="w-3.5 h-3.5" /> Member Account Verified
            </div>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white">
              Welcome back, {userProfile?.firstName || 'Member'}!
            </h1>
            <p className="text-emerald-200 text-xs sm:text-sm leading-relaxed">
              Track your rotating savings, upcoming contribution due dates, and hand payout schedules across your community circles.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setJoinModalOpen(true)}
              className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg transition flex items-center gap-2"
            >
              <PlusCircle className="w-4 h-4" /> Join New Circle
            </button>
          </div>
        </div>
      </div>

      <DisclaimerBanner compact />

      {/* Main Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Metric 1 */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Active Circles
          </span>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-serif font-bold text-slate-900">{myCircles.length}</span>
            <div className="p-2.5 bg-emerald-100 text-emerald-800 rounded-xl">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <span className="text-[11px] text-emerald-700 font-medium block">
            {myCircles.map(c => c.circleName).join(', ') || 'Connected to 1 Circle'}
          </span>
        </div>

        {/* Metric 2 */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Next Contribution Due
          </span>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-serif font-bold text-amber-600">
              £{upcomingContribution?.amount || 200}
            </span>
            <div className="p-2.5 bg-amber-100 text-amber-800 rounded-xl">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <span className="text-[11px] text-slate-600 font-medium block">
            Due Date: <strong>{upcomingContribution?.dueDate || '1st August 2026'}</strong>
          </span>
        </div>

        {/* Metric 3 */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Upcoming Hand Payout
          </span>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-serif font-bold text-emerald-800">
              £{myPayout?.amount || 1600}
            </span>
            <div className="p-2.5 bg-emerald-100 text-emerald-800 rounded-xl">
              <PoundSterling className="w-5 h-5" />
            </div>
          </div>
          <span className="text-[11px] text-emerald-700 font-medium block">
            Scheduled: <strong>{myPayout?.scheduledDate || '1st August 2026'}</strong>
          </span>
        </div>

        {/* Metric 4 */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Total Contributions Paid
          </span>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-serif font-bold text-slate-900">
              £{myContributions.filter(c => c.status === 'paid').reduce((acc, c) => acc + c.amount, 0)}
            </span>
            <div className="p-2.5 bg-slate-100 text-slate-800 rounded-xl">
              <Receipt className="w-5 h-5" />
            </div>
          </div>
          <span className="text-[11px] text-slate-500 font-medium block">
            {myContributions.filter(c => c.status === 'paid').length} Verified Payments
          </span>
        </div>

      </div>

      {/* Current Circle Progress & Action Box */}
      {primaryCircle && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full uppercase tracking-wider">
                  Current Circle Summary
                </span>
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                  primaryCircle.status === 'open' ? 'bg-emerald-100 text-emerald-800' :
                  primaryCircle.status === 'ready' ? 'bg-blue-100 text-blue-800' :
                  primaryCircle.status === 'locked' ? 'bg-amber-100 text-amber-900' :
                  primaryCircle.status === 'active' ? 'bg-emerald-800 text-amber-300' :
                  'bg-slate-200 text-slate-700'
                }`}>
                  Stage: {primaryCircle.status}
                </span>
              </div>
              <h2 className="text-xl font-serif font-bold text-slate-900 mt-1">
                {primaryCircle.circleName}
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {primaryCircle.status === 'completed' && (
                <button
                  onClick={() => setAutoRolloverCircle(primaryCircle)}
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl shadow-sm transition flex items-center gap-2"
                >
                  <Award className="w-4 h-4" /> Rollover / Next Action
                </button>
              )}
              <button
                onClick={() => onOpenCircleDetails(primaryCircle)}
                className="px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs rounded-xl shadow-sm transition flex items-center gap-2 self-start md:self-auto"
              >
                <Eye className="w-4 h-4 text-amber-400" /> View Rotation Schedule & Chat
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Left Col: Contribution Progress */}
            <div className="md:col-span-2 space-y-4">
              <h3 className="font-serif font-semibold text-slate-900 text-sm">
                Contribution Progress & Due Dates
              </h3>

              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-3">
                <div className="flex justify-between text-xs font-medium text-slate-700">
                  <span>Cycle Progress</span>
                  <span>3 / 10 Periods Completed</span>
                </div>
                <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                  <div className="bg-emerald-700 h-full rounded-full w-[30%]" />
                </div>
                <div className="flex justify-between text-[11px] text-slate-500">
                  <span>Start: {primaryCircle.startDate}</span>
                  <span>End: {primaryCircle.endDate || 'October 2026'}</span>
                </div>
              </div>

              {/* Action: Mark payment */}
              {upcomingContribution && (
                <div className="p-4 bg-amber-50/80 rounded-2xl border border-amber-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-amber-950 text-xs uppercase">Action Required</h4>
                      <p className="text-xs text-slate-700 mt-0.5">
                        Your contribution of <strong>£{upcomingContribution.amount}</strong> is due on <strong>{upcomingContribution.dueDate}</strong>.
                      </p>
                    </div>
                    <span className="px-2.5 py-1 bg-amber-500 text-slate-950 font-bold text-[10px] rounded-full uppercase">
                      {upcomingContribution.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap sm:flex-nowrap gap-2 pt-1">
                    <button
                      onClick={() => setStripeModalContribution(upcomingContribution)}
                      className="px-4 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs rounded-xl shadow transition flex items-center justify-center gap-1.5"
                    >
                      <CreditCard className="w-3.5 h-3.5 text-amber-400" /> Pay via Stripe
                    </button>
                    <input
                      type="text"
                      placeholder="Bank reference (optional)"
                      value={paymentRefInput}
                      onChange={(e) => setPaymentRefInput(e.target.value)}
                      className="flex-1 px-3 py-1.5 text-xs bg-white rounded-xl border border-amber-300 focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                    <button
                      onClick={() => handleMarkPaid(upcomingContribution.contributionId)}
                      className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-900 text-slate-100 font-semibold text-xs rounded-xl shadow transition whitespace-nowrap"
                    >
                      {paymentSubmitted === upcomingContribution.contributionId ? 'Recorded!' : 'Manual Log'}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Right Col: Rotation Countdown */}
            <div className="bg-slate-900 text-white rounded-2xl p-5 space-y-4 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-amber-400">
                  <span className="text-xs font-bold uppercase tracking-wider">Your Rotation Hand</span>
                  <Award className="w-5 h-5" />
                </div>
                <div className="text-3xl font-serif font-bold text-white">
                  £{(primaryCircle.contributionAmount * primaryCircle.currentMembers).toLocaleString()}
                </div>
                <p className="text-xs text-slate-300">
                  You are position <strong>#3</strong> in the rotation. Scheduled payout date: <strong>1st August 2026</strong>.
                </p>
              </div>

              <div className="p-3 bg-slate-800 rounded-xl text-[11px] text-slate-300 border border-slate-700">
                🔒 Payout disbursed directly by circle organiser Aisha Okonkwo upon collection.
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Community Recognition Badges */}
      <CommunityBadges />

      {/* Contribution History Table & Receipts */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-serif font-bold text-slate-900 text-base">Your Contribution History & Receipts</h3>
            <p className="text-xs text-slate-500">Download or print digital transaction receipts for your records</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 font-semibold bg-slate-50">
                <th className="p-3">Ref ID</th>
                <th className="p-3">Circle Name</th>
                <th className="p-3">Amount</th>
                <th className="p-3">Due Date</th>
                <th className="p-3">Paid Date</th>
                <th className="p-3">Status</th>
                <th className="p-3">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {myContributions.map((c) => (
                <tr key={c.contributionId} className="hover:bg-slate-50">
                  <td className="p-3 font-mono text-slate-600">#{c.contributionId}</td>
                  <td className="p-3 font-semibold text-slate-900">{primaryCircle?.circleName || 'Brixton Circle'}</td>
                  <td className="p-3 font-bold text-slate-900">£{c.amount}</td>
                  <td className="p-3 text-slate-600">{c.dueDate}</td>
                  <td className="p-3 text-slate-600">{c.paidDate || '—'}</td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      c.status === 'paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {c.status}
                    </span>
                  </td>
                  <td className="p-3">
                    {c.status === 'paid' && (
                      <button
                        onClick={() => setSelectedReceipt(c)}
                        className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-[11px] font-semibold flex items-center gap-1 transition"
                      >
                        <FileText className="w-3.5 h-3.5 text-emerald-700" /> Receipt
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Member Document Vault Section */}
      <DocumentVault documents={vaultDocuments} />

      {/* Receipt Modal */}
      {selectedReceipt && (
        <ReceiptModal
          contribution={selectedReceipt}
          circleName={primaryCircle?.circleName}
          onClose={() => setSelectedReceipt(null)}
        />
      )}

      {/* Join Circle Modal */}
      {joinModalOpen && (
        <JoinCircleModal
          availableCircles={circles}
          onJoinRequest={onJoinRequest}
          onClose={() => setJoinModalOpen(false)}
        />
      )}

      {/* Auto Rollover Modal */}
      {autoRolloverCircle && (
        <AutoRolloverModal
          circle={autoRolloverCircle}
          onSelectOption={(option) => {
            if (option === 'next_circle') {
              setJoinModalOpen(true);
            }
            setAutoRolloverCircle(null);
          }}
          onClose={() => setAutoRolloverCircle(null)}
        />
      )}

      {/* Stripe Payment Modal */}
      {stripeModalContribution && primaryCircle && (
        <StripePaymentModal
          circle={primaryCircle}
          contribution={stripeModalContribution}
          userId={userProfile?.userId}
          onClose={() => setStripeModalContribution(null)}
          onSuccess={(contribId, ref) => {
            setStripeModalContribution(null);
            onRecordPayment(contribId, ref);
            setPaymentSubmitted(contribId);
            setTimeout(() => setPaymentSubmitted(null), 3000);
          }}
        />
      )}

    </div>
  );
};
