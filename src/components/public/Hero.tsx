import React from 'react';
import { ShieldCheck, Users, CalendarCheck, ArrowRight, Heart, Sparkles, CheckCircle2 } from 'lucide-react';
import { DisclaimerBanner } from '../common/DisclaimerBanner';

interface Props {
  onRegisterClick: () => void;
  onExploreClick: () => void;
}

export const Hero: React.FC<Props> = ({ onRegisterClick, onExploreClick }) => {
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
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={onRegisterClick}
              className="w-full sm:w-auto px-8 py-3.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm rounded-2xl shadow-xl shadow-amber-500/20 transition transform hover:-translate-y-0.5 flex items-center justify-center gap-2"
            >
              <Users className="w-4 h-4 text-slate-950" />
              Create a Circle
            </button>
            <button
              onClick={onExploreClick}
              className="w-full sm:w-auto px-8 py-3.5 bg-emerald-900/60 hover:bg-emerald-800 border border-emerald-600/60 text-white font-semibold text-sm rounded-2xl transition flex items-center justify-center gap-2"
            >
              Join a Circle
              <ArrowRight className="w-4 h-4 text-amber-400" />
            </button>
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
    </div>
  );
};
