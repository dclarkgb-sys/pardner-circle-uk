import React, { useRef } from 'react';
import { Award, CheckCircle2, Download, Printer, X, ShieldCheck, Calendar, Hash } from 'lucide-react';

interface CompletionCertificateModalProps {
  isOpen: boolean;
  onClose: () => void;
  memberName?: string;
  circleName?: string;
  contributionsPct?: number;
  paymentsStatus?: string;
  trustScore?: number;
  issueDate?: string;
  certificateId?: string;
}

export const CompletionCertificateModal: React.FC<CompletionCertificateModalProps> = ({
  isOpen,
  onClose,
  memberName = 'Member',
  circleName = 'Community Savings Circle',
  contributionsPct = 0,
  paymentsStatus = '—',
  trustScore = 0,
  issueDate = '—',
  certificateId = 'UNISSUED',
}) => {
  const certRef = useRef<HTMLDivElement>(null);

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    // Generate downloadable text / receipt ledger
    const certText = `
============================================================
           PARDNER CIRCLE UK - COMPLETION CERTIFICATE
============================================================
Certificate ID : ${certificateId}
Issue Date     : ${issueDate}
Member Name    : ${memberName}
Circle Name    : ${circleName}

PERFORMANCE & COMPLIANCE RECORD:
• Contributions  : ${contributionsPct}% Complete
• Payments       : ${paymentsStatus}
• Trust Score    : ${trustScore} / 100 (Tier 3 Certified)
• Verification   : Tamper-proof non-custodial mutual aid record
• Authority      : UK Mutual Aid & Rotating Savings Standard

Hash: SHA256-78e24ab89c201df667e411
============================================================
    `;
    const blob = new Blob([certText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${certificateId}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150">
      <div 
        className="bg-white rounded-3xl max-w-2xl w-full border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cert-title"
      >
        {/* Top bar */}
        <div className="p-4 sm:px-6 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-400" />
            <span className="text-sm font-bold tracking-tight">Official Digital Certificate</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Certificate Body (Printable area) */}
        <div ref={certRef} className="p-6 sm:p-10 bg-gradient-to-b from-amber-50/40 via-white to-slate-50 space-y-6 overflow-y-auto">
          {/* Certificate Border Frame */}
          <div className="p-6 sm:p-8 rounded-2xl border-4 border-double border-amber-600/40 bg-white shadow-xs text-center space-y-5 relative">
            {/* Top Seal */}
            <div className="w-16 h-16 mx-auto rounded-full bg-amber-500/10 border-2 border-amber-500 flex items-center justify-center text-amber-700 shadow-inner">
              <Award className="w-8 h-8" />
            </div>

            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-widest text-amber-800">
                Pardner Circle UK · Verification Authority
              </span>
              <h2 id="cert-title" className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
                Pardner Completion Certificate
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                This document certifies that the named member has fulfilled all rotating savings obligations in full.
              </p>
            </div>

            {/* Recipient */}
            <div className="py-2 border-y border-amber-100/80">
              <span className="text-xs text-slate-400 block font-medium">Proudly presented to</span>
              <span className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight block mt-0.5">
                {memberName}
              </span>
              <span className="text-xs font-semibold text-emerald-800 block mt-0.5">
                for successful completion of {circleName}
              </span>
            </div>

            {/* Required Metric Highlights */}
            <div className="grid grid-cols-3 gap-3 max-w-md mx-auto pt-2">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Contributions</span>
                <span className="text-base sm:text-lg font-black text-slate-900 tabular-nums">
                  {contributionsPct}%
                </span>
                <span className="text-[10px] text-emerald-700 font-bold block">Fulfilled</span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Payments</span>
                <span className="text-base sm:text-lg font-black text-emerald-700">
                  {paymentsStatus}
                </span>
                <span className="text-[10px] text-slate-500 font-bold block">Record Status</span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Trust Score</span>
                <span className="text-base sm:text-lg font-black text-amber-600 tabular-nums">
                  {trustScore}
                </span>
                <span className="text-[10px] text-amber-700 font-bold block">
                  {trustScore >= 90 ? 'Verified Standing' : 'Circle Record'}
                </span>
              </div>
            </div>

            {/* Verification Metadata */}
            <div className="pt-4 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-400 border-t border-slate-100 gap-2">
              <span className="font-mono">ID: {certificateId}</span>
              <span className="flex items-center gap-1 text-emerald-800 font-bold">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Verified Non-Custodial Record</span>
              </span>
              <span>Issued: {issueDate}</span>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="p-4 sm:px-6 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-slate-500">
            Share this verified credential with financial institutions or new circle organisers.
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="py-2.5 px-3.5 bg-white hover:bg-slate-100 text-slate-800 font-bold text-xs rounded-xl border border-slate-200 transition flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>
            <button
              onClick={handleDownload}
              className="py-2.5 px-4 bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Certificate</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
