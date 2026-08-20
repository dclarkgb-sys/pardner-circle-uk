import React, { useState } from 'react';
import { PublicNavbar } from '../../components/public/PublicNavbar';
import { PublicFooter } from '../../components/public/PublicFooter';
import { ChevronDown, ChevronUp, HelpCircle } from 'lucide-react';

export const FaqsPage: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      q: 'Does Pardner Circle UK hold my money?',
      a: 'No. Pardner Circle UK is strictly a non-custodial digital ledger and coordination platform. Members transfer contributions directly to each other or the circle organiser via standard UK bank transfer. We never hold or touch member deposits.',
    },
    {
      q: 'What is a "Hand" in a savings circle?',
      a: 'A "Hand" is the total accumulated sum of all members\' contributions for a single round (e.g. 10 members contributing £200 equals a £2,000 hand). Each member receives the hand once during the circle\'s full lifecycle.',
    },
    {
      q: 'How are rotation positions decided?',
      a: 'Rotation order can be set by the circle organiser upon creation, through an automated transparent random draw, or through mutual need-based agreement among group members.',
    },
    {
      q: 'How do digital receipts work?',
      a: 'Whenever a contribution or payout is marked as sent or received, the platform issues an immutable digital receipt with a unique transaction reference and timestamp that can be downloaded or printed.',
    },
    {
      q: 'Is Pardner Circle UK regulated by the FCA?',
      a: 'Pardner Circle UK provides software services (bookkeeping, schedule tracking, receipts) for private peer-to-peer community arrangements. As a non-custodial software provider that does not take deposits or issue credit, we operate within standard UK commercial software guidelines.',
    },
    {
      q: 'Can I create a private circle just for my family or colleagues?',
      a: 'Yes! You can set your circle to private and share the private invitation link only with your invited members.',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans">
      <PublicNavbar />

      <main className="flex-1 py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="text-center space-y-3">
            <span className="px-3 py-1 bg-amber-400/20 text-amber-300 text-xs font-bold rounded-full border border-amber-400/40">
              Frequently Asked Questions
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white">Got Questions? We’re Here to Help.</h1>
            <p className="text-xs sm:text-sm text-slate-400">
              Everything you need to know about organising or joining a Pardner Circle in the UK.
            </p>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div
                  key={idx}
                  className="bg-slate-800/80 rounded-2xl border border-slate-700 overflow-hidden transition"
                >
                  <button
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="w-full p-5 text-left flex items-center justify-between gap-4 font-bold text-sm text-white hover:text-amber-400 transition cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    {isOpen ? <ChevronUp className="w-4 h-4 shrink-0" /> : <ChevronDown className="w-4 h-4 shrink-0" />}
                  </button>

                  {isOpen && (
                    <div className="px-5 pb-5 text-xs sm:text-sm text-slate-300 leading-relaxed border-t border-slate-700/60 pt-3">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
};
