import React, { useState } from 'react';
import { 
  History, 
  CreditCard, 
  TrendingUp, 
  ShieldCheck, 
  ArrowUpRight, 
  ArrowDownLeft, 
  FileText, 
  Search,
  Filter
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { StatCard } from '../../components/app/ui/StatCard';
import { PaymentStatusChip } from '../../components/app/ui/PaymentStatusChip';
import { ReceiptModal } from '../../components/app/ui/ReceiptModal';

export const PaymentHistoryPage: React.FC = () => {
  const { contributions, payouts, circles } = useApp();
  const { userProfile } = useAuth();

  const [statusFilter, setStatusFilter] = useState<'all' | 'successful' | 'pending' | 'failed' | 'refunded'>('all');
  const [receiptModalOpen, setReceiptModalOpen] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState<any>(null);

  // Combine contributions and payouts into unified transactions
  const transactions = [
    ...contributions.map((c) => ({
      id: c.contributionId,
      type: 'contribution' as const,
      circleId: c.circleId,
      amount: c.amount,
      date: c.paidDate || c.dueDate,
      status: c.status,
      reference: c.paymentReference || `PCUK-${c.contributionId.slice(-6).toUpperCase()}`,
    })),
    ...payouts.map((p) => ({
      id: p.payoutId,
      type: 'payout' as const,
      circleId: p.circleId,
      amount: p.amount,
      date: p.completedDate || p.scheduledDate,
      status: p.status,
      reference: p.disbursementReference || `POT-${p.payoutId.slice(-6).toUpperCase()}`,
    })),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const filtered = transactions.filter((t) => {
    if (statusFilter === 'successful') return t.status === 'paid' || t.status === 'completed';
    if (statusFilter === 'pending') return t.status === 'pending' || t.status === 'scheduled';
    if (statusFilter === 'failed') return t.status === 'failed' || t.status === 'overdue';
    if (statusFilter === 'refunded') return t.status === 'refunded';
    return true;
  });

  const handleReceipt = (t: typeof transactions[0]) => {
    const circle = circles.find((c) => c.circleId === t.circleId);
    setSelectedReceipt({
      receiptId: `REC-${t.id.slice(-6).toUpperCase()}`,
      circleName: circle?.circleName || 'Brixton Community Pardner #12',
      memberName: userProfile?.firstName ? `${userProfile.firstName} ${userProfile.lastName || ''}`.trim() : (userProfile?.displayName || 'Member'),
      amount: t.amount,
      date: t.date,
      reference: t.reference,
      status: t.status === 'paid' ? 'Paid' : 'Completed',
      rotationPosition: 4,
    });
    setReceiptModalOpen(true);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Payment & Payout History</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Audited record of all contributions made and hand payouts received.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Total Contributed"
          value="£1,250"
          subtitle="Across active circles"
          icon={CreditCard}
          trend={{ value: '100% on-time', positive: true }}
        />
        <StatCard
          title="Total Payouts Received"
          value="£2,000"
          subtitle="Hand positions disbursed"
          icon={TrendingUp}
        />
        <StatCard
          title="Success Rate"
          value="100%"
          subtitle="Zero failed transactions"
          icon={ShieldCheck}
          highlight={true}
        />
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-3 overflow-x-auto">
        {[
          { key: 'all', label: 'All' },
          { key: 'successful', label: 'Successful' },
          { key: 'pending', label: 'Pending' },
          { key: 'failed', label: 'Failed' },
          { key: 'refunded', label: 'Refunded' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setStatusFilter(tab.key as any)}
            className={`py-2 px-4 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
              statusFilter === tab.key
                ? 'bg-emerald-800 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Transactions Table / List */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="divide-y divide-slate-100">
          {filtered.map((t) => {
            const circle = circles.find((c) => c.circleId === t.circleId);
            const isPayout = t.type === 'payout';

            return (
              <div
                key={t.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/80 transition"
              >
                <div className="flex items-center gap-3.5">
                  <div
                    className={`p-2.5 rounded-xl shrink-0 ${
                      isPayout ? 'bg-amber-100 text-amber-900' : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    {isPayout ? <ArrowDownLeft className="w-5 h-5" /> : <ArrowUpRight className="w-5 h-5" />}
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs sm:text-sm text-slate-900">
                        {isPayout ? 'Hand Payout Disbursed' : 'Circle Contribution'}
                      </span>
                      <PaymentStatusChip status={t.status} size="sm" />
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {circle?.circleName || 'Brixton Community Pardner'} • Date: {t.date} • Ref: {t.reference}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-center">
                  <span
                    className={`text-base font-extrabold ${
                      isPayout ? 'text-emerald-800' : 'text-slate-900'
                    }`}
                  >
                    {isPayout ? `+£${t.amount}` : `-£${t.amount}`}
                  </span>

                  <button
                    onClick={() => handleReceipt(t)}
                    className="py-1.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition flex items-center gap-1 cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5 text-slate-500" />
                    <span>Receipt</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Receipt Modal */}
      <ReceiptModal
        isOpen={receiptModalOpen}
        onClose={() => setReceiptModalOpen(false)}
        receiptData={selectedReceipt}
      />
    </div>
  );
};
