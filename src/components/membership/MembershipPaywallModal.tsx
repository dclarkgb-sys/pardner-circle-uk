import React, { useState } from 'react';
import { ShieldCheck, CheckCircle2, Lock, Sparkles, X, ArrowRight, CreditCard } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  reasonTitle?: string;
  reasonDescription?: string;
  onUpgrade: () => void;
}

export const MembershipPaywallModal: React.FC<Props> = ({
  isOpen,
  onClose,
  reasonTitle = 'Membership Required',
  reasonDescription = 'Activate membership (£4.99/month) to unlock unlimited circles and advanced features.',
  onUpgrade
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-slate-900 border border-slate-700 text-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl relative space-y-6">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1.5 rounded-full bg-slate-800 transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Icon & Badge */}
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-extrabold border border-amber-500/30 uppercase tracking-wider">
            <Lock className="w-3.5 h-3.5 text-amber-400" /> FCA-Aligned Non-Custodial Membership
          </div>

          <h3 className="text-2xl font-serif font-bold text-white flex items-center gap-2">
            {reasonTitle}
          </h3>

          <p className="text-sm text-slate-300 leading-relaxed bg-slate-800/80 p-3.5 rounded-2xl border border-slate-700">
            {reasonDescription}
          </p>
        </div>

        {/* Pricing Card Highlight */}
        <div className="bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-900 p-5 rounded-2xl border border-emerald-500/40 space-y-4">
          <div className="flex items-baseline justify-between border-b border-emerald-800/60 pb-3">
            <div>
              <span className="text-xs uppercase font-extrabold text-emerald-400 tracking-wider block">
                Membership Tier
              </span>
              <span className="text-3xl font-serif font-bold text-amber-400">£4.99</span>
              <span className="text-xs text-slate-300 ml-1 font-sans">/ month</span>
            </div>
            <span className="px-3 py-1 bg-amber-500 text-slate-950 text-xs font-extrabold rounded-full">
              Cancel Anytime
            </span>
          </div>

          <div className="space-y-2 text-xs text-slate-200">
            <span className="font-bold text-amber-300 block text-[11px] uppercase tracking-wider">
              Unlock All Premium Features:
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11.5px]">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Unlimited Circles</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Admin Dashboard</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Rotation Editor</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Digital Receipts</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>48-Hr Reminders</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>CSV Exports & Audits</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Compliance Logs</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Smart Matching</span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2 pt-2">
          <button
            type="button"
            onClick={() => {
              onClose();
              onUpgrade();
            }}
            className="w-full py-3.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm rounded-2xl shadow-xl shadow-amber-500/20 transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <CreditCard className="w-4.5 h-4.5 text-slate-950" />
            Activate Membership (£4.99/month)
          </button>

          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 text-slate-400 hover:text-white font-semibold text-xs transition"
          >
            Continue with Free Plan (1 Circle Limit)
          </button>
        </div>
      </div>
    </div>
  );
};
