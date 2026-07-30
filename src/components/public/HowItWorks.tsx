import React from 'react';
import { Calendar, Users, HeartHandshake, FileCheck, ArrowRight, Shield, CheckCircle2 } from 'lucide-react';

export const HowItWorks: React.FC<{ onRegisterClick: () => void }> = ({ onRegisterClick }) => {
  const steps = [
    {
      step: '01',
      title: 'Form Your Circle & Set Rules',
      icon: Users,
      desc: 'An organiser creates a circle on Pardner Circle UK, setting the contribution amount (e.g. £100), frequency (weekly/monthly), and rotation type (fixed order, random draw, or bidding).'
    },
    {
      step: '02',
      title: 'Invite Trusted Members',
      icon: HeartHandshake,
      desc: 'Invite friends, family, or colleagues with an invite code or link. The administrator approves each trusted member to ensure group safety.'
    },
    {
      step: '03',
      title: 'Track Contributions & Receive Reminders',
      icon: Calendar,
      desc: 'Members receive automated SMS & email reminders 48 hours before each contribution date. Payments are made directly between members, and verified in software.'
    },
    {
      step: '04',
      title: 'Collect Your Hand & Receipts',
      icon: FileCheck,
      desc: 'On your scheduled rotation date, you receive the full collected lump sum pot ("The Hand"). Digital receipts and contribution logs are permanently saved for everyone.'
    }
  ];

  return (
    <section className="py-16 bg-white text-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
            Simple & Transparent
          </span>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-slate-900">
            How Pardner Circles Work
          </h2>
          <p className="text-slate-600 text-sm leading-relaxed">
            Pardner (also known as Pardna, Susu, Committee, or Tontine) has helped communities build financial discipline for generations. Here is how our software supports your group:
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((item) => {
            const Icon = item.icon;
            return (
              <div 
                key={item.step}
                className="bg-slate-50 rounded-2xl p-6 border border-slate-200/80 hover:border-emerald-600/40 hover:shadow-lg transition flex flex-col justify-between relative group"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-xl bg-emerald-800 text-amber-400 flex items-center justify-center font-bold shadow-md">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-2xl font-serif font-bold text-slate-300 group-hover:text-amber-500 transition">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="font-serif font-bold text-lg text-slate-900 mb-2">
                    {item.title}
                  </h3>
                  <p className="text-slate-600 text-xs leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="bg-emerald-900 text-white rounded-3xl p-8 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <h3 className="font-serif font-bold text-2xl text-amber-400">
              Ready to start your community circle?
            </h3>
            <p className="text-emerald-100 text-xs sm:text-sm leading-relaxed">
              Create a free account in less than 2 minutes. No credit checks or bank connections required — pure record keeping for your trusted group.
            </p>
          </div>
          <button
            onClick={onRegisterClick}
            className="shrink-0 px-6 py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl transition shadow-lg flex items-center gap-2"
          >
            Start Free Circle <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </section>
  );
};
