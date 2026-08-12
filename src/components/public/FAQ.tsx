import React, { useState } from 'react';
import { ChevronDown, HelpCircle, ShieldAlert } from 'lucide-react';

export const FAQ: React.FC = () => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const faqs = [
    {
      q: 'Do I need to pay to use Pardner Circle UK?',
      a: 'Your first circle is free. Membership (£4.99/month) unlocks unlimited circles, admin tools, receipts, reminders, rotation schedules, and compliance logs.'
    },
    {
      q: 'Is Pardner Circle UK a bank, credit union, or financial institution?',
      a: 'Pardner Circle UK is a non‑custodial community savings platform. We do not hold or safeguard customer funds. All contributions and payouts are processed securely through regulated third‑party payment providers (e.g., Stripe) and transferred directly between circle members or organisers. Pardner Circle UK is not a bank, e‑money institution, or investment service, and does not offer loans, credit, or financial returns. Our software provides transparent tracking, automated schedules, digital receipts, and compliance‑ready records for UK rotating savings circles.'
    },
    {
      q: 'Does Pardner Circle UK guarantee returns or promise interest?',
      a: 'No. There are no interest rates, investment returns, or financial profits. Rotating savings circles (Pardner / Susu) are a mutual community savings method where members save equal contributions and receive equal total payouts on rotation.'
    },
    {
      q: 'How are rotation positions ("The Hand") determined?',
      a: 'The circle administrator can configure the rotation order when setting up the circle. Rotation types include: 1) Fixed Order (assigned by the organiser), 2) Random Draw (automatically randomized), or 3) Bidding / Need-Based arrangement.'
    },
    {
      q: 'How do contribution payment reminders work?',
      a: 'The platform automatically tracks due dates based on your circle frequency (weekly, fortnightly, or monthly). Members receive automated SMS and email notifications 48 hours before their contribution is due, as well as on the due date itself.'
    },
    {
      q: 'What happens if a member is late with their payment?',
      a: 'The circle administrator receives an alert for overdue payments and can mark the status as "Overdue". Automated reminders continue, and circle administrators have full control to contact or replace uncooperative members if necessary.'
    },
    {
      q: 'Is my data secure on Pardner Circle UK?',
      a: 'Yes. All data is securely stored using Google Cloud Firebase Firestore with strict role-based security rules. Members can only access circles they belong to, and platform administrators monitor system integrity.'
    }
  ];

  return (
    <section className="py-16 bg-slate-50 text-slate-900 border-t border-slate-200">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full text-xs font-semibold">
            <HelpCircle className="w-4 h-4 text-emerald-700" /> FAQ
          </div>
          <h2 className="text-3xl font-serif font-bold text-slate-900">
            Frequently Asked Questions
          </h2>
          <p className="text-slate-600 text-sm">
            Everything you need to know about our community record-keeping platform.
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-sm transition"
              >
                <button
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="w-full p-5 text-left font-serif font-bold text-slate-900 text-sm md:text-base flex items-center justify-between gap-4 hover:bg-slate-50 transition"
                >
                  <span>{faq.q}</span>
                  <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform ${isOpen ? 'rotate-180 text-amber-500' : ''}`} />
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 pt-1 text-xs md:text-sm text-slate-600 leading-relaxed border-t border-slate-100">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
