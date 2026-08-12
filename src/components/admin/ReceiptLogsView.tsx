import React, { useState } from 'react';
import {
  FileText,
  Download,
  Search,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Sparkles,
  ExternalLink,
  Printer,
  FileCheck,
} from 'lucide-react';
import { Circle, Contribution, UserProfile } from '../../types';
import { generateAndSaveContributionReceipt } from '../../lib/pdfReceiptService';

interface Props {
  circle?: Circle;
  contributions: Contribution[];
  currentUser?: UserProfile | null;
}

export const ReceiptLogsView: React.FC<Props> = ({
  circle,
  contributions,
  currentUser,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'verified' | 'paid' | 'pending'>('all');
  const [generatingId, setGeneratingId] = useState<string | null>(null);

  const circleContribs = circle
    ? contributions.filter((c) => c.circleId === circle.circleId)
    : contributions;

  const filteredContribs = circleContribs.filter((c) => {
    if (filterStatus !== 'all' && c.status !== filterStatus) return false;
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      const name = (c.memberName || '').toLowerCase();
      const ref = (c.paymentReference || '').toLowerCase();
      const id = (c.contributionId || '').toLowerCase();
      return name.includes(term) || ref.includes(term) || id.includes(term);
    }
    return true;
  });

  const totalVerifiedValue = circleContribs
    .filter((c) => c.status === 'paid' || c.status === 'verified')
    .reduce((sum, c) => sum + c.amount, 0);

  const handleDownloadPDF = async (contribution: Contribution) => {
    setGeneratingId(contribution.contributionId);
    try {
      await generateAndSaveContributionReceipt({
        circle: circle || {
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
        user: currentUser || {
          userId: contribution.memberId,
          name: contribution.memberName || 'Circle Member',
          email: 'member@pardnercircle.co.uk',
          reliabilityScore: 98,
          joinDate: '2026-01-01',
          kycStatus: 'verified',
        },
      });
    } catch (err: any) {
      alert(`Receipt Download Error: ${err.message}`);
    } finally {
      setGeneratingId(null);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <span className="px-3 py-1 bg-emerald-100 text-emerald-900 rounded-full text-[11px] font-extrabold uppercase tracking-wide inline-flex items-center gap-1.5">
            <FileCheck className="w-3.5 h-3.5 text-emerald-700" /> Audit Ledger
          </span>
          <h3 className="font-serif font-bold text-xl text-slate-900 pt-1">
            Receipt Logs & Audit Certificates
          </h3>
          <p className="text-slate-500 text-xs">
            Generate, view, and download official PDF compliance receipts for member payments.
          </p>
        </div>

        {/* Total Metric */}
        <div className="bg-slate-900 text-white p-3.5 rounded-2xl border border-slate-800 flex items-center gap-3 shrink-0 shadow-sm">
          <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-xl">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 uppercase font-semibold block">Total Audited Receipts</span>
            <span className="font-serif font-bold text-lg text-amber-400">
              £{totalVerifiedValue.toLocaleString()}
            </span>
            <span className="text-[10px] text-slate-300 block">
              {circleContribs.length} Receipt Logs Recorded
            </span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
          {(['all', 'verified', 'paid', 'pending'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 rounded-lg font-bold capitalize transition cursor-pointer ${
                filterStatus === st
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="relative min-w-[220px]">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search receipt ref or member..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-700"
          />
        </div>
      </div>

      {/* Receipt Logs Table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-bold uppercase text-[10px] tracking-wider">
              <th className="p-3.5">Receipt Ref ID</th>
              <th className="p-3.5">Member Name</th>
              <th className="p-3.5">Amount</th>
              <th className="p-3.5">Payment Date</th>
              <th className="p-3.5">Bank Reference</th>
              <th className="p-3.5">Audit Status</th>
              <th className="p-3.5 text-right">PDF Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredContribs.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-slate-400">
                  No receipt records matched your filter.
                </td>
              </tr>
            ) : (
              filteredContribs.map((c) => {
                const recNum = `REC-2026-${c.contributionId.replace('cnt_', '')}`;
                return (
                  <tr key={c.contributionId} className="hover:bg-slate-50">
                    {/* Receipt Ref ID */}
                    <td className="p-3.5 font-mono font-bold text-slate-900 flex items-center gap-1.5">
                      <FileText className="w-4 h-4 text-emerald-800 shrink-0" />
                      <span>{recNum}</span>
                    </td>

                    {/* Member Name */}
                    <td className="p-3.5 font-semibold text-slate-900">
                      {c.memberName || 'Circle Member'}
                    </td>

                    {/* Amount */}
                    <td className="p-3.5 font-bold text-slate-900">
                      £{c.amount}
                    </td>

                    {/* Payment Date */}
                    <td className="p-3.5 text-slate-600">
                      {c.paidDate || c.dueDate}
                    </td>

                    {/* Bank Reference */}
                    <td className="p-3.5 font-mono text-[11px] text-slate-500">
                      {c.paymentReference || 'VERIFIED-STRIPE'}
                    </td>

                    {/* Audit Status */}
                    <td className="p-3.5">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                          c.status === 'verified'
                            ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                            : c.status === 'paid'
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {c.status}
                      </span>
                    </td>

                    {/* PDF Action */}
                    <td className="p-3.5 text-right">
                      <button
                        type="button"
                        disabled={generatingId === c.contributionId}
                        onClick={() => handleDownloadPDF(c)}
                        className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-amber-400 font-bold rounded-xl text-xs shadow-xs transition inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        <Download className="w-3.5 h-3.5 text-amber-400" />
                        {generatingId === c.contributionId ? 'Generating...' : 'PDF Receipt'}
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
