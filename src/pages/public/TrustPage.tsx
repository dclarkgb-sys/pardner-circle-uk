import React from 'react';
import { Link } from 'react-router-dom';
import { PublicNavbar } from '../../components/public/PublicNavbar';
import { PublicFooter } from '../../components/public/PublicFooter';
import { ShieldCheck, Lock, CheckCircle2, FileText, ArrowRight, Award } from 'lucide-react';

export const TrustPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans">
      <PublicNavbar />

      <main className="flex-1 py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-16">
          <div className="text-center space-y-4">
            <span className="px-3 py-1 bg-amber-400/20 text-amber-300 text-xs font-bold rounded-full border border-amber-400/40">
              Community Safeguards & Integrity
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
              Trust & Transparency Framework
            </h1>
            <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
              How Pardner Circle UK combines centuries-old community trust with 21st-century digital verification and non-custodial protection.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 bg-slate-800 rounded-3xl border border-slate-700 space-y-3">
              <div className="p-3 bg-emerald-950 text-emerald-400 rounded-2xl w-fit">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white">Non-Custodial Architecture</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Pardner Circle UK never holds, pools, or manages your money. Contributions move directly between members or are deposited into the circle’s designated member account.
              </p>
            </div>

            <div className="p-6 bg-slate-800 rounded-3xl border border-slate-700 space-y-3">
              <div className="p-3 bg-amber-950 text-amber-400 rounded-2xl w-fit">
                <FileText className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white">Digital Receipt Vault</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Every payment recorded generates an immutable digital receipt with unique hash and timestamps, preventing disputes and preserving full accountability.
              </p>
            </div>

            <div className="p-6 bg-slate-800 rounded-3xl border border-slate-700 space-y-3">
              <div className="p-3 bg-emerald-950 text-emerald-400 rounded-2xl w-fit">
                <Award className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white">Objective Health Scores</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Our algorithmic score evaluates circle track records, payment punctuality, and organiser reliability so new members join with full confidence.
              </p>
            </div>

            <div className="p-6 bg-slate-800 rounded-3xl border border-slate-700 space-y-3">
              <div className="p-3 bg-blue-950 text-blue-400 rounded-2xl w-fit">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white">UK Governance Adherence</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                All groups operate under clear peer-to-peer community agreements aligned with UK informal financial grouping exemptions.
              </p>
            </div>
          </div>

          <div className="p-8 bg-slate-800 rounded-3xl border border-slate-700 space-y-4">
            <h3 className="text-xl font-bold text-white">The UK Community Savings Charter</h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Every member and organiser commits to our mutual responsibility charter: prompt contributions, honest communication, transparent accounting, and respectful dispute resolution.
            </p>
            <div className="pt-2">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 py-2.5 px-5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-xl shadow-xs transition"
              >
                <span>Join as a Verified Member</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
};
