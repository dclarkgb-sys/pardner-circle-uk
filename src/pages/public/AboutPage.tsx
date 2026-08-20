import React from 'react';
import { PublicNavbar } from '../../components/public/PublicNavbar';
import { PublicFooter } from '../../components/public/PublicFooter';
import { Heart, Users, ShieldCheck, Sparkles, Building2 } from 'lucide-react';

export const AboutPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans">
      <PublicNavbar />

      <main className="flex-1 py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-12">
          <div className="text-center space-y-4">
            <span className="px-3 py-1 bg-emerald-900/60 text-emerald-300 text-xs font-bold rounded-full border border-emerald-700">
              Our Mission & Heritage
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
              Honouring Tradition. Empowering the Future.
            </h1>
            <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
              Pardner Circle UK was born to digitise, safeguard, and celebrate the rich tradition of community rotating savings that has sustained diasporic and grassroots families across the UK for generations.
            </p>
          </div>

          <div className="space-y-6 text-slate-300 text-xs sm:text-sm leading-relaxed bg-slate-800/80 p-6 sm:p-8 rounded-3xl border border-slate-700">
            <h3 className="text-lg font-bold text-white">The Power of the Community Hand</h3>
            <p>
              For decades, Caribbean communities (Pardner), West African families (Susu), Pakistani and Indian groups (Kameti/Committee), and Somali diasporas (Ayuuto) have pooled collective funds to finance weddings, university tuition, house deposits, and family businesses without incurring usurious high-street bank debt.
            </p>
            <p>
              Pardner Circle UK does not replace this human trust. Instead, we give circle leaders modern digital tools: automated payment alerts, transparent rotation schedules, digital receipt generation, and clear community governance.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 bg-slate-800 rounded-2xl border border-slate-700 space-y-2">
              <Users className="w-5 h-5 text-amber-400" />
              <h4 className="font-bold text-white text-sm">Community-Centred</h4>
              <p className="text-xs text-slate-400">Built in partnership with real UK community organisers and elders.</p>
            </div>

            <div className="p-5 bg-slate-800 rounded-2xl border border-slate-700 space-y-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <h4 className="font-bold text-white text-sm">100% Non-Custodial</h4>
              <p className="text-xs text-slate-400">We never touch your funds; you keep complete autonomy and ownership.</p>
            </div>

            <div className="p-5 bg-slate-800 rounded-2xl border border-slate-700 space-y-2">
              <Heart className="w-5 h-5 text-red-400" />
              <h4 className="font-bold text-white text-sm">Ethical & Fair</h4>
              <p className="text-xs text-slate-400">No predatory interest rates, hidden penalties, or extractive fees.</p>
            </div>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
};
