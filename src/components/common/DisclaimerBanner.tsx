import React from 'react';
import { ShieldAlert, Info, ShieldCheck } from 'lucide-react';

export const DISCLAIMER_TEXT = `Pardner Circle UK is a non‑custodial community savings platform. We do not hold or safeguard customer funds. All contributions and payouts are processed securely through regulated third‑party payment providers (e.g., Stripe) and transferred directly between circle members or organisers. Pardner Circle UK is not a bank, e‑money institution, or investment service, and does not offer loans, credit, or financial returns. Our software provides transparent tracking, automated schedules, digital receipts, and compliance‑ready records for UK rotating savings circles.`;

export const DisclaimerBanner: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  if (compact) {
    return (
      <div className="bg-amber-50 border-b border-amber-200 text-amber-900 py-2 text-xs">
        <div className="pcuk-container py-0 px-4 max-w-7xl mx-auto text-center space-y-1">
          <p className="pcuk-compliance text-amber-950 text-xs leading-relaxed mb-1">
            <Info className="w-3.5 h-3.5 text-amber-600 inline-block mr-1.5 shrink-0 -mt-0.5" />
            <span className="font-semibold">Notice:</span> {DISCLAIMER_TEXT}
          </p>
          <div className="pcuk-compliance text-[11px] font-mono text-amber-950 font-semibold pt-1 border-t border-amber-200/80">
            Platform Owner: Pardner Circle UK | Compliance: <a href="mailto:admin@pardnercircleuk.com" className="hover:underline text-emerald-800 font-bold">admin@pardnercircleuk.com</a> | <a href="tel:07303022024" className="hover:underline font-bold">07303 022024</a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pcuk-container py-2">
      <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-2xl p-4 sm:p-6 text-xs md:text-sm text-slate-800 shadow-xs text-center">
        <div className="max-w-4xl mx-auto space-y-3">
          <div className="inline-flex items-center justify-center p-2.5 bg-amber-600 text-white rounded-xl shadow-xs">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <h4 className="font-serif font-bold text-amber-950 text-base">
            Important FCA Regulatory & Platform Compliance Notice
          </h4>
          
          <div className="pcuk-compliance">
            <p className="pcuk-text-block text-slate-700 leading-relaxed font-medium mb-3 text-center">
              {DISCLAIMER_TEXT}
            </p>
            <p className="pcuk-text-block text-slate-800 text-xs font-semibold mb-3 text-center">
              <strong>Platform Owner:</strong> Pardner Circle UK |{' '}
              <strong>Compliance Contact:</strong> <a href="mailto:admin@pardnercircleuk.com" className="font-mono text-emerald-800 hover:underline font-bold">admin@pardnercircleuk.com</a> |{' '}
              <strong>Phone:</strong> <a href="tel:07303022024" className="font-mono text-slate-900 hover:underline font-bold">07303 022024</a>
            </p>
          </div>

          <div className="pt-3 text-slate-600 grid grid-cols-1 sm:grid-cols-3 gap-2 border-t border-amber-200/80 font-semibold text-xs text-center">
            <span className="flex items-center justify-center gap-1.5 text-slate-800">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 shrink-0" /> Non-Custodial Savings
            </span>
            <span className="flex items-center justify-center gap-1.5 text-slate-800">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 shrink-0" /> Regulated Payments (e.g. Stripe)
            </span>
            <span className="flex items-center justify-center gap-1.5 text-slate-800">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 shrink-0" /> Compliance-Ready Records
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};


