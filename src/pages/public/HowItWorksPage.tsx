import React from 'react';
import { Link } from 'react-router-dom';
import { PublicNavbar } from '../../components/public/PublicNavbar';
import { PublicFooter } from '../../components/public/PublicFooter';
import { 
  Users, 
  Calendar, 
  CreditCard, 
  Award, 
  CheckCircle2, 
  ShieldCheck, 
  Sparkles, 
  ArrowRight,
  Lock
} from 'lucide-react';

export const HowItWorksPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans">
      <PublicNavbar />

      <main className="flex-1 py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-16">
          {/* Header */}
          <div className="text-center space-y-4">
            <span className="px-3 py-1 bg-emerald-900/60 text-emerald-300 text-xs font-bold rounded-full border border-emerald-700">
              Community Savings Model
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
              How Rotating Savings Circles Work
            </h1>
            <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
              Traditional ROSCAs (Rotating Savings and Credit Associations)—known as Pardner in the Caribbean, Susu in West Africa, Committee in South Asia, and Tontine in Francophone communities—modernised with UK digital transparency.
            </p>
          </div>

          {/* Detailed Steps */}
          <div className="space-y-8">
            {[
              {
                num: '1',
                title: 'Circle Creation & Custom Parameters',
                desc: 'An organiser establishes a group defining contribution amount (e.g. £200), frequency (weekly or monthly), member limit (e.g. 10 members), and rotation method.',
                details: [
                  'Fixed contribution schedule with strict dates',
                  'Clear total pot calculations (e.g. £2,000 per hand)',
                  'Custom circle charter and peer guidelines',
                ],
              },
              {
                num: '2',
                title: 'Hand Position Assignment',
                desc: 'Every member is assigned a specific sequential turn in the rotation—referred to as their "Hand".',
                details: [
                  'Fixed order based on mutual group consensus',
                  'Need-based prioritization for urgent life events or investments',
                  'Automated transparent lottery draw',
                ],
              },
              {
                num: '3',
                title: 'Round Contributions & Digital Verification',
                desc: 'Each cycle, all members make their agreed contribution. The platform sends automated 48-hour reminders and issues instant digital receipts for every recorded payment.',
                details: [
                  'Instant proof of payment references',
                  'Audited community ledger visible to all group members',
                  'Zero custodial friction: members hold or transfer funds directly',
                ],
              },
              {
                num: '4',
                title: 'Pot Payout to Assigned Hand Holder',
                desc: 'The entire lump sum pot (all members’ contributions combined) is disbursed to the designated member for that round. The cycle continues until every member has received their hand.',
                details: [
                  'Interest-free lump sum capital accumulation',
                  'Completion certificates recorded in digital vault',
                  'Circle score improves with every successful on-time cycle',
                ],
              },
            ].map((step) => (
              <div
                key={step.num}
                className="p-6 sm:p-8 bg-slate-800/80 rounded-3xl border border-slate-700/80 space-y-4 hover:border-emerald-500/40 transition"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-2xl bg-amber-400 text-slate-950 font-black text-lg flex items-center justify-center shrink-0 shadow-sm">
                    {step.num}
                  </div>
                  <h3 className="text-xl font-bold text-white">{step.title}</h3>
                </div>

                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{step.desc}</p>

                <div className="pt-2 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {step.details.map((d, i) => (
                    <div
                      key={i}
                      className="p-3 bg-slate-900/90 rounded-xl border border-slate-800 text-[11px] text-emerald-200 flex items-start gap-2"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{d}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* CTA Banner */}
          <div className="p-8 bg-gradient-to-br from-emerald-900 to-slate-900 rounded-3xl border border-emerald-600/50 text-center space-y-4">
            <h2 className="text-2xl font-extrabold text-white">Ready to modernise your savings circle?</h2>
            <p className="text-xs sm:text-sm text-emerald-100 max-w-lg mx-auto">
              Create your private group in under 2 minutes. Free forever for your first circle.
            </p>
            <div className="pt-2">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 py-3 px-6 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-xl shadow-md transition"
              >
                <span>Launch Your Circle</span>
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
