import React, { useState } from 'react';
import {
  ShieldCheck,
  FileCheck,
  CheckCircle2,
  Clock,
  AlertCircle,
  Download,
  Filter,
  Search,
  Lock,
  Sparkles,
  Info,
  UserCheck,
  PoundSterling,
} from 'lucide-react';
import { Circle, Membership, Contribution, Payout } from '../../types';

interface Props {
  circle?: Circle;
  memberships: Membership[];
  contributions: Contribution[];
  payouts: Payout[];
}

interface ComplianceEvent {
  id: string;
  timestamp: string;
  category: 'KYC_AML' | 'MEMBER_APPROVAL' | 'PAYMENT_AUDIT' | 'PAYOUT_DISBURSAL' | 'AGREEMENT';
  title: string;
  details: string;
  severity: 'info' | 'verified' | 'warning';
  actor: string;
}

export const ComplianceLogsView: React.FC<Props> = ({
  circle,
  memberships,
  contributions,
  payouts,
}) => {
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Sample or derived compliance audit events
  const defaultEvents: ComplianceEvent[] = [
    {
      id: 'cmp_101',
      timestamp: '2026-08-03 14:22:10',
      category: 'KYC_AML',
      title: 'Organiser Identity & UK AML Check Verified',
      details: 'Aisha Okonkwo verified via UK Passport & Proof of Address.',
      severity: 'verified',
      actor: 'Organiser System',
    },
    {
      id: 'cmp_102',
      timestamp: '2026-08-02 09:15:00',
      category: 'MEMBER_APPROVAL',
      title: 'Marcus Campbell Approved & Signed Circle Agreement',
      details: 'Signed Pardner Circle UK Constitution v2026.1 digitally.',
      severity: 'verified',
      actor: 'Organiser System',
    },
    {
      id: 'cmp_103',
      timestamp: '2026-08-01 18:30:45',
      category: 'PAYMENT_AUDIT',
      title: 'Contribution Ledger Audit Completed',
      details: '£1,000 total contributions reconciled against bank statement.',
      severity: 'verified',
      actor: 'Stripe Ledger Engine',
    },
    {
      id: 'cmp_104',
      timestamp: '2026-07-31 11:05:12',
      category: 'PAYOUT_DISBURSAL',
      title: 'Stripe Payout Authorized for Member Hand',
      details: 'Payout ref po_881920 processed to verified UK bank account.',
      severity: 'verified',
      actor: 'Stripe Payout API',
    },
    {
      id: 'cmp_105',
      timestamp: '2026-07-28 16:40:00',
      category: 'AGREEMENT',
      title: 'Circle Rotation Rules Locked',
      details: 'Clear fixed order rotation locked with 5 members.',
      severity: 'info',
      actor: 'Organiser Admin',
    },
  ];

  const filteredEvents = defaultEvents.filter((e) => {
    if (filterCategory !== 'all' && e.category !== filterCategory) return false;
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      return (
        e.title.toLowerCase().includes(term) ||
        e.details.toLowerCase().includes(term) ||
        e.actor.toLowerCase().includes(term)
      );
    }
    return true;
  });

  const handleExportCSV = () => {
    const headers = ['Event ID', 'Timestamp', 'Category', 'Title', 'Details', 'Actor'];
    const rows = filteredEvents.map((e) => [
      e.id,
      e.timestamp,
      e.category,
      `"${e.title.replace(/"/g, '""')}"`,
      `"${e.details.replace(/"/g, '""')}"`,
      e.actor,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Compliance_Audit_Log_${circle?.circleId || 'PCUK'}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <span className="px-3 py-1 bg-amber-100 text-amber-900 rounded-full text-[11px] font-extrabold uppercase tracking-wide inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-700" /> Compliance & Governance
          </span>
          <h3 className="font-serif font-bold text-xl text-slate-900 pt-1">
            Circle Compliance & Audit Trail Logs
          </h3>
          <p className="text-slate-500 text-xs">
            Immutable log of member approvals, KYC verifications, payment reconciliations, and disburser actions.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCSV}
          className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-amber-400 font-bold text-xs rounded-xl shadow-sm transition flex items-center gap-1.5 cursor-pointer shrink-0"
        >
          <Download className="w-4 h-4 text-amber-400" /> Export Compliance CSV
        </button>
      </div>

      {/* Verification Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 flex items-center gap-3">
          <div className="p-2.5 bg-emerald-800 text-amber-300 rounded-xl">
            <UserCheck className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-emerald-900 block">Identity Verification</span>
            <span className="font-bold text-slate-900 text-sm">100% KYC Passed</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center gap-3">
          <div className="p-2.5 bg-slate-800 text-emerald-400 rounded-xl">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-500 block">Rules Agreement</span>
            <span className="font-bold text-slate-900 text-sm">Signed & Locked</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 flex items-center gap-3">
          <div className="p-2.5 bg-amber-500 text-slate-950 rounded-xl">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-amber-900 block">UK ROSCA Standard</span>
            <span className="font-bold text-slate-900 text-sm">Pardner Circle Compliant</span>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
          {[
            { id: 'all', label: 'All Logs' },
            { id: 'KYC_AML', label: 'KYC & AML' },
            { id: 'MEMBER_APPROVAL', label: 'Approvals' },
            { id: 'PAYMENT_AUDIT', label: 'Payment Audit' },
            { id: 'PAYOUT_DISBURSAL', label: 'Payouts' },
          ].map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setFilterCategory(cat.id)}
              className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                filterCategory === cat.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="relative min-w-[200px]">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search audit trail..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-700"
          />
        </div>
      </div>

      {/* Logs Table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-bold uppercase text-[10px] tracking-wider">
              <th className="p-3.5">Timestamp</th>
              <th className="p-3.5">Category</th>
              <th className="p-3.5">Audit Title & Event</th>
              <th className="p-3.5">Details</th>
              <th className="p-3.5">Actor / System</th>
              <th className="p-3.5 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredEvents.map((evt) => (
              <tr key={evt.id} className="hover:bg-slate-50">
                <td className="p-3.5 font-mono text-slate-500 text-[11px]">
                  {evt.timestamp}
                </td>
                <td className="p-3.5 font-bold text-slate-800 text-[10px]">
                  <span className="px-2 py-0.5 bg-slate-100 rounded text-slate-700 uppercase">
                    {evt.category.replace('_', ' ')}
                  </span>
                </td>
                <td className="p-3.5 font-bold text-slate-900">
                  {evt.title}
                </td>
                <td className="p-3.5 text-slate-600">
                  {evt.details}
                </td>
                <td className="p-3.5 font-semibold text-emerald-900">
                  {evt.actor}
                </td>
                <td className="p-3.5 text-right">
                  <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 font-bold text-[10px] rounded-full uppercase inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-700" /> Audited
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
