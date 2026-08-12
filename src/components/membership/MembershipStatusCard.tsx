import React from 'react';
import { CreditCard, Shield, Sparkles, ArrowRight, CheckCircle2, RefreshCw, Zap } from 'lucide-react';

interface Props {
  isSubscribed: boolean;
  nextBillingDate?: string;
  onUpgradeClick: () => void;
  onManageBillingClick: () => void;
}

export const MembershipStatusCard: React.FC<Props> = ({
  isSubscribed,
  nextBillingDate = '3rd September 2026',
  onUpgradeClick,
  onManageBillingClick
}) => {
  return (
    <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950 text-white rounded-3xl p-6 border border-slate-800 shadow-xl space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 bg-amber-500/20 text-amber-400 rounded-2xl border border-amber-500/30">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-serif font-bold text-white flex items-center gap-2">
              Membership Status
            </h3>
            <p className="text-xs text-slate-300">
              FCA-aligned non-custodial record-keeping plan
            </p>
          </div>
        </div>

        {isSubscribed ? (
          <span className="px-3.5 py-1 bg-emerald-500/20 text-emerald-300 font-extrabold text-xs rounded-full border border-emerald-500/40 self-start sm:self-auto flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> £4.99/mo Active Member
          </span>
        ) : (
          <span className="px-3.5 py-1 bg-amber-500/20 text-amber-300 font-extrabold text-xs rounded-full border border-amber-500/30 self-start sm:self-auto flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Free Plan (1 Circle Limit)
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
        <div className="space-y-2">
          {isSubscribed ? (
            <div>
              <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block">Current Plan:</span>
              <div className="text-xl font-serif font-bold text-amber-400 mt-0.5">
                Membership Tier — £4.99/month
              </div>
              <p className="text-xs text-slate-300 mt-1">
                Next Billing Date: <strong className="text-emerald-400">{nextBillingDate}</strong>
              </p>
            </div>
          ) : (
            <div>
              <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block">Current Plan:</span>
              <div className="text-xl font-serif font-bold text-white mt-0.5">
                Free Community Plan
              </div>
              <p className="text-xs text-slate-300 mt-1">
                Create 1 circle • Join 1 circle • Basic record keeping
              </p>
            </div>
          )}
        </div>

        <div className="flex items-center justify-start md:justify-end">
          {isSubscribed ? (
            <button
              type="button"
              onClick={onManageBillingClick}
              className="w-full sm:w-auto px-5 py-3 bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold text-xs rounded-2xl border border-slate-700 transition flex items-center justify-center gap-2 cursor-pointer shadow-sm"
            >
              <RefreshCw className="w-4 h-4 text-amber-400" />
              Manage Billing (Stripe Portal)
            </button>
          ) : (
            <button
              type="button"
              onClick={onUpgradeClick}
              className="w-full sm:w-auto px-6 py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-2xl shadow-lg shadow-amber-500/20 transition flex items-center justify-center gap-2 cursor-pointer transform hover:-translate-y-0.5"
            >
              <CreditCard className="w-4 h-4 text-slate-950" />
              Upgrade to £4.99/month
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
