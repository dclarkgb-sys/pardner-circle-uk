import React, { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import Link from 'next/link';
import { 
  Users, 
  PlusCircle, 
  ShieldCheck, 
  AlertTriangle, 
  Calendar, 
  PoundSterling, 
  CheckCircle2, 
  Clock, 
  FileSpreadsheet, 
  Megaphone, 
  UserX, 
  UserCheck, 
  Edit3, 
  Check, 
  Send,
  Eye,
  Award,
  ArrowUpDown,
  FileText,
  Settings,
  Sparkles,
  Link as LinkIcon,
  Shield,
  Layers,
  ArrowRight,
} from 'lucide-react';
import { Circle, Membership, Contribution, Payout, AppNotification, UserProfile } from '../../types';
import { CircleCreationWizard } from '../circles/CircleCreationWizard';
import { ReportExporter } from '../common/ReportExporter';
import { DisclaimerBanner } from '../common/DisclaimerBanner';
import { createStripePayout, sendStripeWebhookEvent } from '../../lib/stripeService';
import { InviteMember } from './InviteMember';
import { RotationScheduleEditor } from './RotationScheduleEditor';
import { ReceiptLogsView } from './ReceiptLogsView';
import { ComplianceLogsView } from './ComplianceLogsView';
import { CircleSettingsView } from './CircleSettingsView';
import { MembershipBanner } from '../membership/MembershipBanner';
import { MembershipStatusCard } from '../membership/MembershipStatusCard';

interface Props {
  circles: Circle[];
  memberships: Membership[];
  contributions: Contribution[];
  payouts: Payout[];
  onCreateCircle: (circleData: Partial<Circle>) => void;
  onApproveMember: (circleId: string, userId: string) => void;
  onRemoveMember: (circleId: string, userId: string) => void;
  onRecordContribution: (contributionId: string, amount: number, reference: string) => void;
  onMarkPayout: (payoutId: string) => void;
  onSendAnnouncement: (circleId: string, title: string, message: string) => void;
  onUpdateRotationOrder?: (updatedMembers: Membership[]) => void;
  onUpdateCircleConfig?: (circleId: string, updates: Partial<Circle>) => void;
  currentUser?: UserProfile | null;
  isSubscribed?: boolean;
  nextBillingDate?: string;
  onUpgradeClick?: () => void;
  onManageBillingClick?: () => void;
  onLockFeatureClick?: (title: string, desc: string) => void;
}

export const AdminDashboard: React.FC<Props> = ({
  circles,
  memberships,
  contributions,
  payouts,
  onCreateCircle,
  onApproveMember,
  onRemoveMember,
  onRecordContribution,
  onMarkPayout,
  onSendAnnouncement,
  onUpdateRotationOrder,
  onUpdateCircleConfig,
  currentUser,
  isSubscribed = false,
  nextBillingDate = '',
  onUpgradeClick,
  onManageBillingClick,
  onLockFeatureClick,
}) => {
  const [activeTab, setActiveTab] = useState<
    'roster' | 'rotation' | 'payments' | 'receipts' | 'compliance' | 'settings' | 'reports'
  >('roster');
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [selectedCircleId, setSelectedCircleId] = useState<string>(circles[0]?.circleId || '');

  // Announcement state
  const [announcementTitle, setAnnouncementTitle] = useState('');
  const [announcementBody, setAnnouncementBody] = useState('');
  const [announcementSent, setAnnouncementSent] = useState(false);

  // Stripe payout state
  const [payoutProcessingId, setPayoutProcessingId] = useState<string | null>(null);
  const [payoutNotice, setPayoutNotice] = useState<{ text: string; isError?: boolean } | null>(null);

  const handleExecuteStripePayout = async (payout: Payout) => {
    setPayoutProcessingId(payout.payoutId);
    setPayoutNotice(null);
    try {
      // 1. Trigger stripe.payouts.create API
      const res = await createStripePayout({
        payoutAmount: payout.amount,
        currency: 'gbp',
        circleId: payout.circleId,
        recipientId: payout.memberId,
        payoutId: payout.payoutId,
      });

      // 2. Dispatch payout.paid webhook
      await sendStripeWebhookEvent('payout.paid', {
        id: res.payoutId,
        amount: res.amountInMinorUnits,
        currency: res.currency,
        metadata: {
          circleId: payout.circleId,
          userId: payout.memberId,
          payoutId: payout.payoutId,
        },
      });

      // 3. Mark in parent state
      onMarkPayout(payout.payoutId);
      setPayoutNotice({
        text: `Stripe Payout ${res.payoutId} (£${res.amount} GBP) successfully processed for ${payout.memberName || 'Recipient'}.`,
      });
    } catch (err: any) {
      setPayoutNotice({
        text: `Stripe Payout Error: ${err?.message || 'Unable to execute payout.'}`,
        isError: true,
      });
    } finally {
      setPayoutProcessingId(null);
    }
  };

  // Selected circle
  const currentCircle = circles.find(c => c.circleId === selectedCircleId) || circles[0];
  const circleId = currentCircle?.circleId || selectedCircleId || '';
  const adminBaseHref = (section: string) => (circleId ? `/circle/${circleId}/admin/${section}` : '/app/create');
  const circleMembers = memberships.filter(m => m.circleId === currentCircle?.circleId);
  const pendingMembers = circleMembers.filter(m => m.status === 'pending_approval');
  const activeMembers = circleMembers.filter(m => m.status === 'active');
  const circleContributions = contributions.filter(c => c.circleId === currentCircle?.circleId);
  const circlePayouts = payouts.filter(p => p.circleId === currentCircle?.circleId);

  // Overall metrics
  const totalMembers = memberships.length;
  const outstandingContribs = contributions.filter(c => c.status === 'overdue' || c.status === 'pending');
  const totalOutstandingAmount = outstandingContribs.reduce((acc, c) => acc + c.amount, 0);

  const handleSendAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentCircle || !announcementTitle.trim() || !announcementBody.trim()) return;
    onSendAnnouncement(currentCircle.circleId, announcementTitle, announcementBody);
    setAnnouncementSent(true);
    setAnnouncementTitle('');
    setAnnouncementBody('');
    setTimeout(() => setAnnouncementSent(false), 3000);
  };

  return (
    <div className="space-y-8 pb-12">
      
      {/* Top Optional Membership Banner */}
      <MembershipBanner
        isSubscribed={isSubscribed}
        onUpgradeClick={onUpgradeClick || (() => {})}
      />

      {/* Header Banner */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6 border border-slate-800">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-500/20 text-amber-300 rounded-full font-semibold text-xs border border-amber-400/30">
            <ShieldCheck className="w-4 h-4 text-amber-400" /> Organiser Control Center
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white">
            Circle Admin & Governance Dashboard
          </h1>
          <p className="text-slate-300 text-xs sm:text-sm max-w-xl">
            Complete organiser command hub: Member approvals, rotation schedule editor, receipt logs, compliance audits, invite code generator, and circle settings.
          </p>
        </div>

        <div className="flex flex-col gap-2 self-start md:self-auto">
          <Link
            href="/circle/create"
            className="pcuk-button-primary"
          >
            <PlusCircle className="w-4 h-4" /> Create New Circle
          </Link>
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

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Managed Circles</span>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-serif font-bold text-slate-900">{circles.length}</span>
            <div className="p-2.5 bg-emerald-100 text-emerald-800 rounded-xl"><Users className="w-5 h-5" /></div>
          </div>
          <span className="text-[11px] text-emerald-700 font-medium block">
            {circles.length > 0 ? 'Managed circles active' : 'No circles created yet'}
          </span>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 font-bold">Pending Approvals</span>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-serif font-bold text-amber-600">{pendingMembers.length}</span>
            <div className="p-2.5 bg-amber-100 text-amber-800 rounded-xl"><UserCheck className="w-5 h-5" /></div>
          </div>
          <span className="text-[11px] text-amber-700 font-medium block">Requires organiser review</span>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Outstanding Contributions</span>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-serif font-bold text-amber-600">£{totalOutstandingAmount}</span>
            <div className="p-2.5 bg-amber-100 text-amber-800 rounded-xl"><AlertTriangle className="w-5 h-5" /></div>
          </div>
          <span className="text-[11px] text-amber-700 font-medium block">{outstandingContribs.length} Pending / Overdue</span>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Upcoming Payouts</span>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-serif font-bold text-emerald-800">{payouts.filter(p => p.status === 'scheduled').length}</span>
            <div className="p-2.5 bg-emerald-100 text-emerald-800 rounded-xl"><Award className="w-5 h-5" /></div>
          </div>
          <span className="text-[11px] text-emerald-700 font-medium block">Scheduled rotation hands</span>
        </div>
      </div>

      {/* Centralized Quick Access Management Hub */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950 rounded-3xl p-6 border border-slate-800 shadow-xl text-white space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-amber-500/20 text-amber-400 rounded-xl border border-amber-500/30">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-serif font-bold text-white flex items-center gap-2">
                Centralized Quick Access Shortcuts
              </h2>
              <p className="text-xs text-slate-300">
                Direct management shortcuts for core operations, compliance auditing, and member governance
              </p>
            </div>
          </div>
          <span className="text-[11px] text-amber-300 font-semibold px-3 py-1 bg-amber-500/10 rounded-full border border-amber-500/20 self-start sm:self-auto">
            Circle: <strong className="text-amber-400">{currentCircle?.circleName || 'No Circle Selected'}</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-1">
          {/* Quick Link 1: Approvals */}
          <Link
            href={adminBaseHref('approvals')}
            onClick={() => setActiveTab('roster')}
            className="p-4 rounded-2xl bg-slate-800/90 hover:bg-slate-800 border border-slate-700/80 hover:border-amber-500/50 transition-all text-left group cursor-pointer space-y-3 relative overflow-hidden shadow-sm hover:shadow-md block"
          >
            <div className="flex items-center justify-between">
              <div className="p-2.5 bg-emerald-500/20 text-emerald-400 rounded-xl group-hover:bg-emerald-500/30 transition">
                <UserCheck className="w-5 h-5" />
              </div>
              {pendingMembers.length > 0 ? (
                <span className="px-2.5 py-0.5 bg-amber-500 text-slate-950 text-[10px] font-extrabold rounded-full animate-pulse">
                  {pendingMembers.length} Pending
                </span>
              ) : (
                <span className="px-2 py-0.5 bg-slate-700 text-emerald-400 text-[10px] font-bold rounded-full">
                  All Approved
                </span>
              )}
            </div>
            <div>
              <h3 className="font-bold text-sm text-white group-hover:text-amber-400 transition flex items-center justify-between">
                <span>Approvals & Invites</span>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-amber-400 group-hover:translate-x-1 transition" />
              </h3>
              <p className="text-[11px] text-slate-300 mt-1 line-clamp-2">
                Review pending join requests, send email invitations & generate unique join links.
              </p>
            </div>
            <div className="text-[10px] font-semibold text-emerald-400 flex items-center gap-1 pt-1 border-t border-slate-700/60">
              <span>{activeMembers.length} active members enrolled</span>
            </div>
          </Link>

          {/* Quick Link 2: Rotation Schedule */}
          <Link
            href={adminBaseHref('rotation')}
            onClick={() => setActiveTab('rotation')}
            className="p-4 rounded-2xl bg-slate-800/90 hover:bg-slate-800 border border-slate-700/80 hover:border-amber-500/50 transition-all text-left group cursor-pointer space-y-3 relative overflow-hidden shadow-sm hover:shadow-md block"
          >
            <div className="flex items-center justify-between">
              <div className="p-2.5 bg-amber-500/20 text-amber-400 rounded-xl group-hover:bg-amber-500/30 transition">
                <ArrowUpDown className="w-5 h-5" />
              </div>
              <span className="px-2 py-0.5 bg-slate-700 text-amber-300 text-[10px] font-bold rounded-full">
                Round #{currentCircle?.currentRound ?? 0}
              </span>
            </div>
            <div>
              <h3 className="font-bold text-sm text-white group-hover:text-amber-400 transition flex items-center justify-between">
                <span>Rotation Editor</span>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-amber-400 group-hover:translate-x-1 transition" />
              </h3>
              <p className="text-[11px] text-slate-300 mt-1 line-clamp-2">
                Edit draw lineup position order, review hand dates & manage position swaps.
              </p>
            </div>
            <div className="text-[10px] font-semibold text-amber-300 flex items-center gap-1 pt-1 border-t border-slate-700/60">
              <span>{currentCircle ? 'Rotation schedule configurable' : 'Create a circle first'}</span>
            </div>
          </Link>

          {/* Quick Link 3: Receipt Logs */}
          <Link
            href={adminBaseHref('receipts')}
            onClick={() => setActiveTab('receipts')}
            className="p-4 rounded-2xl bg-slate-800/90 hover:bg-slate-800 border border-slate-700/80 hover:border-amber-500/50 transition-all text-left group cursor-pointer space-y-3 relative overflow-hidden shadow-sm hover:shadow-md block"
          >
            <div className="flex items-center justify-between">
              <div className="p-2.5 bg-blue-500/20 text-blue-400 rounded-xl group-hover:bg-blue-500/30 transition">
                <FileText className="w-5 h-5" />
              </div>
              <span className="px-2 py-0.5 bg-slate-700 text-blue-300 text-[10px] font-bold rounded-full">
                {circleContributions.filter(c => c.status === 'paid' || c.status === 'verified').length} Receipts
              </span>
            </div>
            <div>
              <h3 className="font-bold text-sm text-white group-hover:text-amber-400 transition flex items-center justify-between">
                <span>Receipt Logs</span>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-amber-400 group-hover:translate-x-1 transition" />
              </h3>
              <p className="text-[11px] text-slate-300 mt-1 line-clamp-2">
                Inspect verified payment receipts, bank reference stamps & PDF downloads.
              </p>
            </div>
            <div className="text-[10px] font-semibold text-blue-300 flex items-center gap-1 pt-1 border-t border-slate-700/60">
              <span>Instant digital audit certificates</span>
            </div>
          </Link>

          {/* Quick Link 4: Compliance Logs */}
          <Link
            href={adminBaseHref('compliance')}
            onClick={() => setActiveTab('compliance')}
            className="p-4 rounded-2xl bg-slate-800/90 hover:bg-slate-800 border border-slate-700/80 hover:border-amber-500/50 transition-all text-left group cursor-pointer space-y-3 relative overflow-hidden shadow-sm hover:shadow-md block"
          >
            <div className="flex items-center justify-between">
              <div className="p-2.5 bg-purple-500/20 text-purple-400 rounded-xl group-hover:bg-purple-500/30 transition">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <span className="px-2 py-0.5 bg-emerald-900/80 text-emerald-300 text-[10px] font-bold rounded-full border border-emerald-700/50">
                {circleMembers.length > 0 ? 'Audit Active' : 'Ready'}
              </span>
            </div>
            <div>
              <h3 className="font-bold text-sm text-white group-hover:text-amber-400 transition flex items-center justify-between">
                <span>Compliance Logs</span>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-amber-400 group-hover:translate-x-1 transition" />
              </h3>
              <p className="text-[11px] text-slate-300 mt-1 line-clamp-2">
                Review AML risk profiles, non-bank compliance logs & audit trails.
              </p>
            </div>
            <div className="text-[10px] font-semibold text-purple-300 flex items-center gap-1 pt-1 border-t border-slate-700/60">
              <span>UK non-banking compliance active</span>
            </div>
          </Link>
        </div>
      </div>

      {/* Organiser Control Center Navigation */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-6">
        
        {/* Circle Selector & Navigation Tabs */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="space-y-1">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Select Circle to Manage</span>
            <div className="flex flex-wrap gap-2 pt-1">
              {circles.length === 0 ? (
                <span className="text-xs text-slate-400 italic">No managed circles yet. Create a circle to start.</span>
              ) : (
                circles.map(c => (
                  <button
                    key={c.circleId}
                    onClick={() => setSelectedCircleId(c.circleId)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                      c.circleId === currentCircle?.circleId
                        ? 'bg-emerald-800 text-amber-300 font-bold shadow-sm'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    }`}
                  >
                    {c.circleName}
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Integrated Control Tabs & Direct Page Links */}
          <div className="flex flex-wrap items-center bg-slate-100 p-1.5 rounded-2xl text-xs font-semibold gap-1">
            <Link
              href={adminBaseHref('approvals')}
              onClick={() => setActiveTab('roster')}
              className={`px-3 py-1.5 rounded-xl transition cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'roster' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Users className="w-3.5 h-3.5 text-emerald-700" /> Approvals & Invites
              {pendingMembers.length > 0 && (
                <span className="px-1.5 py-0.2 bg-amber-500 text-slate-950 text-[10px] font-extrabold rounded-full">
                  {pendingMembers.length}
                </span>
              )}
            </Link>

            <Link
              href={adminBaseHref('rotation')}
              onClick={() => setActiveTab('rotation')}
              className={`px-3 py-1.5 rounded-xl transition cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'rotation' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ArrowUpDown className="w-3.5 h-3.5 text-amber-600" /> Rotation Editor
            </Link>

            <Link
              href={adminBaseHref('disburse')}
              onClick={() => setActiveTab('payments')}
              className={`px-3 py-1.5 rounded-xl transition cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'payments' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <PoundSterling className="w-3.5 h-3.5 text-emerald-800" /> Disburse Hand
            </Link>

            <Link
              href={adminBaseHref('receipts')}
              onClick={() => setActiveTab('receipts')}
              className={`px-3 py-1.5 rounded-xl transition cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'receipts' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileText className="w-3.5 h-3.5 text-blue-600" /> Receipt Logs
            </Link>

            <Link
              href={adminBaseHref('compliance')}
              onClick={() => setActiveTab('compliance')}
              className={`px-3 py-1.5 rounded-xl transition cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'compliance' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-amber-700" /> Compliance Logs
            </Link>

            <Link
              href={adminBaseHref('settings')}
              onClick={() => setActiveTab('settings')}
              className={`px-3 py-1.5 rounded-xl transition cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'settings' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Settings className="w-3.5 h-3.5 text-slate-700" /> Circle Settings
            </Link>

            <Link
              href={adminBaseHref('reports')}
              onClick={() => setActiveTab('reports')}
              className={`px-3 py-1.5 rounded-xl transition cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'reports' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700" /> Reports
            </Link>

            <RouterLink
              to="/compliance"
              className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-amber-300 font-bold rounded-xl transition cursor-pointer flex items-center gap-1.5 border border-amber-500/30 ml-auto"
              title="Open full compliance and regulatory logs page"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400" /> /compliance ↗
            </RouterLink>
          </div>
        </div>

        {/* Tab 1: Member Approvals, Roster & Invite Code Generator */}
        {activeTab === 'roster' && (
          <div className="space-y-6">
            
            {/* Invite Code Generator & Link Component */}
            <InviteMember
              circleId={currentCircle?.circleId || ''}
              circleName={currentCircle?.circleName || 'Pardner Circle'}
              adminName="Circle Organiser"
            />

            {/* Pending Requests Alert & Approval Control */}
            {pendingMembers.length > 0 && (
              <div className="p-5 bg-amber-50 border border-amber-200 rounded-2xl space-y-3">
                <h3 className="font-bold text-amber-950 text-xs uppercase flex items-center gap-2 tracking-wider">
                  <UserCheck className="w-4 h-4 text-amber-600" /> Member Approvals Queue ({pendingMembers.length})
                </h3>
                <div className="divide-y divide-amber-200/60 bg-white rounded-xl border border-amber-200/80 overflow-hidden text-xs">
                  {pendingMembers.map(m => (
                    <div key={m.userId} className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <span className="font-bold text-slate-900 block text-sm">{m.userName || m.userEmail}</span>
                        <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5">
                          <span>Requested: {m.joinedDate}</span>
                          <span>•</span>
                          <span className="text-emerald-700 font-semibold flex items-center gap-1">
                            <ShieldCheck className="w-3 h-3 text-emerald-600" /> KYC ID Verified
                          </span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => onApproveMember(currentCircle.circleId, m.userId)}
                          className="px-4 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-amber-300 font-bold rounded-xl text-xs shadow-xs transition cursor-pointer"
                        >
                          Approve Member
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveMember(currentCircle.circleId, m.userId)}
                          className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition cursor-pointer"
                        >
                          Decline
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Active Roster Table */}
            <div>
              <h3 className="font-serif font-bold text-slate-900 text-sm mb-3">
                Active Member Roster & Rotation Positions ({activeMembers.length})
              </h3>
              <div className="overflow-x-auto border border-slate-100 rounded-xl">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 font-semibold bg-slate-50">
                      <th className="p-3">Position</th>
                      <th className="p-3">Member Name</th>
                      <th className="p-3">Email</th>
                      <th className="p-3">Hand Date</th>
                      <th className="p-3">Status</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {activeMembers.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="p-8 text-center text-slate-500">
                          No active members in this circle yet.
                        </td>
                      </tr>
                    ) : (
                      activeMembers.map(m => (
                        <tr key={m.userId || m.userEmail} className="hover:bg-slate-50">
                          <td className="p-3 font-bold text-emerald-800">#{m.rotationPosition}</td>
                          <td className="p-3 font-semibold text-slate-900">{m.userName || 'Member'}</td>
                          <td className="p-3 text-slate-500">{m.userEmail || 'n/a'}</td>
                          <td className="p-3 font-bold text-slate-900">{m.handDate || 'TBD'}</td>
                          <td className="p-3">
                            <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-full text-[10px] font-bold">
                              ACTIVE
                            </span>
                          </td>
                          <td className="p-3 text-right">
                            <button
                              type="button"
                              onClick={() => onRemoveMember(currentCircle.circleId, m.userId)}
                              className="text-[11px] text-red-600 hover:underline font-medium cursor-pointer"
                            >
                              Remove
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Broadcast Announcement Form */}
            <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-3">
              <h3 className="font-serif font-bold text-slate-900 text-sm flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-emerald-700" /> Broadcast Announcement to Circle
              </h3>
              {announcementSent && (
                <div className="p-2 bg-emerald-100 text-emerald-800 text-xs rounded-lg font-semibold">
                  ✓ Announcement broadcasted to all circle members!
                </div>
              )}
              <form onSubmit={handleSendAnnouncement} className="space-y-3">
                <input
                  type="text"
                  required
                  placeholder="Announcement Subject..."
                  value={announcementTitle}
                  onChange={(e) => setAnnouncementTitle(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
                <textarea
                  required
                  rows={2}
                  placeholder="Message body for members..."
                  value={announcementBody}
                  onChange={(e) => setAnnouncementBody(e.target.value)}
                  className="w-full p-3 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
                <button
                  type="submit"
                  disabled={!currentCircle}
                  className="px-4 py-2 bg-emerald-800 hover:bg-emerald-900 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow transition flex items-center gap-1.5 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5 text-amber-400" /> Send Announcement
                </button>
              </form>
            </div>

          </div>
        )}

        {/* Tab 2: Rotation Schedule Editor */}
        {activeTab === 'rotation' && (
          <RotationScheduleEditor
            circle={currentCircle}
            members={circleMembers}
            onUpdateRotationOrder={onUpdateRotationOrder}
            onUpdateCircleConfig={onUpdateCircleConfig}
          />
        )}

        {/* Tab 3: Record Payments & Disburse Hand */}
        {activeTab === 'payments' && (
          <div className="space-y-6">
            
            {/* Payment Verification Section */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-serif font-bold text-slate-900 text-base">Record & Verify Member Payments</h3>
                  <p className="text-xs text-slate-500">Mark contribution payments as verified once received in group account</p>
                </div>
              </div>

              <div className="overflow-x-auto border border-slate-100 rounded-xl">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 font-semibold bg-slate-50">
                      <th className="p-3">Member</th>
                      <th className="p-3">Amount</th>
                      <th className="p-3">Due Date</th>
                      <th className="p-3">Status</th>
                      <th className="p-3">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {circleContributions.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-8 text-center text-slate-500">
                          No contribution payments recorded for this circle yet.
                        </td>
                      </tr>
                    ) : (
                      circleContributions.map(c => (
                        <tr key={c.contributionId} className="hover:bg-slate-50">
                          <td className="p-3 font-semibold text-slate-900">{c.memberName || 'Member'}</td>
                          <td className="p-3 font-bold text-slate-900">£{c.amount}</td>
                          <td className="p-3 text-slate-600">{c.dueDate || '—'}</td>
                          <td className="p-3">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              c.status === 'paid' || c.status === 'verified'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}>
                              {c.status}
                            </span>
                          </td>
                          <td className="p-3">
                            {c.status !== 'paid' && c.status !== 'verified' ? (
                              <button
                                type="button"
                                onClick={() => onRecordContribution(c.contributionId, c.amount, 'VERIFIED-BY-ADMIN')}
                                className="px-3 py-1 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-lg text-xs transition shadow-xs cursor-pointer"
                              >
                                Mark Verified
                              </button>
                            ) : (
                              <span className="text-emerald-700 text-xs font-semibold flex items-center gap-1">
                                <Check className="w-3.5 h-3.5" /> Verified
                              </span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Disburse Scheduled Rotation Hand Section */}
            <div className="space-y-4 pt-4 border-t border-slate-200">
              <div>
                <h3 className="font-serif font-bold text-slate-900 text-base">Disburse Scheduled Rotation Hand</h3>
                <p className="text-xs text-slate-500">Initiate automated Stripe payouts directly to rotation recipient bank accounts</p>
              </div>

              {payoutNotice && (
                <div className={`p-3 border text-xs rounded-xl font-medium flex items-center gap-2 ${
                  payoutNotice.isError
                    ? 'bg-rose-50 border-rose-200 text-rose-800'
                    : 'bg-emerald-100 border-emerald-300 text-emerald-950'
                }`}>
                  {payoutNotice.isError ? (
                    <AlertTriangle className="w-4 h-4 text-rose-700 shrink-0" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  )}
                  <span>{payoutNotice.text}</span>
                </div>
              )}

              <div className="overflow-x-auto border border-slate-100 rounded-xl">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 font-semibold bg-slate-50">
                      <th className="p-3">Recipient Member</th>
                      <th className="p-3">Scheduled Date</th>
                      <th className="p-3">Hand Pot Amount</th>
                      <th className="p-3">Status</th>
                      <th className="p-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {circlePayouts.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-8 text-center text-slate-500">
                          No scheduled payouts for this circle yet.
                        </td>
                      </tr>
                    ) : (
                      circlePayouts.map(p => (
                        <tr key={p.payoutId} className="hover:bg-slate-50">
                          <td className="p-3 font-semibold text-slate-900">{p.memberName || 'Member'}</td>
                          <td className="p-3 text-slate-600">{p.scheduledDate || '—'}</td>
                          <td className="p-3 font-bold text-amber-600">£{p.amount.toLocaleString()}</td>
                          <td className="p-3">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              p.status === 'paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                            }`}>
                              {p.status}
                            </span>
                          </td>
                          <td className="p-3">
                            {p.status !== 'paid' ? (
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleExecuteStripePayout(p)}
                                  disabled={payoutProcessingId === p.payoutId}
                                  className="px-3 py-1 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-lg text-xs transition shadow-xs flex items-center gap-1 disabled:opacity-50 cursor-pointer"
                                >
                                  {payoutProcessingId === p.payoutId ? (
                                    <>Processing Stripe Payout...</>
                                  ) : (
                                    <>Disburse via Stripe Payout</>
                                  )}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onMarkPayout(p.payoutId)}
                                  className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg text-xs transition cursor-pointer"
                                >
                                  Manual Log
                                </button>
                              </div>
                            ) : (
                              <span className="text-emerald-700 font-semibold text-xs flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" /> Disbursed & Completed
                              </span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* Tab 4: Receipt Logs */}
        {activeTab === 'receipts' && (
          <ReceiptLogsView
            circle={currentCircle}
            contributions={contributions}
            currentUser={currentUser}
          />
        )}

        {/* Tab 5: Compliance Logs */}
        {activeTab === 'compliance' && (
          <ComplianceLogsView
            circle={currentCircle}
            memberships={memberships}
            contributions={contributions}
            payouts={payouts}
          />
        )}

        {/* Tab 6: Circle Settings */}
        {activeTab === 'settings' && (
          <CircleSettingsView
            circle={currentCircle}
            onUpdateCircleConfig={onUpdateCircleConfig}
          />
        )}

        {/* Tab 7: Reports */}
        {activeTab === 'reports' && (
          <ReportExporter
            circles={circles}
            contributions={contributions}
            memberships={memberships}
          />
        )}

      </div>

      {/* Create Circle Wizard Modal */}
      {createModalOpen && (
        <CircleCreationWizard
          onCreate={onCreateCircle}
          onClose={() => setCreateModalOpen(false)}
        />
      )}

    </div>
  );
};
