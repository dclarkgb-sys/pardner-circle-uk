import React from 'react';
import { Users, Heart, Shield, Award, Sparkles } from 'lucide-react';

export const About: React.FC = () => {
  return (
    <section className="py-16 bg-white text-slate-900">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        <div className="text-center space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
            Our Heritage & Purpose
          </span>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-slate-900">
            Honouring Tradition with Modern Software
          </h2>
          <p className="text-slate-600 text-sm max-w-2xl mx-auto leading-relaxed">
            For generations across African, Caribbean, Asian, and Latin American diaspora communities in the UK, rotating savings circles have been a cornerstone of mutual aid and personal progress.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="space-y-4 text-xs sm:text-sm text-slate-700 leading-relaxed">
            <h3 className="font-serif font-bold text-xl text-slate-900">
              Preserving Trust & Eliminating Admin Friction
            </h3>
            <p>
              Known as <strong>Pardner / Pardna</strong> in Jamaica and the Caribbean, <strong>Susu</strong> in West Africa, <strong>Committee</strong> in South Asia, <strong>Ekub</strong> in East Africa, or <strong>Tontine</strong> in Francophone regions, rotating savings circles rely on mutual trust, discipline, and community bonds.
            </p>
            <p>
              Historically, organisers relied on handwritten ledgers, memory, or complex chat groups. Pardner Circle UK was built to provide modern software structure — generating transparent rotation schedules, sending automated SMS reminders, and printing contribution receipts without ever touching or holding member funds.
            </p>
          </div>

          <div className="bg-emerald-950 text-white rounded-3xl p-8 space-y-4 shadow-xl border border-emerald-900">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-bold">
              <Sparkles className="w-5 h-5" />
            </div>
            <h4 className="font-serif font-bold text-lg text-amber-400">Our Core Promises</h4>
            <ul className="space-y-3 text-xs text-emerald-100">
              <li className="flex items-start gap-2">
                <span className="text-amber-400 font-bold">✓</span>
                <span><strong>Zero Custody:</strong> We never hold or touch your money. All transactions are direct between members.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-amber-400 font-bold">✓</span>
                <span><strong>No Promised Profit:</strong> We are strictly a software tool, not an investment platform or bank.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-amber-400 font-bold">✓</span>
                <span><strong>Total Privacy:</strong> Your circle details remain strictly visible to approved circle members only.</span>
              </li>
            </ul>
          </div>
        </div>

      </div>
    </section>
  );
};
