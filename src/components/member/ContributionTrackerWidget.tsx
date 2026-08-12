import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  ShieldCheck,
  Search,
  Check,
  FileText,
  Filter,
  Eye,
  Sparkles,
  Info,
  ChevronRight,
  UserCheck,
} from 'lucide-react';
import { Contribution, ContributionStatus, Circle } from '../../types';

interface Props {
  contributions: Contribution[];
  circle?: Circle;
  currentUserId?: string;
  onRecordContribution?: (contributionId: string, amount: number, reference: string) => void;
  className?: string;
}

export const ContributionTrackerWidget: React.FC<Props> = ({
  contributions,
  circle,
  currentUserId,
  onRecordContribution,
  className = '',
}) => {
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<ContributionStatus | 'all'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedContribution, setSelectedContribution] = useState<Contribution | null>(null);

  // Filter contributions for current circle if provided
  const circleContributions = circle
    ? contributions.filter((c) => c.circleId === circle.circleId)
    : contributions;

  // Compute counts for each status
  const countPaid = circleContributions.filter((c) => c.status === 'paid').length;
  const countPending = circleContributions.filter((c) => c.status === 'pending').length;
  const countLate = circleContributions.filter((c) => c.status === 'late' || c.status === 'overdue').length;
  const countVerified = circleContributions.filter((c) => c.status === 'verified').length;

  const totalCollected = circleContributions
    .filter((c) => c.status === 'paid' || c.status === 'verified')
    .reduce((sum, c) => sum + c.amount, 0);

  // Filtered list
  const filteredList = circleContributions.filter((c) => {
    // Status filter
    if (selectedStatusFilter !== 'all') {
      if (selectedStatusFilter === 'late') {
        if (c.status !== 'late' && c.status !== 'overdue') return false;
      } else if (c.status !== selectedStatusFilter) {
        return false;
      }
    }
    // Search filter
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      const name = (c.memberName || '').toLowerCase();
      const ref = (c.paymentReference || '').toLowerCase();
      const notes = (c.notes || '').toLowerCase();
      return name.includes(term) || ref.includes(term) || notes.includes(term);
    }
    return true;
  });

  const getStatusBadge = (status: ContributionStatus) => {
    switch (status) {
      case 'verified':
        return (
          <span className="px-2.5 py-1 bg-emerald-100 text-emerald-900 border border-emerald-300 rounded-full text-[10px] font-extrabold uppercase tracking-wide flex items-center gap-1 shrink-0">
            <ShieldCheck className="w-3 h-3 text-emerald-700" /> Verified
          </span>
        );
      case 'paid':
        return (
          <span className="px-2.5 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-full text-[10px] font-bold uppercase tracking-wide flex items-center gap-1 shrink-0">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Paid
          </span>
        );
      case 'pending':
        return (
          <span className="px-2.5 py-1 bg-amber-100 text-amber-900 border border-amber-300 rounded-full text-[10px] font-bold uppercase tracking-wide flex items-center gap-1 shrink-0">
            <Clock className="w-3 h-3 text-amber-700" /> Pending
          </span>
        );
      case 'late':
      case 'overdue':
        return (
          <span className="px-2.5 py-1 bg-rose-100 text-rose-900 border border-rose-300 rounded-full text-[10px] font-bold uppercase tracking-wide flex items-center gap-1 shrink-0">
            <AlertTriangle className="w-3 h-3 text-rose-700" /> Late
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className={`bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6 ${className}`}>
      
      {/* Widget Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 bg-emerald-800 text-amber-300 rounded-full text-[11px] font-extrabold uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" /> Shared Ledger Visibility
            </span>
          </div>
          <h3 className="font-serif font-bold text-xl text-slate-900 pt-1">
            Contribution Status
          </h3>
          <p className="text-slate-500 text-xs sm:text-sm">
            Clear, shared visibility of every member's payment status.
          </p>
        </div>

        {/* Total Collected Stat */}
        <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 flex items-center gap-3 shrink-0">
          <div className="p-2 bg-emerald-100 text-emerald-900 rounded-xl font-bold">
            <ShieldCheck className="w-5 h-5 text-emerald-800" />
          </div>
          <div>
            <span className="text-[10px] text-slate-500 uppercase font-semibold block">Total Pot Collected</span>
            <span className="font-serif font-bold text-lg text-emerald-900">
              £{totalCollected.toLocaleString()}
            </span>
            <span className="text-[10px] text-slate-400 block font-medium">
              {countVerified + countPaid} of {circleContributions.length} Payments Complete
            </span>
          </div>
        </div>
      </div>

      {/* 4 STATUS METRIC BUTTONS / CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        
        {/* Paid Card */}
        <button
          type="button"
          onClick={() => setSelectedStatusFilter(selectedStatusFilter === 'paid' ? 'all' : 'paid')}
          className={`p-4 rounded-2xl border transition text-left cursor-pointer ${
            selectedStatusFilter === 'paid'
              ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-500/30'
              : 'bg-white border-slate-200 hover:border-emerald-300'
          }`}
        >
          <div className="flex items-center justify-between text-emerald-700 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-900">Paid</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-serif font-bold text-slate-900">{countPaid}</div>
          <span className="text-[11px] text-slate-500 font-medium block mt-0.5">
            On-time contributions
          </span>
        </button>

        {/* Pending Card */}
        <button
          type="button"
          onClick={() => setSelectedStatusFilter(selectedStatusFilter === 'pending' ? 'all' : 'pending')}
          className={`p-4 rounded-2xl border transition text-left cursor-pointer ${
            selectedStatusFilter === 'pending'
              ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-500/30'
              : 'bg-white border-slate-200 hover:border-amber-300'
          }`}
        >
          <div className="flex items-center justify-between text-amber-700 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-900">Pending</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-serif font-bold text-slate-900">{countPending}</div>
          <span className="text-[11px] text-slate-500 font-medium block mt-0.5">
            Awaiting deposit
          </span>
        </button>

        {/* Late Card */}
        <button
          type="button"
          onClick={() => setSelectedStatusFilter(selectedStatusFilter === 'late' ? 'all' : 'late')}
          className={`p-4 rounded-2xl border transition text-left cursor-pointer ${
            selectedStatusFilter === 'late'
              ? 'bg-rose-50 border-rose-500 ring-2 ring-rose-500/30'
              : 'bg-white border-slate-200 hover:border-rose-300'
          }`}
        >
          <div className="flex items-center justify-between text-rose-700 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-900">Late</span>
            <AlertTriangle className="w-4 h-4 text-rose-600" />
          </div>
          <div className="text-2xl font-serif font-bold text-slate-900">{countLate}</div>
          <span className="text-[11px] text-slate-500 font-medium block mt-0.5">
            Grace period active
          </span>
        </button>

        {/* Verified Card */}
        <button
          type="button"
          onClick={() => setSelectedStatusFilter(selectedStatusFilter === 'verified' ? 'all' : 'verified')}
          className={`p-4 rounded-2xl border transition text-left cursor-pointer ${
            selectedStatusFilter === 'verified'
              ? 'bg-emerald-100/70 border-emerald-600 ring-2 ring-emerald-600/30'
              : 'bg-white border-slate-200 hover:border-emerald-400'
          }`}
        >
          <div className="flex items-center justify-between text-emerald-900 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-950">Verified</span>
            <ShieldCheck className="w-4 h-4 text-emerald-700" />
          </div>
          <div className="text-2xl font-serif font-bold text-slate-900">{countVerified}</div>
          <span className="text-[11px] text-slate-500 font-medium block mt-0.5">
            Organiser & Bank Verified
          </span>
        </button>

      </div>

      {/* FILTER TABS & SEARCH */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs pt-1">
        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
          {(['all', 'paid', 'pending', 'late', 'verified'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setSelectedStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg font-bold capitalize transition cursor-pointer ${
                selectedStatusFilter === st
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {st === 'all' ? `All (${circleContributions.length})` : st}
            </button>
          ))}
        </div>

        {/* Search Bar */}
        <div className="relative min-w-[200px]">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search member or ref..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-700"
          />
        </div>
      </div>

      {/* MEMBER PAYMENT STATUS MATRIX TABLE */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-bold uppercase text-[10px] tracking-wider">
              <th className="p-3.5">Member Name</th>
              <th className="p-3.5">Amount</th>
              <th className="p-3.5">Due Date</th>
              <th className="p-3.5">Payment Ref / Notes</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5 text-right">Action / Audit</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700">
            {filteredList.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-slate-400 text-xs">
                  No member contributions matched your selected filter.
                </td>
              </tr>
            ) : (
              filteredList.map((c) => {
                const isMe = c.memberId === currentUserId;
                return (
                  <tr
                    key={c.contributionId}
                    className={`hover:bg-slate-50 transition ${
                      isMe ? 'bg-amber-50/40' : ''
                    }`}
                  >
                    {/* Member Name */}
                    <td className="p-3.5 font-bold text-slate-900 flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-slate-800 text-amber-300 font-bold text-[11px] flex items-center justify-center shrink-0">
                        {(c.memberName || 'M')[0]}
                      </div>
                      <div>
                        <span>{c.memberName || 'Circle Member'}</span>
                        {isMe && (
                          <span className="ml-1.5 text-[9px] bg-amber-200 text-amber-950 font-extrabold px-1.5 py-0.2 rounded">
                            YOU
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Amount */}
                    <td className="p-3.5 font-bold text-slate-900">
                      £{c.amount}
                    </td>

                    {/* Due Date */}
                    <td className="p-3.5 text-slate-600 font-medium">
                      {c.dueDate}
                    </td>

                    {/* Reference / Notes */}
                    <td className="p-3.5 font-mono text-[11px] text-slate-500">
                      {c.paymentReference ? (
                        <span className="text-emerald-900 font-semibold">{c.paymentReference}</span>
                      ) : (
                        <span className="text-slate-400 italic">{c.notes || 'No reference'}</span>
                      )}
                    </td>

                    {/* Status Badge */}
                    <td className="p-3.5">
                      {getStatusBadge(c.status)}
                    </td>

                    {/* Action */}
                    <td className="p-3.5 text-right">
                      {(c.status === 'paid' || c.status === 'pending') && onRecordContribution && (
                        <button
                          type="button"
                          onClick={() =>
                            onRecordContribution(
                              c.contributionId,
                              c.amount,
                              `VERIFIED-${Date.now().toString().slice(-6)}`
                            )
                          }
                          className="px-2.5 py-1 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-lg text-[10px] transition inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Check className="w-3 h-3 text-amber-300" /> Verify Payment
                        </button>
                      )}
                      {(c.status === 'verified') && (
                        <span className="text-[10px] text-emerald-800 font-bold flex items-center justify-end gap-1">
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" /> Audit Logged
                        </span>
                      )}
                      {(c.status === 'late' || c.status === 'overdue') && (
                        <span className="text-[10px] text-rose-700 font-bold flex items-center justify-end gap-1">
                          <AlertTriangle className="w-3.5 h-3.5 text-rose-600" /> Reminder Sent
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Shared Visibility Guarantee Notice */}
      <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs text-slate-600 flex items-start gap-3">
        <Info className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <span className="font-bold text-slate-900">Shared Transparency Principles</span>
          <p className="text-slate-500 text-[11px] leading-relaxed">
            All members of <strong className="text-slate-900">{circle?.circleName || 'this Pardner Circle'}</strong> have equal, shared visibility into contribution statuses. Verified receipts and bank references build mutual trust and eliminate disputes.
          </p>
        </div>
      </div>

    </div>
  );
};
