import React from 'react';
import { Check, Sparkles, ShieldCheck, Lock, ArrowRight, Star } from 'lucide-react';

interface Props {
  onUpgradeClick: () => void;
  onFreeRegisterClick: () => void;
}

export const FreeVsMembershipSection: React.FC<Props> = ({ onUpgradeClick, onFreeRegisterClick }) => {
  return (
    <section className="py-12 bg-slate-900 text-white border-y border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-extrabold border border-amber-500/30 uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Plan Comparison
          </span>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white">
            Free Plan vs Membership (£4.99/mo)
          </h2>
          <p className="text-slate-300 text-sm">
            Start your first circle completely free. Upgrade anytime for £4.99/month to unlock unlimited circles, automated reminders, and complete admin tools.
          </p>
        </div>

        {/* Comparison Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 max-w-4xl mx-auto gap-8">
          
          {/* Card 1: Free Community Plan */}
          <div className="bg-slate-800/80 rounded-3xl p-6 sm:p-8 border border-slate-700 shadow-xl flex flex-col justify-between space-y-6 relative">
            <div className="space-y-4">
              <span className="inline-block px-3 py-1 bg-slate-700 text-slate-300 font-extrabold text-xs uppercase tracking-wider rounded-full">
                Free Community Plan
              </span>
              <div>
                <div className="text-4xl font-serif font-bold text-white">
                  £0 <span className="text-sm font-sans font-normal text-slate-400">/ forever</span>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Start your first Pardner Circle at no cost.
                </p>
              </div>

              <div className="space-y-2.5 pt-4 border-t border-slate-700 text-xs text-slate-300">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Included in Free Plan:</span>
                <div className="flex items-center gap-2.5">
                  <div className="p-1 bg-emerald-500/20 text-emerald-400 rounded-full shrink-0">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <span className="font-semibold text-white">Create 1 circle</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <div className="p-1 bg-emerald-500/20 text-emerald-400 rounded-full shrink-0">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <span className="font-semibold text-white">Join 1 circle</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <div className="p-1 bg-emerald-500/20 text-emerald-400 rounded-full shrink-0">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <span>Basic record keeping</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <div className="p-1 bg-emerald-500/20 text-emerald-400 rounded-full shrink-0">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <span>View rotation position</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <div className="p-1 bg-emerald-500/20 text-emerald-400 rounded-full shrink-0">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <span>View contribution status</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onFreeRegisterClick}
              className="w-full py-3 bg-slate-700 hover:bg-slate-600 text-white font-bold text-xs rounded-2xl transition shadow-md cursor-pointer"
            >
              Start Your First Circle — Free
            </button>
          </div>

          {/* Card 2: Membership Tier (£4.99/month) */}
          <div className="bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 rounded-3xl p-6 sm:p-8 border-2 border-amber-500/60 shadow-2xl flex flex-col justify-between space-y-6 relative overflow-hidden">
            <div className="absolute top-4 right-4 bg-amber-500 text-slate-950 font-extrabold text-[10px] uppercase tracking-wider px-3 py-1 rounded-full flex items-center gap-1 shadow-md">
              <Star className="w-3 h-3 fill-slate-950 text-slate-950" /> Most Popular
            </div>

            <div className="space-y-4">
              <span className="inline-block px-3 py-1 bg-amber-500/20 text-amber-300 font-extrabold text-xs uppercase tracking-wider rounded-full border border-amber-500/30">
                Membership Plan
              </span>
              <div>
                <div className="text-4xl font-serif font-bold text-amber-400">
                  £4.99 <span className="text-sm font-sans font-normal text-slate-300">/ month</span>
                </div>
                <p className="text-xs text-emerald-200 mt-1">
                  Unlock everything for complete circle governance and multi-circle saving.
                </p>
              </div>

              <div className="space-y-2.5 pt-4 border-t border-emerald-800/80 text-xs text-slate-200">
                <span className="text-[11px] font-bold text-amber-300 uppercase tracking-wider block mb-1">Unlock Everything:</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11.5px]">
                  <div className="flex items-center gap-2">
                    <div className="p-1 bg-amber-500/20 text-amber-400 rounded-full shrink-0">
                      <Check className="w-3.5 h-3.5" />
                    </div>
                    <span className="font-bold text-white">Unlimited circles</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="p-1 bg-amber-500/20 text-amber-400 rounded-full shrink-0">
                      <Check className="w-3.5 h-3.5" />
                    </div>
                    <span className="font-bold text-white">Automated 48-hr reminders</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="p-1 bg-amber-500/20 text-amber-400 rounded-full shrink-0">
                      <Check className="w-3.5 h-3.5" />
                    </div>
                    <span>Digital receipts</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="p-1 bg-amber-500/20 text-amber-400 rounded-full shrink-0">
                      <Check className="w-3.5 h-3.5" />
                    </div>
                    <span>Rotation schedule visualizer</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="p-1 bg-amber-500/20 text-amber-400 rounded-full shrink-0">
                      <Check className="w-3.5 h-3.5" />
                    </div>
                    <span>Admin dashboard</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="p-1 bg-amber-500/20 text-amber-400 rounded-full shrink-0">
                      <Check className="w-3.5 h-3.5" />
                    </div>
                    <span>Member dashboard</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="p-1 bg-amber-500/20 text-amber-400 rounded-full shrink-0">
                      <Check className="w-3.5 h-3.5" />
                    </div>
                    <span>Compliance-ready logs</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="p-1 bg-amber-500/20 text-amber-400 rounded-full shrink-0">
                      <Check className="w-3.5 h-3.5" />
                    </div>
                    <span>CSV exports</span>
                  </div>
                  <div className="flex items-center gap-2 col-span-1 sm:col-span-2">
                    <div className="p-1 bg-amber-500/20 text-amber-400 rounded-full shrink-0">
                      <Check className="w-3.5 h-3.5" />
                    </div>
                    <span className="font-bold text-amber-300">Smart matching engine</span>
                  </div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onUpgradeClick}
              className="w-full py-3.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-2xl shadow-xl shadow-amber-500/20 transition flex items-center justify-center gap-2 cursor-pointer transform hover:-translate-y-0.5"
            >
              <span>Activate Membership (£4.99/month)</span>
              <ArrowRight className="w-4 h-4 text-slate-950" />
            </button>
          </div>

        </div>

      </div>
    </section>
  );
};
