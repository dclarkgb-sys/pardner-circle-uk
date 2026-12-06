import React, { useState, useEffect } from 'react';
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
  CreditCard,
  ArrowUpDown,
  BookOpen,
  MessageSquare,
  Send,
  Download,
  AlertTriangle,
  Lock,
  Mail,
  Check,
  Phone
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
import { ContributionTrackerWidget } from './ContributionTrackerWidget';
import { generateAndSaveContributionReceipt } from '../../lib/pdfReceiptService';
import { MembershipBanner } from '../membership/MembershipBanner';
import { MembershipStatusCard } from '../membership/MembershipStatusCard';

interface Props {
  circles: Circle[];
  memberships: Membership[];
  contributions: Contribution[];
  payouts: Payout[];
  notifications: AppNotification[];
  vaultDocuments?: DocumentVaultItem[];
  isSubscribed?: boolean;
  nextBillingDate?: string;
  onUpgradeClick?: () => void;
  onManageBillingClick?: () => void;
  onLockFeatureClick?: (title: string, desc: string) => void;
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
  isSubscribed = false,
  nextBillingDate = '',
  onUpgradeClick,
  onManageBillingClick,
  onLockFeatureClick,
  onOpenCircleDetails,
  onJoinRequest,
  onRecordPayment,
}) => {
  const { userProfile } = useAuth();

  // Active Tab state for Member Control Center
  const [activeTab, setActiveTab] = useState<
    'rotation' | 'contributions' | 'receipts' | 'reminders' | 'rules' | 'contact'
  >('rotation');

  const [selectedReceipt, setSelectedReceipt] = useState<Contribution | null>(null);
  const [joinModalOpen, setJoinModalOpen] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('join') === 'true') {
        setJoinModalOpen(true);
      }
    }
  }, []);
  const [autoRolloverCircle, setAutoRolloverCircle] = useState<Circle | null>(null);
  const [stripeModalContribution, setStripeModalContribution] = useState<Contribution | null>(null);
  const [paymentRefInput, setPaymentRefInput] = useState('');
  const [paymentSubmitted, setPaymentSubmitted] = useState<string | null>(null);
  const [generatingReceiptId, setGeneratingReceiptId] = useState<string | null>(null);

  // Contact Organiser Form state
  const [contactSubject, setContactSubject] = useState('');
  const [contactTopic, setContactTopic] = useState('hand_date');
  const [contactMessage, setContactMessage] = useState('');
  const [contactSent, setContactSent] = useState(false);

  // Reminder preferences state
  const [reminderEmail, setReminderEmail] = useState(true);
  const [reminderSMS, setReminderSMS] = useState(true);
  const [reminderHours, setReminderHours] = useState('48');
  const [reminderSaved, setReminderSaved] = useState(false);

  // User's memberships
  const myMemberships = memberships.filter(
    m => m.userId === userProfile?.userId || m.userEmail === userProfile?.email
  );
  const myCircleIds = myMemberships.map(m => m.circleId);
  const myCircles = circles.filter(c => myCircleIds.includes(c.circleId));
  const primaryCircle = myCircles[0];

  // Members in primary circle
  const primaryCircleMembers = memberships.filter(m => m.circleId === primaryCircle?.circleId);
  const myMemberRecord = primaryCircleMembers.find(
    m => m.userId === userProfile?.userId || m.userEmail === userProfile?.email
  );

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

  const handleDownloadPDFReceipt = async (contribution: Contribution) => {
    setGeneratingReceiptId(contribution.contributionId);
    try {
      await generateAndSaveContributionReceipt({
        circle: primaryCircle || {
          circleId: contribution.circleId,
          circleName: 'Pardner Circle UK',
          contributionAmount: contribution.amount,
          paymentFrequency: 'monthly',
          rotationType: 'fixed_order',
          category: 'savings',
          rulesAgreement: true,
          status: 'active',
          currentRound: 1,
          createdAt: new Date().toISOString(),
        },
        contribution,
        user: userProfile || {
          userId: contribution.memberId,
          name: contribution.memberName || 'Circle Member',
          email: '',
          reliabilityScore: 0,
          joinDate: new Date().toISOString().slice(0, 10),
          kycStatus: 'pending',
        },
      });
    } catch (err: any) {
      console.error('Receipt Error:', err);
    } finally {
      setGeneratingReceiptId(null);
    }
  };

  const handleSendContactMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactMessage.trim()) return;
    setContactSent(true);
    setContactMessage('');
    setContactSubject('');
    setTimeout(() => setContactSent(false), 3500);
  };

  const handleSaveReminderPrefs = (e: React.FormEvent) => {
    e.preventDefault();
    setReminderSaved(true);
    setTimeout(() => setReminderSaved(false), 3000);
  };

  return (
    <div className="space-y-8 pb-12">
      
      {/* Top Optional Membership Banner */}
      <MembershipBanner
        isSubscribed={isSubscribed}
        onUpgradeClick={onUpgradeClick || (() => {})}
      />

      {/* Welcome Header Card */}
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
              View your rotation position anytime, track contribution receipts, manage automated reminders, and inspect circle rules in your dedicated member center.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => {
                if (!isSubscribed && myMemberships.length >= 1) {
                  onLockFeatureClick?.('Membership Required', "Join unlimited circles with membership (£4.99/month).");
                } else {
                  setJoinModalOpen(true);
                }
              }}
              className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg transition flex items-center gap-2 cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" /> Join New Circle
            </button>
          </div>
        </div>
      </div>

      <DisclaimerBanner compact />

      {/* Membership Status Card (Dashboard Widget) */}
      <MembershipStatusCard
        isSubscribed={isSubscribed}
        nextBillingDate={nextBillingDate}
        onUpgradeClick={onUpgradeClick || (() => {})}
        onManageBillingClick={onManageBillingClick || (() => {})}
      />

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
            {myCircles.map(c => c.circleName).join(', ') || 'No active circles yet'}
          </span>
        </div>

        {/* Metric 2: Rotation Position */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Rotation Position
          </span>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-serif font-bold text-emerald-800">
              {myMemberRecord?.rotationPosition ? `#${myMemberRecord.rotationPosition}` : '—'}
            </span>
            <div className="p-2.5 bg-amber-100 text-amber-800 rounded-xl">
              <Award className="w-5 h-5" />
            </div>
          </div>
          <span className="text-[11px] text-slate-600 font-medium block">
            Hand Date: <strong>{myPayout?.scheduledDate || myMemberRecord?.handDate || 'Not scheduled'}</strong>
          </span>
        </div>

        {/* Metric 3: Next Contribution */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Next Contribution Due
          </span>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-serif font-bold text-amber-600">
              £{upcomingContribution?.amount ?? 0}
            </span>
            <div className="p-2.5 bg-amber-100 text-amber-800 rounded-xl">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <span className="text-[11px] text-slate-600 font-medium block">
            Due Date: <strong>{upcomingContribution?.dueDate || 'No payments due'}</strong>
          </span>
        </div>

        {/* Metric 4: Total Paid */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Total Contributions Paid
          </span>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-serif font-bold text-slate-900">
              £{myContributions.filter(c => c.status === 'paid' || c.status === 'verified').reduce((acc, c) => acc + c.amount, 0)}
            </span>
            <div className="p-2.5 bg-slate-100 text-slate-800 rounded-xl">
              <Receipt className="w-5 h-5" />
            </div>
          </div>
          <span className="text-[11px] text-slate-500 font-medium block">
            {myContributions.filter(c => c.status === 'paid' || c.status === 'verified').length} Verified Receipts
          </span>
        </div>

      </div>

      {/* Enhanced Member Highlights & Quick Access Hub */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Widget 1: Rotation Position Widget */}
        <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950 text-white rounded-3xl p-6 border border-slate-800 shadow-lg space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="px-3 py-1 bg-amber-500/20 text-amber-300 rounded-full text-[11px] font-extrabold uppercase tracking-wider border border-amber-500/30 flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-amber-400" /> Draw Position
              </span>
              <span className="text-xs text-slate-400 font-semibold">
                Round #{primaryCircle?.currentRound ?? 0}
              </span>
            </div>

            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-serif font-bold text-amber-400">
                  {myMemberRecord?.rotationPosition ? `#${myMemberRecord.rotationPosition}` : '—'}
                </span>
                <span className="text-xs text-slate-300 font-medium">
                  of {primaryCircleMembers.length} {primaryCircleMembers.length === 1 ? 'member' : 'members'}
                </span>
              </div>
              <h3 className="text-sm font-bold text-white mt-1">
                Hand Payout Pot: £{((primaryCircle?.contributionAmount || 0) * (primaryCircle?.currentMembers || 0)).toLocaleString()} GBP
              </h3>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                Scheduled Hand Date: <strong className="text-amber-300">{myPayout?.scheduledDate || myMemberRecord?.handDate || 'Not scheduled'}</strong>
              </p>
            </div>

            {/* Position Progress Indicator */}
            <div className="space-y-1.5 pt-1">
              <div className="flex justify-between text-[10px] text-slate-400 font-semibold">
                <span>Rotation Progress</span>
                <span className="text-emerald-400 font-bold">
                  {myMemberRecord?.rotationPosition ? `Position #${myMemberRecord.rotationPosition} Locked` : 'No Circle Joined'}
                </span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden border border-slate-700">
                <div
                  className="bg-gradient-to-r from-amber-500 to-emerald-400 h-full rounded-full"
                  style={{
                    width: `${myMemberRecord?.rotationPosition && primaryCircleMembers.length > 0 ? Math.min(100, Math.max(10, (myMemberRecord.rotationPosition / primaryCircleMembers.length) * 100)) : 0}%`
                  }}
                />
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between gap-2">
            <span className="text-[11px] text-slate-400 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Disbursed by Organiser
            </span>
            <button
              type="button"
              onClick={() => setActiveTab('rotation')}
              className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl transition flex items-center gap-1 cursor-pointer shadow-sm"
            >
              <span>View Schedule</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Widget 2: Contribution History Widget */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="px-3 py-1 bg-amber-50 text-amber-800 rounded-full text-[11px] font-extrabold uppercase tracking-wider border border-amber-200 flex items-center gap-1.5">
                <Receipt className="w-3.5 h-3.5 text-amber-600" /> Payment History
              </span>
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                Score: {userProfile?.reliabilityScore ?? 0}%
              </span>
            </div>

            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-serif font-bold text-slate-900">
                  £{myContributions.filter(c => c.status === 'paid' || c.status === 'verified').reduce((acc, c) => acc + c.amount, 0)}
                </span>
                <span className="text-xs text-slate-500 font-medium">total paid</span>
              </div>
              <p className="text-xs text-slate-600 mt-1">
                {myContributions.filter(c => c.status === 'paid' || c.status === 'verified').length} verified contribution receipts on record
              </p>
            </div>

            {/* Quick Recent Contributions Preview */}
            <div className="space-y-2 pt-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Recent Transactions</span>
              <div className="space-y-1.5">
                {myContributions.length === 0 ? (
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-500 text-center">
                    No contributions recorded yet.
                  </div>
                ) : (
                  myContributions.slice(0, 2).map((c) => (
                    <div key={c.contributionId} className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-bold text-slate-800 block">£{c.amount} Contribution</span>
                        <span className="text-[10px] text-slate-500">Due: {c.dueDate || 'TBD'}</span>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        c.status === 'paid' || c.status === 'verified'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {c.status}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
            <span className="text-[11px] text-slate-500 flex items-center gap-1">
              <FileText className="w-3.5 h-3.5 text-blue-600" /> Digital PDF Receipts
            </span>
            <button
              type="button"
              onClick={() => setActiveTab('contributions')}
              className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-amber-400 font-bold text-xs rounded-xl transition flex items-center gap-1 cursor-pointer"
            >
              <span>Full History</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Widget 3: Quick Access: Circle Rules & Organiser Contact Info */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="px-3 py-1 bg-emerald-50 text-emerald-800 rounded-full text-[11px] font-extrabold uppercase tracking-wider border border-emerald-200 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-emerald-700" /> Organiser & Governance
              </span>
              <span className="text-[10px] font-semibold text-slate-400">Quick Access</span>
            </div>

            {/* Organiser Contact Mini Card */}
            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-emerald-800 text-amber-300 font-bold font-serif flex items-center justify-center text-sm shadow-sm shrink-0">
                  {(primaryCircle?.administratorName || 'CO').split(' ').filter(Boolean).map(n => n[0]).join('').slice(0, 2)}
                </div>
                <div>
                  <h4 className="font-bold text-xs text-slate-900">
                    {primaryCircle?.administratorName || 'Circle Organiser'}
                  </h4>
                  <span className="text-[10px] text-emerald-700 font-semibold block">
                    Circle Organiser & Lead Administrator
                  </span>
                </div>
              </div>

              <div className="text-[11px] text-slate-600 space-y-1 pt-1 border-t border-slate-200/60">
                <div className="flex items-center gap-1.5 text-slate-600">
                  <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">admin@pardnercircleuk.com</span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-600">
                  <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>07303 022024</span>
                </div>
              </div>
            </div>

            {/* Circle Rules Quick Banner */}
            <div className="p-3 bg-amber-50/80 rounded-2xl border border-amber-200/80 text-xs space-y-1">
              <div className="flex items-center gap-1.5 text-amber-900 font-bold">
                <BookOpen className="w-3.5 h-3.5 text-amber-700" />
                <span>Circle Rules & Policy</span>
              </div>
              <p className="text-[11px] text-slate-700 leading-tight">
                {primaryCircle
                  ? `${primaryCircle.paymentFrequency} £${primaryCircle.contributionAmount} contribution. Direct member-to-member hand distribution without platform fees.`
                  : 'Join or create a circle to view contribution frequency and governance rules.'}
              </p>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('contact')}
              className="px-2.5 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-amber-300 font-bold text-xs rounded-xl transition flex items-center justify-center gap-1 cursor-pointer shadow-xs"
            >
              <MessageSquare className="w-3.5 h-3.5 text-amber-300" />
              <span>Contact Organiser</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('rules')}
              className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl transition flex items-center justify-center gap-1 cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-amber-700" />
              <span>Circle Rules</span>
            </button>
          </div>
        </div>

      </div>
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-6">
        
        {/* Navigation Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Member Control Center</span>
            <h2 className="text-lg font-serif font-bold text-slate-900">{primaryCircle?.circleName || 'Pardner Circle'}</h2>
          </div>

          {/* 6 Integrated Member Tabs */}
          <div className="flex flex-wrap bg-slate-100 p-1 rounded-2xl text-xs font-semibold gap-1">
            <button
              type="button"
              onClick={() => setActiveTab('rotation')}
              className={`px-3 py-1.5 rounded-xl transition cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'rotation' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ArrowUpDown className="w-3.5 h-3.5 text-emerald-700" /> Rotation Position
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('contributions')}
              className={`px-3 py-1.5 rounded-xl transition cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'contributions' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <PoundSterling className="w-3.5 h-3.5 text-amber-600" /> Contributions
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('receipts')}
              className={`px-3 py-1.5 rounded-xl transition cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'receipts' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileText className="w-3.5 h-3.5 text-blue-600" /> Receipts
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('reminders')}
              className={`px-3 py-1.5 rounded-xl transition cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'reminders' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Bell className="w-3.5 h-3.5 text-purple-600" /> Reminders
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('rules')}
              className={`px-3 py-1.5 rounded-xl transition cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'rules' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 text-amber-700" /> Circle Rules
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('contact')}
              className={`px-3 py-1.5 rounded-xl transition cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'contact' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5 text-emerald-800" /> Contact Organiser
            </button>
          </div>
        </div>

        {/* Tab 1: Rotation Position Anytime */}
        {activeTab === 'rotation' && (
          <div className="space-y-6">
            <div className="p-6 bg-slate-900 text-white rounded-3xl border border-slate-800 shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
              <div className="space-y-2 max-w-lg">
                <span className="px-3 py-1 bg-amber-500/20 text-amber-400 rounded-full text-[11px] font-extrabold uppercase tracking-wide inline-flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-amber-400" /> Rotation Schedule Verified
                </span>
                <h3 className="font-serif font-bold text-2xl text-white">
                  Your Draw Position: {myMemberRecord?.rotationPosition ? `#${myMemberRecord.rotationPosition}` : 'Unassigned'}
                </h3>
                <p className="text-slate-300 text-xs leading-relaxed">
                  {primaryCircle ? (
                    <>
                      View your exact position in line anytime. Scheduled total hand payout pot:{' '}
                      <strong className="text-amber-400">£{((primaryCircle.contributionAmount || 0) * (primaryCircle.currentMembers || 0)).toLocaleString()} GBP</strong> on{' '}
                      <strong className="text-white">{myPayout?.scheduledDate || myMemberRecord?.handDate || 'Not scheduled'}</strong>.
                    </>
                  ) : (
                    'Join an active savings circle to view your rotation position and scheduled hand date.'
                  )}
                </p>
              </div>

              <div className="bg-slate-800 p-4 rounded-2xl border border-slate-700 text-center shrink-0">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Total Hand Pot</span>
                <span className="font-serif font-bold text-2xl text-amber-400 block">
                  £{((primaryCircle?.contributionAmount || 0) * (primaryCircle?.currentMembers || 0)).toLocaleString()}
                </span>
                <span className="text-[10px] text-emerald-400 font-semibold block mt-1">
                  🔒 Disbursed directly by {primaryCircle?.administratorName || 'Circle Organiser'}
                </span>
              </div>
            </div>

            {/* Complete Circle Rotation Schedule Table */}
            <div>
              <h4 className="font-serif font-bold text-slate-900 text-sm mb-3">
                Full Circle Rotation Lineup ({primaryCircleMembers.length} Members)
              </h4>
              <div className="overflow-x-auto border border-slate-200 rounded-2xl">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-bold uppercase text-[10px] tracking-wider">
                      <th className="p-3.5">Draw Position</th>
                      <th className="p-3.5">Member Name</th>
                      <th className="p-3.5">Scheduled Hand Date</th>
                      <th className="p-3.5">Pot Amount</th>
                      <th className="p-3.5 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {primaryCircleMembers.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-8 text-center text-slate-500">
                          No circle rotation schedule available yet. Join or create a circle to view draw positions.
                        </td>
                      </tr>
                    ) : (
                      primaryCircleMembers.map((m, idx) => {
                        const isMe = m.userId === userProfile?.userId || m.userEmail === userProfile?.email;
                        return (
                          <tr key={m.userId || idx} className={isMe ? 'bg-amber-50/70 font-bold' : 'hover:bg-slate-50'}>
                            <td className="p-3.5">
                              <span className={`w-7 h-7 rounded-lg font-extrabold flex items-center justify-center ${
                                isMe ? 'bg-amber-500 text-slate-950 shadow-sm' : 'bg-slate-100 text-slate-800'
                              }`}>
                                #{m.rotationPosition || idx + 1}
                              </span>
                            </td>
                            <td className="p-3.5 font-semibold text-slate-900">
                              {m.userName || m.userEmail} {isMe && <span className="text-[10px] text-amber-700 font-extrabold ml-1">(YOU)</span>}
                            </td>
                            <td className="p-3.5 text-slate-700 font-medium">{m.handDate || 'TBD'}</td>
                            <td className="p-3.5 font-bold text-amber-600 font-serif">
                              £{((primaryCircle?.contributionAmount || 0) * (primaryCircle?.currentMembers || 0)).toLocaleString()}
                            </td>
                            <td className="p-3.5 text-right">
                              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                m.status === 'active' ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' : 'bg-slate-100 text-slate-700'
                              }`}>
                                {m.status || 'Scheduled'}
                              </span>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Contribution History */}
        {activeTab === 'contributions' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-serif font-bold text-slate-900 text-base">Your Contribution Payment Log</h3>
                <p className="text-xs text-slate-500">Track all past contribution payments and bank references</p>
              </div>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-2xl">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-bold uppercase text-[10px] tracking-wider">
                    <th className="p-3.5">Ref ID</th>
                    <th className="p-3.5">Circle Name</th>
                    <th className="p-3.5">Contribution Amount</th>
                    <th className="p-3.5">Due Date</th>
                    <th className="p-3.5">Paid Date</th>
                    <th className="p-3.5">Bank Reference</th>
                    <th className="p-3.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {myContributions.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-slate-500">
                        No contributions recorded yet.
                      </td>
                    </tr>
                  ) : (
                    myContributions.map((c) => (
                      <tr key={c.contributionId} className="hover:bg-slate-50">
                        <td className="p-3.5 font-mono text-slate-600">#{c.contributionId}</td>
                        <td className="p-3.5 font-semibold text-slate-900">{primaryCircle?.circleName || 'Community Circle'}</td>
                        <td className="p-3.5 font-bold text-slate-900">£{c.amount}</td>
                        <td className="p-3.5 text-slate-600">{c.dueDate || '—'}</td>
                        <td className="p-3.5 text-slate-600">{c.paidDate || '—'}</td>
                        <td className="p-3.5 font-mono text-[11px] text-slate-500">{c.paymentReference || '—'}</td>
                        <td className="p-3.5 text-right">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            c.status === 'paid' || c.status === 'verified'
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                              : 'bg-amber-100 text-amber-800'
                          }`}>
                            {c.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 3: Receipts & Digital Audit Certificates */}
        {activeTab === 'receipts' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-serif font-bold text-slate-900 text-base">Digital Receipts & Audit Certificates</h3>
                <p className="text-xs text-slate-500">Download printable PDF receipts for each verified payment</p>
              </div>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-2xl">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-bold uppercase text-[10px] tracking-wider">
                    <th className="p-3.5">Receipt Ref</th>
                    <th className="p-3.5">Amount</th>
                    <th className="p-3.5">Date Paid</th>
                    <th className="p-3.5">Audit Stamp</th>
                    <th className="p-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {myContributions.filter(c => c.status === 'paid' || c.status === 'verified').length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-slate-500">
                        No verified receipts available yet.
                      </td>
                    </tr>
                  ) : (
                    myContributions.filter(c => c.status === 'paid' || c.status === 'verified').map((c) => (
                      <tr key={c.contributionId} className="hover:bg-slate-50">
                        <td className="p-3.5 font-mono font-bold text-slate-900 flex items-center gap-1.5">
                          <FileText className="w-4 h-4 text-emerald-700" />
                          <span>REC-{c.contributionId.replace('cnt_', '')}</span>
                        </td>
                        <td className="p-3.5 font-bold text-slate-900">£{c.amount}</td>
                        <td className="p-3.5 text-slate-600">{c.paidDate || c.dueDate || '—'}</td>
                        <td className="p-3.5">
                          <span className="px-2.5 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded-full uppercase">
                            Audited
                          </span>
                        </td>
                        <td className="p-3.5 text-right space-x-2">
                          <button
                            type="button"
                            onClick={() => setSelectedReceipt(c)}
                            className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold rounded-lg text-xs transition"
                          >
                            View Receipt
                          </button>
                          <button
                            type="button"
                            disabled={generatingReceiptId === c.contributionId}
                            onClick={() => handleDownloadPDFReceipt(c)}
                            className="px-3 py-1 bg-emerald-800 hover:bg-emerald-900 text-amber-300 font-bold rounded-lg text-xs shadow-xs transition inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                          >
                            <Download className="w-3.5 h-3.5 text-amber-300" />
                            {generatingReceiptId === c.contributionId ? 'Generating...' : 'PDF Download'}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 4: Reminders */}
        {activeTab === 'reminders' && (
          <div className="space-y-6">
            <div className="p-5 bg-slate-50 border border-slate-200 rounded-2xl space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-serif font-bold text-slate-900 text-base flex items-center gap-2">
                    <Bell className="w-4 h-4 text-purple-600" /> Automated 48-Hour Contribution Reminders
                  </h3>
                  <p className="text-xs text-slate-500">Configure pre-due payment alerts and SMS notifications</p>
                </div>
                {reminderSaved && (
                  <span className="px-3 py-1 bg-emerald-100 text-emerald-800 font-bold text-xs rounded-full flex items-center gap-1">
                    <Check className="w-3.5 h-3.5 text-emerald-700" /> Reminder Settings Saved!
                  </span>
                )}
              </div>

              <form onSubmit={handleSaveReminderPrefs} className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <label className="p-3 bg-white rounded-xl border border-slate-200 flex items-center justify-between cursor-pointer">
                  <span className="font-semibold text-slate-800">Email Notifications</span>
                  <input
                    type="checkbox"
                    checked={reminderEmail}
                    onChange={(e) => setReminderEmail(e.target.checked)}
                    className="w-4 h-4 accent-emerald-700 cursor-pointer"
                  />
                </label>

                <label className="p-3 bg-white rounded-xl border border-slate-200 flex items-center justify-between cursor-pointer">
                  <span className="font-semibold text-slate-800">SMS Reminders</span>
                  <input
                    type="checkbox"
                    checked={reminderSMS}
                    onChange={(e) => setReminderSMS(e.target.checked)}
                    className="w-4 h-4 accent-emerald-700 cursor-pointer"
                  />
                </label>

                <div className="p-3 bg-white rounded-xl border border-slate-200 flex items-center justify-between">
                  <span className="font-semibold text-slate-800">Pre-Due Alert Window</span>
                  <select
                    value={reminderHours}
                    onChange={(e) => setReminderHours(e.target.value)}
                    className="bg-slate-50 border border-slate-200 rounded px-2 py-1 font-semibold text-slate-900 cursor-pointer"
                  >
                    <option value="24">24 Hours</option>
                    <option value="48">48 Hours</option>
                    <option value="72">72 Hours</option>
                  </select>
                </div>

                <div className="sm:col-span-3 pt-2">
                  <button
                    type="submit"
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-amber-400 font-bold rounded-xl text-xs transition cursor-pointer"
                  >
                    Save Notification Preferences
                  </button>
                </div>
              </form>
            </div>

            {/* Notifications Feed */}
            <div>
              <h4 className="font-serif font-bold text-slate-900 text-sm mb-3">Recent Notifications & Reminders Feed</h4>
              <div className="space-y-2">
                {notifications.length === 0 ? (
                  <div className="p-6 bg-white border border-slate-200 rounded-xl text-center text-xs text-slate-500">
                    No notifications or reminders yet.
                  </div>
                ) : (
                  notifications.map((n, idx) => (
                    <div key={n.notificationId || idx} className="p-3.5 bg-white border border-slate-200 rounded-xl flex items-start justify-between gap-3 text-xs">
                      <div className="flex items-start gap-2.5">
                        <div className="p-1.5 bg-amber-100 text-amber-800 rounded-lg shrink-0 mt-0.5">
                          <Bell className="w-3.5 h-3.5" />
                        </div>
                        <div>
                          <span className="font-bold text-slate-900 block">{n.title}</span>
                          <p className="text-slate-600 mt-0.5">{n.message}</p>
                        </div>
                      </div>
                      <span className="text-[10px] text-slate-400 shrink-0">
                        {n.createdAt ? new Date(n.createdAt).toLocaleDateString('en-GB') : ''}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* Tab 5: Circle Rules */}
        {activeTab === 'rules' && (
          <div className="space-y-6">
            <div className="p-6 bg-slate-50 border border-slate-200 rounded-3xl space-y-4">
              <div className="flex items-center gap-3 border-b border-slate-200 pb-4">
                <div className="p-2.5 bg-emerald-800 text-amber-300 rounded-2xl">
                  <BookOpen className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-lg text-slate-900">Pardner Circle UK Governance Constitution</h3>
                  <p className="text-xs text-slate-500">Official rules agreed by all members upon circle kickoff</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="p-4 bg-white rounded-2xl border border-slate-200 space-y-1.5">
                  <h4 className="font-bold text-slate-900 flex items-center gap-1.5 text-sm">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700" /> 1. Contribution Discipline
                  </h4>
                  <p className="text-slate-600 leading-relaxed">
                    All members agree to pay the fixed contribution amount (£{primaryCircle?.contributionAmount ?? 0}) on or before the due date. Payments must include the verified bank reference number.
                  </p>
                </div>

                <div className="p-4 bg-white rounded-2xl border border-slate-200 space-y-1.5">
                  <h4 className="font-bold text-slate-900 flex items-center gap-1.5 text-sm">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700" /> 2. Rotation & Hand Payout
                  </h4>
                  <p className="text-slate-600 leading-relaxed">
                    Rotation positions are assigned systematically. The designated recipient receives the entire hand pot payout without interest or undisclosed deductions.
                  </p>
                </div>

                <div className="p-4 bg-white rounded-2xl border border-slate-200 space-y-1.5">
                  <h4 className="font-bold text-slate-900 flex items-center gap-1.5 text-sm">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700" /> 3. Organiser Responsibilities
                  </h4>
                  <p className="text-slate-600 leading-relaxed">
                    The circle organiser ({primaryCircle?.administratorName || 'designated administrator'}) maintains the audit log, verifies incoming payments, and disburses payouts immediately upon receipt collection.
                  </p>
                </div>

                <div className="p-4 bg-white rounded-2xl border border-slate-200 space-y-1.5">
                  <h4 className="font-bold text-slate-900 flex items-center gap-1.5 text-sm">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700" /> 4. Non-Bank & Transparency
                  </h4>
                  <p className="text-slate-600 leading-relaxed">
                    Pardner Circle UK operates strictly as a record-keeping software tool. No funds are pooled by the software platform, preserving peer-to-peer transparency.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 6: Contact Organiser */}
        {activeTab === 'contact' && (
          <div className="space-y-4 max-w-2xl">
            <div>
              <h3 className="font-serif font-bold text-slate-900 text-base flex items-center gap-2">
                <MessageSquare className="w-4.5 h-4.5 text-emerald-800" /> Contact Circle Organiser
              </h3>
              <p className="text-xs text-slate-500">Send a direct private message to {primaryCircle?.administratorName || 'your Circle Organiser'}</p>
            </div>

            {contactSent && (
              <div className="p-3 bg-emerald-100 border border-emerald-300 text-emerald-950 font-bold text-xs rounded-xl flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                Your message has been sent to {primaryCircle?.administratorName || 'your Circle Organiser'}.
              </div>
            )}

            <form onSubmit={handleSendContactMessage} className="p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-800 uppercase tracking-wider block">Inquiry Topic</label>
                <select
                  value={contactTopic}
                  onChange={(e) => setContactTopic(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl font-semibold text-slate-900 focus:outline-none focus:border-emerald-700 cursor-pointer"
                >
                  <option value="hand_date">Request Hand Date Swap / Priority</option>
                  <option value="payment">Confirm Payment / Bank Reference</option>
                  <option value="rules">Question regarding Circle Rules</option>
                  <option value="other">General Organiser Inquiry</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-800 uppercase tracking-wider block">Subject</label>
                <input
                  type="text"
                  required
                  placeholder="Message subject..."
                  value={contactSubject}
                  onChange={(e) => setContactSubject(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-emerald-700"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-800 uppercase tracking-wider block">Message Details</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Type your message to the organiser..."
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                  className="w-full p-3 bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-emerald-700"
                />
              </div>

              <button
                type="submit"
                className="px-5 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-amber-300 font-bold rounded-xl shadow transition flex items-center gap-2 cursor-pointer"
              >
                <Send className="w-4 h-4 text-amber-300" /> Send Message to Organiser
              </button>
            </form>
          </div>
        )}

      </div>

      {/* Contribution Tracker Dashboard Widget */}
      <ContributionTrackerWidget
        contributions={contributions}
        circle={primaryCircle}
        currentUserId={userProfile?.userId}
        onRecordContribution={(id, amt, ref) => onRecordPayment(id, ref)}
      />

      {/* Community Recognition Badges */}
      <CommunityBadges />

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
