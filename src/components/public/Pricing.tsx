import React from 'react';
import { Check, Shield, Sparkles, Users } from 'lucide-react';

export const Pricing: React.FC<{ onRegisterClick: () => void }> = ({ onRegisterClick }) => {
  return (
    <section className="py-16 bg-white text-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
            Fair & Transparent
          </span>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-slate-900">
            Simple Community Pricing
          </h2>
          <p className="text-slate-600 text-sm">
            Our mission is to keep traditional community savings accessible to everyone across the United Kingdom.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 max-w-4xl mx-auto gap-8">
          
          {/* Member Tier */}
          <div className="bg-slate-50 rounded-3xl p-8 border border-slate-200 shadow-sm flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 bg-slate-200/60 px-3 py-1 rounded-full">
                For Circle Members
              </span>
              <div>
                <div className="text-4xl font-serif font-bold text-slate-900">
                  £0 <span className="text-sm font-sans font-normal text-slate-500">/ forever</span>
                </div>
                <p className="text-xs text-slate-600 mt-1">100% Free for all participating circle members</p>
              </div>

              <ul className="space-y-3 pt-4 border-t border-slate-200 text-xs text-slate-700">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-600" /> Join unlimited trusted circles
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-600" /> Automated 48-hour SMS & Email reminders
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-600" /> Digital payment receipts & history
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-600" /> Personal rotation hand countdown dashboard
                </li>
              </ul>
            </div>

            <button
              onClick={onRegisterClick}
              className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow transition"
            >
              Register as Member
            </button>
          </div>

          {/* Organiser Tier */}
          <div className="bg-emerald-900 text-white rounded-3xl p-8 border border-emerald-800 shadow-xl flex flex-col justify-between space-y-6 relative overflow-hidden">
            <div className="absolute top-4 right-4 bg-amber-500 text-slate-950 font-bold text-[10px] uppercase px-3 py-1 rounded-full">
              Organiser Plan
            </div>

            <div className="space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-200 bg-emerald-800/80 px-3 py-1 rounded-full">
                For Circle Organisers
              </span>
              <div>
                <div className="text-4xl font-serif font-bold text-amber-400">
                  £0 <span className="text-sm font-sans font-normal text-emerald-200">/ Free Community Tier</span>
                </div>
                <p className="text-xs text-emerald-100 mt-1">Organise up to 3 active circles with zero platform fees</p>
              </div>

              <ul className="space-y-3 pt-4 border-t border-emerald-800 text-xs text-emerald-100">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-amber-400" /> Create & manage unlimited circle rosters
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-amber-400" /> Member approval & role assignment
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-amber-400" /> Export audit-ready CSV reports & statements
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-amber-400" /> Send announcements & broadcast messages
                </li>
              </ul>
            </div>

            <button
              onClick={onRegisterClick}
              className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg transition"
            >
              Start Organising Circles
            </button>
          </div>

        </div>

      </div>
    </section>
  );
};
