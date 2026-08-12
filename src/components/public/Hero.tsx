import React, { useState } from 'react';
import Link from 'next/link';
import { 
  ShieldCheck, 
  Users, 
  ArrowRight, 
  Sparkles, 
  CheckCircle2, 
  HelpCircle, 
  Mail, 
  Phone, 
  X,
  Lock,
  FileText
} from 'lucide-react';
import { DisclaimerBanner } from '../common/DisclaimerBanner';

interface Props {
  onRegisterClick: () => void;
  onExploreClick: () => void;
}

export const Hero: React.FC<Props> = ({ onRegisterClick, onExploreClick }) => {
  const [supportModalOpen, setSupportModalOpen] = useState(false);

  return (
    <div className="relative bg-gradient-to-b from-slate-900 via-slate-900 to-emerald-950 text-white overflow-hidden pt-12 pb-20">
      {/* Subtle grid background */}
      <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#34d399_1px,transparent_1px)] [background-size:16px_16px]" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        <div className="text-center max-w-3xl mx-auto space-y-6">
          
          {/* Tagline Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-900/80 border border-emerald-600/60 text-emerald-200 text-xs font-semibold shadow-inner">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>UK Community Savings & Record-Keeping Platform</span>
          </div>

          {/* Title */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-bold tracking-tight text-white leading-tight">
            Traditional Savings.{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-500">
              Stronger Communities.
            </span>
          </h1>

          {/* Description */}
          <p className="text-slate-300 text-base sm:text-lg leading-relaxed font-sans font-light">
            Organise and track your group's traditional rotating savings circle (Pardner, Susu, Committee, or Tontine) with complete transparency, automated reminders, and instant digital receipts.
          </p>

          {/* Non-Bank Disclaimer Banner */}
          <div className="max-w-xl mx-auto">
            <DisclaimerBanner compact />
          </div>

          {/* CTA Action Buttons */}
          <div className="pt-4 flex flex-col items-center justify-center gap-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-2xl text-left">
              {/* Primary CTA: Create Your First Circle — Free */}
              <div className="p-5 bg-slate-800/90 rounded-2xl border border-amber-500/40 space-y-3 flex flex-col justify-between hover:border-amber-400 transition shadow-lg">
                <div className="space-y-1.5">
                  <span className="px-2.5 py-0.5 bg-amber-500/20 text-amber-300 rounded-full text-[10px] font-extrabold uppercase border border-amber-500/30">
                    Free Tier
                  </span>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    Create Your First Circle — Free
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Start your first Pardner Circle at no cost. Membership (£4.99/month) unlocks advanced features and unlimited circles.
                  </p>
                </div>

                <Link
                  href="/circle/create"
                  className="pcuk-button-primary w-full justify-center"
                >
                  <Users className="w-4 h-4 text-slate-950" />
                  <span>Create Free Circle</span>
                </Link>
              </div>

              {/* Secondary CTA: Join a Circle — Free */}
              <div className="p-5 bg-slate-800/90 rounded-2xl border border-emerald-500/40 space-y-3 flex flex-col justify-between hover:border-emerald-400 transition shadow-lg">
                <div className="space-y-1.5">
                  <span className="px-2.5 py-0.5 bg-emerald-500/20 text-emerald-300 rounded-full text-[10px] font-extrabold uppercase border border-emerald-500/30">
                    Free Tier
                  </span>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    Join a Circle — Free
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Join your first trusted community circle for free. Membership required for full features.
                  </p>
                </div>

                <Link
                  href="/dashboard?join=true"
                  className="pcuk-button-secondary w-full justify-center"
                >
                  <span>Join a Circle</span>
                  <ArrowRight className="w-4 h-4 text-amber-400" />
                </Link>
              </div>
            </div>

            {/* Support Desk & Compliance Badge */}
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <Link
                href="/support"
                className="text-blue-400 underline px-6 py-2.5 bg-slate-800/90 hover:bg-slate-700/90 border border-slate-700 font-bold text-xs rounded-xl transition flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                <HelpCircle className="w-4 h-4 text-amber-400 shrink-0" />
                Need Help? Contact Support Desk
              </Link>

              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800/80 border border-slate-700/80 text-amber-300 text-xs font-semibold shadow-inner">
                <Lock className="w-3.5 h-3.5 text-amber-400" />
                <span>No credit checks • No bank connections • Pure record‑keeping</span>
              </div>
            </div>
          </div>

          {/* Circle Admin Dashboard Quick Link */}
          <div className="pt-3 flex justify-center">
            <a
              href="/circle/circle-1/admin"
              className="w-full max-w-md p-3.5 rounded-2xl bg-slate-900/90 hover:bg-slate-800/90 border border-amber-500/30 shadow-lg transition flex items-start gap-3 text-left group"
            >
              <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-xl group-hover:bg-emerald-500/30 transition shrink-0 mt-0.5">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="space-y-0.5">
                <div className="text-xs font-bold text-amber-400 group-hover:text-amber-300 transition flex items-center gap-1.5">
                  Circle Admin Dashboard
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:translate-x-0.5 transition" />
                </div>
                <div className="text-[11px] text-slate-300 leading-snug">
                  Manage members • Approvals • Rotation order • Receipts • Compliance logs
                </div>
              </div>
            </a>
          </div>

          {/* Key Feature Bullets */}
          <div className="pt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 text-left border-t border-slate-800/80 max-w-3xl mx-auto text-xs text-slate-300">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Automated 48-Hour Reminders</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Fair Rotation Schedules</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Printable Payment Receipts</span>
            </div>
          </div>

        </div>

      </div>

      {/* Support Desk Modal */}
      {supportModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 text-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-5 relative">
            <button
              type="button"
              onClick={() => setSupportModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-full bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
              <div className="p-2.5 bg-amber-500/20 text-amber-400 rounded-2xl">
                <HelpCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-serif font-bold text-lg text-white">Pardner Circle UK Support Desk</h3>
                <p className="text-xs text-slate-400">UK Compliance & Organiser Assistance</p>
              </div>
            </div>

            <div className="p-4 bg-slate-800/80 rounded-2xl border border-slate-700 space-y-3 text-xs text-slate-300">
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-amber-400 shrink-0" />
                <div>
                  <span className="text-[10px] uppercase text-slate-400 font-bold block">Support Email</span>
                  <a href="mailto:admin@pardnercircleuk.com" className="font-bold text-amber-300 hover:underline">
                    admin@pardnercircleuk.com
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2 border-t border-slate-700">
                <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                <div>
                  <span className="text-[10px] uppercase text-slate-400 font-bold block">Direct UK Phone Line</span>
                  <a href="tel:07303022024" className="font-bold text-emerald-300 hover:underline">
                    07303 022024
                  </a>
                </div>
              </div>
            </div>

            <p className="text-[11px] text-slate-400 leading-relaxed text-center">
              Our UK support desk provides assistance with circle setup, rotation schedule guidelines, digital receipt generation, and governance policies.
            </p>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => setSupportModalOpen(false)}
                className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl shadow transition"
              >
                Close Support Box
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
