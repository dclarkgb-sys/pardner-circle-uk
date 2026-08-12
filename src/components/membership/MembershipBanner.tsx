import React from 'react';
import { Sparkles, ArrowRight, ShieldCheck } from 'lucide-react';

interface Props {
  isSubscribed: boolean;
  onUpgradeClick: () => void;
}

export const MembershipBanner: React.FC<Props> = ({ isSubscribed, onUpgradeClick }) => {
  if (isSubscribed) return null;

  return (
    <div className="bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 text-slate-950 px-4 py-2.5 rounded-2xl shadow-md flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-semibold mb-6">
      <div className="flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-slate-950 shrink-0" />
        <span>
          Your first circle is free — upgrade anytime for <strong>£4.99/month</strong> to unlock unlimited circles, receipts & admin tools.
        </span>
      </div>

      <button
        type="button"
        onClick={onUpgradeClick}
        className="px-3.5 py-1 bg-slate-950 hover:bg-slate-900 text-amber-400 font-bold text-[11px] rounded-xl transition shrink-0 flex items-center gap-1 cursor-pointer shadow-xs"
      >
        <span>Upgrade (£4.99/mo)</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
