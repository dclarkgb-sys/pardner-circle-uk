import React from 'react';
import { ShieldCheck, BellRing, FileSpreadsheet, Lock, Users, Award, Heart, CheckCircle2 } from 'lucide-react';

export const Benefits: React.FC = () => {
  const benefitsList = [
    {
      icon: ShieldCheck,
      title: 'Complete Accountability',
      description: 'Clear, shared visibility of every member’s payment status eliminates misunderstandings and maintains trust across the circle.'
    },
    {
      icon: BellRing,
      title: 'Automated 48-Hour Reminders',
      description: 'Automated SMS and email notifications send polite reminders to members 48 hours before their contribution date.'
    },
    {
      icon: FileSpreadsheet,
      title: 'Audit-Ready Records & Receipts',
      description: 'Instant digital receipts and exportable CSV statements keep perfect historical logs for every rotation cycle.'
    },
    {
      icon: Lock,
      title: '100% Non-Custodial & Safe',
      description: 'We never hold your money. All contributions and payouts are processed securely through regulated payment providers such as Stripe. Funds move directly between members or organisers, while our platform provides transparent logs, receipts, and rotation schedules.'
    },
    {
      icon: Users,
      title: 'Organiser Control & Approval',
      description: 'Circle administrators review and approve each member application before adding them to rotation positions.'
    },
    {
      icon: Award,
      title: 'Zero Interest & Zero Hidden Fees',
      description: 'Save disciplined amounts with trusted peers without high bank loan interest rates or surprise credit fees.'
    }
  ];

  return (
    <section className="py-16 bg-slate-50 text-slate-900 border-y border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-700 bg-emerald-100/70 px-3 py-1 rounded-full">
            Why Use Pardner Circle UK
          </span>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-slate-900">
            Designed for Modern Community Savings
          </h2>
          <p className="text-slate-600 text-sm leading-relaxed">
            Replace handwritten notebooks and informal WhatsApp chats with clean, structured software built specifically for UK rotating savings circles.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {benefitsList.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div 
                key={idx}
                className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm hover:shadow-md transition space-y-3"
              >
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center font-bold">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-serif font-bold text-slate-900 text-base">
                  {item.title}
                </h3>
                <p className="text-slate-600 text-xs leading-relaxed">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
