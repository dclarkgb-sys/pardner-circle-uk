import React, { useState } from 'react';
import { 
  CreditCard, 
  CheckCircle2, 
  Clock, 
  Calendar, 
  FileText, 
  DollarSign, 
  ShieldCheck, 
  ArrowUpRight,
  Filter
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { StatCard } from '../../components/app/ui/StatCard';
import { PaymentStatusChip } from '../../components/app/ui/PaymentStatusChip';
import { PayModal } from '../../components/app/ui/PayModal';
import { ReceiptModal } from '../../components/app/ui/ReceiptModal';
import { Contribution } from '../../types';

export const ContributionsPage: React.FC = () => {
  const { contributions, circles, payContribution } = useApp();
  const { userProfile } = useAuth();

  const [selectedCircleId, setSelectedCircleId] = useState<string>('all');
  const [payModalOpen, setPayModalOpen] = useState(false);
  const [receiptModalOpen, setReceiptModalOpen] = useState(false);
  const [activeContribution, setActiveContribution] = useState<Contribution | null>(null);
  const [activeReceipt, setActiveReceipt] = useState<any>(null);

  const filteredContributions = selectedCircleId === 'all'
    ? contributions
    : contributions.filter((c) => c.circleId === selectedCircleId);

  const totalPaid = contributions
    .filter((c) => c.status === 'paid')
    .reduce((acc, curr) => acc + curr.amount, 0);

  const nextPending = contributions.find((c) => c.status === 'pending' || c.status === 'overdue') || contributions[0];

  const handlePay = (c: Contribution) => {
    setActiveContribution(c);
    setPayModalOpen(true);
  };

  const handleViewReceipt = (c: Contribution) => {
    const circle = circles.find((cir) => cir.circleId === c.circleId);
    setActiveReceipt({
      receiptId: `REC-${c.contributionId.slice(-6).toUpperCase()}`,
      circleName: circle?.circleName || 'Brixton Community Pardner #12',
      memberName: userProfile?.firstName ? `${userProfile.firstName} ${userProfile.lastName}` : 'Marcus Campbell',
      amount: c.amount,
      date: c.paidDate || new Date().toISOString().slice(0, 10),
      reference: c.paymentReference || `PCUK-${Math.floor(100000 + Math.random() * 900000)}`,
      status: 'Paid',
      rotationPosition: 4,
    });
    setReceiptModalOpen(true);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Contributions & Payments</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Track round contributions, download receipts, and manage scheduled payments.
          </p>
        </div>

        <button
          onClick={() => handlePay(nextPending)}
          className="py-2.5 px-5 bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-2 self-start sm:self-auto cursor-pointer"
        >
          <CreditCard className="w-4 h-4" />
          <span>Pay Next Contribution</span>
        </button>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Total Contributed"
          value={`£${totalPaid || 1250}`}
          subtitle="100% on-time completion record"
          icon={CreditCard}
          trend={{ value: '100% Reliability', positive: true }}
        />
        <StatCard
          title="Current Circle Progress"
          value="80%"
          subtitle="8 of 10 rounds completed"
          icon={Clock}
        />
        <StatCard
          title="Next Payment Due"
          value="£50"
          subtitle="Friday • Brixton Circle #12"
          icon={Calendar}
          highlight={true}
          onClick={() => handlePay(nextPending)}
        />
      </div>

      {/* Visual Contribution Cycle Timeline */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-2xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Current Cycle Contribution Timeline</h3>
            <p className="text-xs text-slate-500">Brixton Community Circle • Round 5 of 10 in progress</p>
          </div>
          <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
            80% Contributed
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2">
          {[
            { label: 'Week 1', status: 'completed', date: '01 Aug', amount: '£50' },
            { label: 'Week 2', status: 'completed', date: '08 Aug', amount: '£50' },
            { label: 'Week 3', status: 'completed', date: '15 Aug', amount: '£50' },
            { label: 'Week 4', status: 'completed', date: '22 Aug', amount: '£50' },
            { label: 'Week 5', status: 'pending', date: 'This Friday', amount: '£50' },
          ].map((step, i) => (
            <div
              key={i}
              className={`p-3.5 rounded-2xl border transition ${
                step.status === 'completed'
                  ? 'bg-emerald-50/70 border-emerald-200 text-slate-900'
                  : 'bg-amber-50/70 border-amber-300 ring-2 ring-amber-400/30'
              }`}
            >
              <div className="flex items-center justify-between gap-1 mb-1">
                <span className="text-xs font-extrabold">{step.label}</span>
                {step.status === 'completed' ? (
                  <span className="text-emerald-700 font-bold text-xs">✓ Done</span>
                ) : (
                  <span className="text-amber-700 font-bold text-xs">○ Due</span>
                )}
              </div>
              <p className="text-sm font-extrabold text-slate-900">{step.amount}</p>
              <span className="text-[10px] text-slate-500 font-medium">{step.date}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Contribution Schedule Table / List */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">Contribution Schedule & History</h3>
            <p className="text-xs text-slate-500">Official non-custodial records of all circle contributions</p>
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <select
              value={selectedCircleId}
              onChange={(e) => setSelectedCircleId(e.target.value)}
              className="py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-emerald-600"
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

        <div className="divide-y divide-slate-100">
          {filteredContributions.map((item, idx) => {
            const circle = circles.find((c) => c.circleId === item.circleId);
            return (
              <div
                key={item.contributionId}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/80 transition"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs flex items-center justify-center shrink-0">
                    #{idx + 1}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs sm:text-sm text-slate-900">
                        {circle?.circleName || 'Community Pardner Circle'}
                      </span>
                      <PaymentStatusChip status={item.status} size="sm" />
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5">
                      <span>Due: {item.dueDate}</span>
                      {item.paidDate && <span>• Paid: {item.paidDate}</span>}
                      {item.paymentReference && (
                        <span className="font-mono text-slate-600 font-medium">
                          • Ref: {item.paymentReference}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-center">
                  <span className="text-base font-extrabold text-slate-900">£{item.amount}</span>
                  {item.status === 'paid' ? (
                    <button
                      onClick={() => handleViewReceipt(item)}
                      className="py-1.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition flex items-center gap-1.5 cursor-pointer"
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
                </div>
              </div>
            );
          })}
        </div>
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
