import React, { useState } from 'react';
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
  Award
} from 'lucide-react';
import { Circle, Membership, Contribution, Payout, AppNotification } from '../../types';
import { CircleCreationWizard } from '../circles/CircleCreationWizard';
import { ReportExporter } from '../common/ReportExporter';
import { DisclaimerBanner } from '../common/DisclaimerBanner';
import { createStripePayout, sendStripeWebhookEvent } from '../../lib/stripeService';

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
}) => {
  const [activeTab, setActiveTab] = useState<'circles' | 'contributions' | 'payouts' | 'reports'>('circles');
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [selectedCircleId, setSelectedCircleId] = useState<string>(circles[0]?.circleId || '');

  // Announcement state
  const [announcementTitle, setAnnouncementTitle] = useState('');
  const [announcementBody, setAnnouncementBody] = useState('');
  const [announcementSent, setAnnouncementSent] = useState(false);

  // Stripe payout state
  const [payoutProcessingId, setPayoutProcessingId] = useState<string | null>(null);
  const [payoutNotice, setPayoutNotice] = useState<string | null>(null);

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
      setPayoutNotice(`Stripe Payout ${res.payoutId} (£${res.amount} GBP) successfully processed for ${payout.memberName || 'Recipient'}.`);
    } catch (err: any) {
      alert(`Stripe Payout Error: ${err.message}`);
    } finally {
      setPayoutProcessingId(null);
    }
  };

  // Selected circle
  const currentCircle = circles.find(c => c.circleId === selectedCircleId) || circles[0];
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
    if (!announcementTitle.trim() || !announcementBody.trim()) return;
    onSendAnnouncement(currentCircle.circleId, announcementTitle, announcementBody);
    setAnnouncementSent(true);
    setAnnouncementTitle('');
    setAnnouncementBody('');
    setTimeout(() => setAnnouncementSent(false), 3000);
  };

  return (
    <div className="space-y-8 pb-12">
      
      {/* Header */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6 border border-slate-800">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-500/20 text-amber-300 rounded-full font-semibold text-xs border border-amber-400/30">
            <ShieldCheck className="w-4 h-4 text-amber-400" /> Circle Administrator Portal
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white">
            Organiser Dashboard
          </h1>
          <p className="text-slate-300 text-xs sm:text-sm max-w-xl">
            Manage circle memberships, verify member contribution payments, disburse hand payouts, and export audit records.
          </p>
        </div>

        <button
          onClick={() => setCreateModalOpen(true)}
          className="px-6 py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg transition flex items-center gap-2 self-start md:self-auto"
        >
          <PlusCircle className="w-4 h-4" /> Create New Circle
        </button>
      </div>

      <DisclaimerBanner compact />

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Managed Circles</span>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-serif font-bold text-slate-900">{circles.length}</span>
            <div className="p-2.5 bg-emerald-100 text-emerald-800 rounded-xl"><Users className="w-5 h-5" /></div>
          </div>
          <span className="text-[11px] text-emerald-700 font-medium block">All circles active</span>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Total Members</span>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-serif font-bold text-slate-900">{totalMembers}</span>
            <div className="p-2.5 bg-blue-100 text-blue-800 rounded-xl"><ShieldCheck className="w-5 h-5" /></div>
          </div>
          <span className="text-[11px] text-slate-500 font-medium block">Across all circles</span>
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

      {/* Circle Selector & Tabs */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-6">
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="space-y-1">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Select Active Circle</span>
            <div className="flex flex-wrap gap-2 pt-1">
              {circles.map(c => (
                <button
                  key={c.circleId}
                  onClick={() => setSelectedCircleId(c.circleId)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                    c.circleId === currentCircle?.circleId
                      ? 'bg-emerald-800 text-amber-300 font-bold shadow-sm'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  {c.circleName}
                </button>
              ))}
            </div>
          </div>

          <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-semibold">
            <button
              onClick={() => setActiveTab('circles')}
              className={`px-3 py-1.5 rounded-lg transition ${
                activeTab === 'circles' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Roster & Approval
            </button>
            <button
              onClick={() => setActiveTab('contributions')}
              className={`px-3 py-1.5 rounded-lg transition ${
                activeTab === 'contributions' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Record Payments
            </button>
            <button
              onClick={() => setActiveTab('payouts')}
              className={`px-3 py-1.5 rounded-lg transition ${
                activeTab === 'payouts' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Disburse Hand
            </button>
            <button
              onClick={() => setActiveTab('reports')}
              className={`px-3 py-1.5 rounded-lg transition ${
                activeTab === 'reports' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Reports & CSV
            </button>
          </div>
        </div>

        {/* Tab 1: Roster & Pending Approval */}
        {activeTab === 'circles' && (
          <div className="space-y-6">
            
            {/* Pending Requests Alert */}
            {pendingMembers.length > 0 && (
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl space-y-3">
                <h3 className="font-bold text-amber-950 text-xs uppercase flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-amber-600" /> Pending Join Approvals ({pendingMembers.length})
                </h3>
                <div className="divide-y divide-amber-200/60 bg-white rounded-xl border border-amber-200/80 overflow-hidden text-xs">
                  {pendingMembers.map(m => (
                    <div key={m.userId} className="p-3 flex items-center justify-between">
                      <div>
                        <span className="font-bold text-slate-900 block">{m.userName || m.userEmail}</span>
                        <span className="text-[11px] text-slate-500">Requested: {m.joinedDate}</span>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => onApproveMember(currentCircle.circleId, m.userId)}
                          className="px-3 py-1 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-lg text-xs"
                        >
                          Approve Member
                        </button>
                        <button
                          onClick={() => onRemoveMember(currentCircle.circleId, m.userId)}
                          className="px-3 py-1 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold rounded-lg text-xs"
                        >
                          Decline
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Roster Table */}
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
                    {activeMembers.map(m => (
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
                            onClick={() => onRemoveMember(currentCircle.circleId, m.userId)}
                            className="text-[11px] text-red-600 hover:underline font-medium"
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))}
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
                  className="px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs rounded-xl shadow transition flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5 text-amber-400" /> Send Announcement
                </button>
              </form>
            </div>

          </div>
        )}

        {/* Tab 2: Record Payments */}
        {activeTab === 'contributions' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-serif font-bold text-slate-900 text-base">Record & Verify Payments</h3>
                <p className="text-xs text-slate-500">Mark contribution payments as verified once received in your group bank account</p>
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
                  {circleContributions.map(c => (
                    <tr key={c.contributionId} className="hover:bg-slate-50">
                      <td className="p-3 font-semibold text-slate-900">{c.memberName || 'Member'}</td>
                      <td className="p-3 font-bold text-slate-900">£{c.amount}</td>
                      <td className="p-3 text-slate-600">{c.dueDate}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          c.status === 'paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {c.status}
                        </span>
                      </td>
                      <td className="p-3">
                        {c.status !== 'paid' ? (
                          <button
                            onClick={() => onRecordContribution(c.contributionId, c.amount, 'VERIFIED-BY-ADMIN')}
                            className="px-3 py-1 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-lg text-xs transition shadow-xs"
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
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 3: Disburse Hand */}
        {activeTab === 'payouts' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-serif font-bold text-slate-900 text-base">Disburse Scheduled Rotation Hand</h3>
                <p className="text-xs text-slate-500">Initiate automated Stripe payouts directly to rotation recipient bank accounts</p>
              </div>
            </div>

            {payoutNotice && (
              <div className="p-3 bg-emerald-100 border border-emerald-300 text-emerald-950 text-xs rounded-xl font-medium flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" /> {payoutNotice}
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
                  {circlePayouts.map(p => (
                    <tr key={p.payoutId} className="hover:bg-slate-50">
                      <td className="p-3 font-semibold text-slate-900">{p.memberName || 'Member'}</td>
                      <td className="p-3 text-slate-600">{p.scheduledDate}</td>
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
                              onClick={() => handleExecuteStripePayout(p)}
                              disabled={payoutProcessingId === p.payoutId}
                              className="px-3 py-1 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-lg text-xs transition shadow-xs flex items-center gap-1 disabled:opacity-50"
                            >
                              {payoutProcessingId === p.payoutId ? (
                                <>Processing Stripe Payout...</>
                              ) : (
                                <>Disburse via Stripe Payout</>
                              )}
                            </button>
                            <button
                              onClick={() => onMarkPayout(p.payoutId)}
                              className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg text-xs transition"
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
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 4: Reports */}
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
