import React from 'react';
import { ShieldAlert, Info, ShieldCheck } from 'lucide-react';

export const DISCLAIMER_TEXT = `Pardner Circle UK is a non‑custodial community savings platform. We do not hold or safeguard customer funds. All contributions and payouts are processed securely through regulated third‑party payment providers (e.g., Stripe) and transferred directly between circle members or organisers. Pardner Circle UK is not a bank, e‑money institution, or investment service, and does not offer loans, credit, or financial returns. Our software provides transparent tracking, automated schedules, digital receipts, and compliance‑ready records for UK rotating savings circles.`;

export const DisclaimerBanner: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  if (compact) {
    return (
      <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2 text-xs flex flex-wrap items-center justify-center gap-x-3 gap-y-1 font-medium text-center">
        <div className="flex items-center gap-1.5 shrink-0">
          <Info className="w-3.5 h-3.5 text-amber-600 shrink-0" />
          <span>{DISCLAIMER_TEXT}</span>
        </div>
        <div className="text-[11px] font-mono text-amber-950 font-semibold border-t sm:border-t-0 sm:border-l border-amber-300 sm:pl-3 pt-1 sm:pt-0">
          Platform Owner: Dee | Compliance: admin@pardnercircleuk.com | 07303 022024
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-2xl p-4 sm:p-5 text-xs md:text-sm text-slate-800 shadow-xs my-4">
      <div className="flex items-start gap-3.5">
        <div className="p-2.5 bg-amber-600 text-white rounded-xl shrink-0 mt-0.5 shadow-xs">
          <ShieldAlert className="w-5 h-5" />
        </div>
        <div className="space-y-1.5">
          <h4 className="font-serif font-bold text-amber-950 text-sm flex items-center gap-2">
            Important FCA Regulatory & Platform Compliance Notice
          </h4>
          <p className="text-slate-700 leading-relaxed font-medium">
            {DISCLAIMER_TEXT}
          </p>
          <div className="p-2.5 bg-amber-100/70 rounded-xl border border-amber-200 text-xs font-medium text-slate-800 flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="font-bold text-amber-950 block sm:inline">Platform Owner: </span>
              <span className="font-semibold text-slate-900">Dee</span>
            </div>
            <div>
              <span className="font-bold text-amber-950 block sm:inline">Compliance Contact: </span>
              <a href="mailto:admin@pardnercircleuk.com" className="font-mono text-emerald-800 hover:underline font-bold">admin@pardnercircleuk.com</a>
            </div>
            <div>
              <span className="font-bold text-amber-950 block sm:inline">Phone: </span>
              <a href="tel:07303022024" className="font-mono text-slate-900 hover:underline font-bold">07303 022024</a>
            </div>
          </div>
          <div className="mt-2 text-slate-600 grid grid-cols-1 md:grid-cols-3 gap-2 pt-2 border-t border-amber-200/80 font-semibold text-xs">
            <span className="flex items-center gap-1.5 text-slate-800">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" /> Non-Custodial Savings
            </span>
            <span className="flex items-center gap-1.5 text-slate-800">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" /> Regulated Payments (e.g. Stripe)
            </span>
            <span className="flex items-center gap-1.5 text-slate-800">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" /> Compliance-Ready Records
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};


