import React from 'react';
import { ShieldCheck, Eye, HeartHandshake, Scale, Users, Award, Sparkles, CheckCircle2 } from 'lucide-react';

export const CommunityValues: React.FC = () => {
  const values = [
    {
      title: 'Trust',
      desc: 'Built on mutual confidence and transparent record keeping within trusted community groups.',
      icon: ShieldCheck
    },
    {
      title: 'Transparency',
      desc: 'Clear rotation order, payment status tracking, and printable receipts accessible to all members.',
      icon: Eye
    },
    {
      title: 'Commitment',
      desc: 'Members agree to make every contribution on time until every participant has received their Hand.',
      icon: Scale
    },
    {
      title: 'Equal Opportunity',
      desc: 'Every member contributes the same agreed amount and receives the exact same full rotation pot.',
      icon: Award
    },
    {
      title: 'Community Support',
      desc: 'Combining traditional cultural savings wisdom with modern UK record-keeping technology.',
      icon: HeartHandshake
    },
    {
      title: 'Financial Responsibility',
      desc: 'Affordability reminders and non-banking non-custodial structures ensuring safe group coordination.',
      icon: Users
    }
  ];

  return (
    <section className="py-16 bg-slate-900 text-white border-y border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-500/20 text-amber-400 rounded-full font-semibold text-xs border border-amber-400/30">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Community Values
          </div>
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white">
            Traditional Savings. Stronger Communities.
          </h2>
          <p className="text-slate-300 text-xs sm:text-sm">
            Every Pardner Circle operates under clear principles of trust, accountability, and mutual respect.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {values.map((v, i) => {
            const Icon = v.icon;
            return (
              <div 
                key={i} 
                className="p-6 bg-slate-950/80 rounded-3xl border border-slate-800/80 hover:border-amber-500/40 transition space-y-3"
              >
                <div className="p-3 bg-amber-500/10 text-amber-400 rounded-2xl w-fit border border-amber-500/20">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-serif font-bold text-lg text-amber-400">{v.title}</h3>
                <p className="text-slate-300 text-xs leading-relaxed">{v.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="p-6 bg-emerald-950/80 rounded-3xl border border-emerald-800/60 max-w-3xl mx-auto text-center space-y-2">
          <h4 className="font-serif font-bold text-base text-amber-300 flex items-center justify-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" /> Product Vision
          </h4>
          <p className="text-emerald-100 text-xs leading-relaxed">
            Our vision is to create the UK's leading digital platform for community-managed savings circles by combining trusted traditions with modern technology, transparent administration, and an outstanding member experience.
          </p>
        </div>

      </div>
    </section>
  );
};
