import React, { useState } from 'react';
import { 
  CreditCard, 
  CheckCircle2, 
  Clock, 
  Calendar, 
  FileText, 
  ShieldCheck, 
  Filter,
  AlertCircle,
  Search,
  Download,
  ArrowUpRight
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { StatCard } from '../../components/app/ui/StatCard';
import { PaymentStatusChip } from '../../components/app/ui/PaymentStatusChip';
import { PayModal } from '../../components/app/ui/PayModal';
import { ReceiptModal } from '../../components/app/ui/ReceiptModal';
import { formatDisplayDate } from '../../utils/dateUtils';
import { Contribution } from '../../types';

export const ContributionsPage: React.FC = () => {
  const { contributions, circles, memberships, payContribution } = useApp();
  const { userProfile } = useAuth();

  const [statusFilter, setStatusFilter] = useState<'all' | 'upcoming' | 'paid' | 'overdue'>('all');
  const [selectedCircleId, setSelectedCircleId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [payModalOpen, setPayModalOpen] = useState(false);
  const [receiptModalOpen, setReceiptModalOpen] = useState(false);
  const [activeContribution, setActiveContribution] = useState<Contribution | null>(null);
  const [activeReceipt, setActiveReceipt] = useState<any>(null);

  const memberName = userProfile?.firstName
    ? `${userProfile.firstName} ${userProfile.lastName || ''}`.trim()
    : userProfile?.displayName || 'Member';

  // Filter contributions by circle, status filter tab, and search query
  const filteredContributions = contributions.filter((c) => {
    if (selectedCircleId !== 'all' && c.circleId !== selectedCircleId) return false;
    
    if (statusFilter === 'upcoming' && !(c.status === 'pending' || c.status === 'due_soon')) return false;
    if (statusFilter === 'paid' && !(c.status === 'paid' || c.status === 'verified')) return false;
    if (statusFilter === 'overdue' && c.status !== 'overdue') return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const circle = circles.find(cir => cir.circleId === c.circleId);
      const circleName = circle?.circleName.toLowerCase() || '';
      const ref = (c.paymentReference || '').toLowerCase();
      return circleName.includes(q) || ref.includes(q) || memberName.toLowerCase().includes(q);
    }

    return true;
  });

  const totalPaid = contributions
    .filter((c) => c.status === 'paid' || c.status === 'verified')
    .reduce((acc, curr) => acc + curr.amount, 0);

  const nextPending = contributions.find((c) => c.status === 'pending' || c.status === 'due_soon' || c.status === 'overdue') || contributions[0];

  const handlePay = (c: Contribution) => {
    setActiveContribution(c);
    setPayModalOpen(true);
  };

  const handleViewReceipt = (c: Contribution) => {
    const circle = circles.find((cir) => cir.circleId === c.circleId);
    const safeId = c.contributionId || 'unknown';
    setActiveReceipt({
      receiptId: `REC-${safeId.slice(-6).toUpperCase()}`,
      circleName: circle?.circleName || 'Community Pardner Circle',
      memberName: memberName,
      amount: c.amount,
      date: c.paidDate || c.dueDate || null,
      reference: c.paymentReference || `PCUK-${safeId.slice(-6).toUpperCase()}`,
      status: c.status === 'paid' || c.status === 'verified' ? 'Paid' : 'Recorded',
      rotationPosition: undefined,
    });
    setReceiptModalOpen(true);
  };

  const settledCount = contributions.filter((c) => c.status === 'paid' || c.status === 'verified').length;

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Contribution Tracker</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Non-custodial records of contribution schedules, verification statuses, and digital receipts.
          </p>
        </div>

        {nextPending && (
          <button
            onClick={() => handlePay(nextPending)}
            className="py-2.5 px-5 bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-2 self-start sm:self-auto cursor-pointer"
          >
            <CreditCard className="w-4 h-4" />
            <span>Pay Next Contribution</span>
          </button>
        )}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Total Contributed"
          value={`£${totalPaid.toLocaleString()}`}
          subtitle={contributions.length > 0 ? `${settledCount} of ${contributions.length} settled` : 'No contributions recorded yet'}
          icon={CreditCard}
          trend={contributions.length > 0 ? { value: 'Verified Ledger', positive: true } : undefined}
        />
        <StatCard
          title="Active Circles"
          value={`${circles.length}`}
          subtitle={circles[0]?.circleName || 'Join or create a circle'}
          icon={Clock}
        />
        <StatCard
          title="Next Contribution Due"
          value={nextPending ? `£${nextPending.amount}` : '£0'}
          subtitle={
            nextPending
              ? `${formatDisplayDate(nextPending.dueDate)} • ${
                  circles.find((cir) => cir.circleId === nextPending.circleId)?.circleName || 'Active Circle'
                }`
              : 'No contribution due'
          }
          icon={Calendar}
          highlight={true}
          onClick={() => nextPending && handlePay(nextPending)}
        />
      </div>

      {/* Contribution Table Card */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xs overflow-hidden">
        {/* Filter Toolbar */}
        <div className="p-5 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Status Filter Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {[
              { id: 'all', label: 'All Contributions' },
              { id: 'upcoming', label: 'Upcoming' },
              { id: 'paid', label: 'Paid & Verified' },
              { id: 'overdue', label: 'Overdue' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setStatusFilter(tab.id as any)}
                className={`py-2 px-3.5 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                  statusFilter === tab.id
                    ? 'bg-emerald-800 text-white shadow-xs'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200/80'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Search */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search reference or circle..."
                className="pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            {/* Circle Select */}
            <select
              value={selectedCircleId}
              onChange={(e) => setSelectedCircleId(e.target.value)}
              className="py-1.5 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-emerald-600 cursor-pointer"
            >
              <option value="all">All Circles</option>
              {circles.map((c) => (
                <option key={c.circleId} value={c.circleId}>
                  {c.circleName}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Table Content */}
        {filteredContributions.length === 0 ? (
          <div className="p-12 text-center text-slate-500 space-y-2">
            <CreditCard className="w-8 h-8 mx-auto text-slate-300" />
            <p className="text-sm font-semibold">No contributions matching this filter.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/80 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-100">
                <tr>
                  <th className="py-3.5 px-6">Member</th>
                  <th className="py-3.5 px-4">Circle</th>
                  <th className="py-3.5 px-4">Amount</th>
                  <th className="py-3.5 px-4">Due Date</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Payment Date</th>
                  <th className="py-3.5 px-6 text-right">Receipt / Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {filteredContributions.map((item) => {
                  const circle = circles.find((c) => c.circleId === item.circleId);
                  const membership = memberships.find((m) => m.circleId === item.circleId && m.userId === item.memberId);
                  const isPaid = item.status === 'paid' || item.status === 'verified';

                  return (
                    <tr key={item.contributionId} className="hover:bg-slate-50/60 transition">
                      {/* Member */}
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-[11px] flex items-center justify-center shrink-0">
                            {memberName.charAt(0)}
                          </div>
                          <div>
                            <span className="font-bold text-slate-900 block">{item.memberName || memberName}</span>
                            <span className="text-[10px] text-slate-400 font-mono">
                              {membership?.rotationPosition ? `Pos #${membership.rotationPosition}` : 'Member'}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Circle */}
                      <td className="py-4 px-4 font-bold text-slate-900">
                        {circle?.circleName || 'Community Savings Circle'}
                      </td>

                      {/* Amount */}
                      <td className="py-4 px-4 font-extrabold text-slate-900 text-sm">
                        £{item.amount}
                      </td>

                      {/* Due Date */}
                      <td className="py-4 px-4 text-slate-600 font-semibold">
                        {formatDisplayDate(item.dueDate)}
                      </td>

                      {/* Status */}
                      <td className="py-4 px-4">
                        <PaymentStatusChip status={item.status} size="sm" />
                      </td>

                      {/* Payment Date */}
                      <td className="py-4 px-4 text-slate-500">
                        {item.paidDate ? formatDisplayDate(item.paidDate) : '—'}
                      </td>

                      {/* Receipt / Action */}
                      <td className="py-4 px-6 text-right">
                        {isPaid ? (
                          <button
                            onClick={() => handleViewReceipt(item)}
                            className="py-1.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <FileText className="w-3.5 h-3.5 text-emerald-700" />
                            <span>Receipt</span>
                          </button>
                        ) : (
                          <button
                            onClick={() => handlePay(item)}
                            className="py-1.5 px-3.5 bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition cursor-pointer"
                          >
                            Pay Now
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pay Modal */}
      <PayModal
        isOpen={payModalOpen}
        onClose={() => setPayModalOpen(false)}
        contribution={activeContribution}
        onPaymentSuccess={async (id, method, ref) => {
          await payContribution(id, method, ref);
        }}
      />

      {/* Receipt Modal */}
      <ReceiptModal
        isOpen={receiptModalOpen}
        onClose={() => setReceiptModalOpen(false)}
        receiptData={activeReceipt}
      />
    </div>
  );
};

export default ContributionsPage;
