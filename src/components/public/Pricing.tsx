import React from 'react';
import { Check, Shield, Sparkles, Star, ArrowRight } from 'lucide-react';

interface Props {
  onRegisterClick: () => void;
  onUpgradeClick?: () => void;
}

export const Pricing: React.FC<Props> = ({ onRegisterClick, onUpgradeClick }) => {
  return (
    <section className="py-16 bg-white text-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
            FCA-Aligned & Non-Custodial
          </span>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-slate-900">
            Free Plan vs Membership
          </h2>
          <p className="text-slate-600 text-sm">
            Start your first Pardner Circle at no cost. Upgrade to Membership (£4.99/month) for complete admin tools and unlimited circles.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 max-w-4xl mx-auto gap-8">
          
          {/* Free Tier */}
          <div className="bg-slate-50 rounded-3xl p-8 border border-slate-200 shadow-sm flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-600 bg-slate-200/80 px-3 py-1 rounded-full">
                Free Community Plan
              </span>
              <div>
                <div className="text-4xl font-serif font-bold text-slate-900">
                  £0 <span className="text-sm font-sans font-normal text-slate-500">/ forever</span>
                </div>
                <p className="text-xs text-slate-600 mt-1">Start your first trusted community circle for free</p>
              </div>

              <ul className="space-y-3 pt-4 border-t border-slate-200 text-xs text-slate-700 font-medium">
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0 font-bold" />
                  <span>Create 1 circle</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0 font-bold" />
                  <span>Join 1 circle</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0 font-bold" />
                  <span>Basic record keeping</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0 font-bold" />
                  <span>View rotation position</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0 font-bold" />
                  <span>View contribution status</span>
                </li>
              </ul>
            </div>

            <button
              onClick={onRegisterClick}
              className="w-full py-3.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow transition cursor-pointer"
            >
              Start Free Circle (1 Circle Limit)
            </button>
          </div>

          {/* Membership Tier (£4.99/month) */}
          <div className="bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 text-white rounded-3xl p-8 border-2 border-amber-500/80 shadow-2xl flex flex-col justify-between space-y-6 relative overflow-hidden">
            <div className="absolute top-4 right-4 bg-amber-500 text-slate-950 font-extrabold text-[10px] uppercase tracking-wider px-3 py-1 rounded-full flex items-center gap-1 shadow">
              <Star className="w-3 h-3 fill-slate-950 text-slate-950" /> Most Popular
            </div>

            <div className="space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-300 bg-amber-500/20 border border-amber-500/30 px-3 py-1 rounded-full">
                Membership Plan
              </span>
              <div>
                <div className="text-4xl font-serif font-bold text-amber-400">
                  £4.99 <span className="text-sm font-sans font-normal text-emerald-200">/ month</span>
                </div>
                <p className="text-xs text-emerald-100 mt-1">Unlock everything for unlimited circles and complete governance</p>
              </div>

              <div className="space-y-2.5 pt-4 border-t border-emerald-800 text-xs text-emerald-100">
                <span className="text-[11px] font-bold text-amber-300 uppercase tracking-wider block">Unlock Everything:</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11.5px]">
                  <li className="flex items-center gap-2 list-none">
                    <Check className="w-4 h-4 text-amber-400 shrink-0" /> <span className="font-bold text-white">Unlimited circles</span>
                  </li>
                  <li className="flex items-center gap-2 list-none">
                    <Check className="w-4 h-4 text-amber-400 shrink-0" /> <span className="font-bold text-white">Automated 48-hr reminders</span>
                  </li>
                  <li className="flex items-center gap-2 list-none">
                    <Check className="w-4 h-4 text-amber-400 shrink-0" /> Digital receipts
                  </li>
                  <li className="flex items-center gap-2 list-none">
                    <Check className="w-4 h-4 text-amber-400 shrink-0" /> Rotation schedule visualizer
                  </li>
                  <li className="flex items-center gap-2 list-none">
                    <Check className="w-4 h-4 text-amber-400 shrink-0" /> Admin dashboard
                  </li>
                  <li className="flex items-center gap-2 list-none">
                    <Check className="w-4 h-4 text-amber-400 shrink-0" /> Member dashboard
                  </li>
                  <li className="flex items-center gap-2 list-none">
                    <Check className="w-4 h-4 text-amber-400 shrink-0" /> Compliance-ready logs
                  </li>
                  <li className="flex items-center gap-2 list-none">
                    <Check className="w-4 h-4 text-amber-400 shrink-0" /> CSV exports
                  </li>
                  <li className="flex items-center gap-2 list-none col-span-1 sm:col-span-2">
                    <Check className="w-4 h-4 text-amber-400 shrink-0" /> <span className="font-bold text-amber-300">Smart matching engine</span>
                  </li>
                </div>
              </div>
            </div>

            <button
              onClick={onUpgradeClick || onRegisterClick}
              className="w-full py-3.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg transition cursor-pointer flex items-center justify-center gap-2"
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

