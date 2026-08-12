import React from 'react';
import { X, Printer, Download, CheckCircle2, ShieldCheck } from 'lucide-react';
import { Contribution } from '../../types';
import { Logo } from './Logo';

interface Props {
  contribution: Contribution | null;
  circleName?: string;
  onClose: () => void;
}

export const ReceiptModal: React.FC<Props> = ({ contribution, circleName = 'Pardner Circle', onClose }) => {
  if (!contribution) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    const text = `
PARDNER CIRCLE UK - OFFICIAL CONTRIBUTION RECEIPT
=================================================
Receipt Ref: RCT-${contribution.contributionId}
Platform Owner: Pardner Circle UK (admin@pardnercircleuk.com)
Circle Name: ${circleName}
Member Name: ${contribution.memberName || 'Member'}
Amount Paid: £${contribution.amount.toFixed(2)}
Payment Date: ${contribution.paidDate || contribution.dueDate}
Status: ${contribution.status.toUpperCase()}
Bank Reference: ${contribution.paymentReference || 'N/A'}

Notes: ${contribution.notes || 'Recorded on Pardner Circle UK'}

Notice: Pardner Circle UK is a non‑custodial community savings platform. We do not hold or safeguard customer funds. All contributions and payouts are processed securely through regulated third‑party payment providers (e.g., Stripe) and transferred directly between circle members or organisers. Pardner Circle UK is not a bank, e‑money institution, or investment service, and does not offer loans, credit, or financial returns. Our software provides transparent tracking, automated schedules, digital receipts, and compliance‑ready records for UK rotating savings circles.
    `.trim();

    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Receipt_${contribution.contributionId}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden border border-slate-100">
        <div className="bg-emerald-950 text-white p-5 flex items-center justify-between">
          <Logo variant="horizontal" size="sm" theme="dark" showTagline={true} />
          <button 
            onClick={onClose} 
            className="p-1 hover:bg-emerald-800 rounded-lg transition text-emerald-100 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 text-slate-800 space-y-6">
          <div className="text-center py-4 bg-emerald-50 rounded-xl border border-emerald-100">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto mb-2" />
            <span className="text-xs uppercase tracking-wider text-emerald-700 font-semibold">Payment Status</span>
            <div className="text-3xl font-bold text-slate-900 font-serif mt-1">
              £{contribution.amount.toFixed(2)}
            </div>
            <span className="inline-block mt-1 px-3 py-0.5 bg-emerald-600 text-white text-xs font-semibold rounded-full">
              {contribution.status.toUpperCase()}
            </span>
          </div>

          <div className="space-y-3 text-sm divide-y divide-slate-100">
            <div className="flex justify-between pt-2">
              <span className="text-slate-500">Receipt Ref:</span>
              <span className="font-mono font-medium text-slate-900">RCT-{contribution.contributionId}</span>
            </div>
            <div className="flex justify-between pt-2">
              <span className="text-slate-500">Platform Owner:</span>
              <span className="font-medium text-slate-900">Pardner Circle UK (<a href="mailto:admin@pardnercircleuk.com" className="text-emerald-700 hover:underline">admin@pardnercircleuk.com</a>)</span>
            </div>
            <div className="flex justify-between pt-2">
              <span className="text-slate-500">Circle Name:</span>
              <span className="font-medium text-slate-900">{circleName}</span>
            </div>
            <div className="flex justify-between pt-2">
              <span className="text-slate-500">Member:</span>
              <span className="font-medium text-slate-900">{contribution.memberName || 'Member'}</span>
            </div>
            <div className="flex justify-between pt-2">
              <span className="text-slate-500">Payment Date:</span>
              <span className="font-medium text-slate-900">{contribution.paidDate || contribution.dueDate}</span>
            </div>
            <div className="flex justify-between pt-2">
              <span className="text-slate-500">Bank Reference:</span>
              <span className="font-mono text-slate-900">{contribution.paymentReference || 'Direct Bank Payment'}</span>
            </div>
            {contribution.notes && (
              <div className="flex justify-between pt-2">
                <span className="text-slate-500">Notes:</span>
                <span className="text-slate-700 italic">{contribution.notes}</span>
              </div>
            )}
          </div>

          <p className="pcuk-compliance text-[11px] text-slate-500 bg-slate-50 p-3 rounded-lg border border-slate-200 leading-relaxed text-center mb-0">
            <strong>Notice:</strong> Pardner Circle UK is a non‑custodial community savings platform. We do not hold or safeguard customer funds. All contributions and payouts are processed securely through regulated third‑party payment providers (e.g., Stripe) and transferred directly between circle members or organisers. Pardner Circle UK is not a bank, e‑money institution, or investment service, and does not offer loans, credit, or financial returns. Our software provides transparent tracking, automated schedules, digital receipts, and compliance‑ready records for UK rotating savings circles.
          </p>

          <div className="flex gap-3 pt-2">
            <button
              onClick={handlePrint}
              className="flex-1 py-2.5 px-4 rounded-xl border border-slate-300 font-medium text-slate-700 hover:bg-slate-50 transition flex items-center justify-center gap-2 text-sm"
            >
              <Printer className="w-4 h-4" /> Print
            </button>
            <button
              onClick={handleDownload}
              className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-800 text-white font-medium hover:bg-emerald-900 transition flex items-center justify-center gap-2 text-sm shadow-sm"
            >
              <Download className="w-4 h-4" /> Download Text
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
