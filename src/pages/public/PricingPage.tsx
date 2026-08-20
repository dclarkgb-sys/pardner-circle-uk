import React from 'react';
import { Link } from 'react-router-dom';
import { PublicNavbar } from '../../components/public/PublicNavbar';
import { PublicFooter } from '../../components/public/PublicFooter';
import { CheckCircle2, ArrowRight, Sparkles } from 'lucide-react';

export const PricingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans">
      <PublicNavbar />

      <main className="flex-1 py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-12 text-center">
          <div className="space-y-3">
            <span className="px-3 py-1 bg-amber-400/20 text-amber-300 text-xs font-bold rounded-full border border-amber-400/40">
              Community Membership
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-white">Simple, Fair, Transparent Pricing</h1>
            <p className="text-xs sm:text-sm text-slate-400 max-w-lg mx-auto">
              No deposit fees. No percentage cuts from your savings pot.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left max-w-3xl mx-auto">
            {/* Free Tier */}
            <div className="p-7 sm:p-8 rounded-3xl bg-slate-800 border border-slate-700 space-y-6 flex flex-col justify-between">
              <div className="space-y-4">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-950 text-emerald-300 border border-emerald-800">
                  Starter Plan
                </span>
                <div>
                  <h3 className="text-2xl font-bold text-white">Free Community Plan</h3>
                  <div className="mt-2 flex items-baseline gap-1">
                    <span className="text-4xl font-black text-white">£0</span>
                    <span className="text-xs text-slate-400">/ forever</span>
                  </div>
                </div>
                <p className="text-xs text-slate-300">Perfect for small family and trusted neighborhood circles.</p>
                <ul className="space-y-2.5 text-xs text-slate-300 pt-2 border-t border-slate-700">
                  <li className="flex items-center gap-2">✓ 1 Active Savings Circle</li>
                  <li className="flex items-center gap-2">✓ Up to 10 Members</li>
                  <li className="flex items-center gap-2">✓ 48-Hour Payment Reminders</li>
                  <li className="flex items-center gap-2">✓ Digital Receipt Generator</li>
                  <li className="flex items-center gap-2">✓ Rotation Schedule Tracker</li>
                </ul>
              </div>

              <Link
                to="/register"
                className="w-full py-3 bg-slate-700 hover:bg-slate-600 text-white font-bold text-xs rounded-xl text-center block transition cursor-pointer"
              >
                Sign Up Free
              </Link>
            </div>

            {/* Pro Plan */}
            <div className="p-7 sm:p-8 rounded-3xl bg-gradient-to-br from-slate-800 to-emerald-950 border border-amber-400/60 space-y-6 flex flex-col justify-between shadow-2xl">
              <div className="space-y-4">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-400 text-slate-950">
                  Community Pro
                </span>
                <div>
                  <h3 className="text-2xl font-bold text-white">Organiser & Pro Plan</h3>
                  <div className="mt-2 flex items-baseline gap-1">
                    <span className="text-4xl font-black text-white">£4.99</span>
                    <span className="text-xs text-slate-300">/ month</span>
                  </div>
                </div>
                <p className="text-xs text-slate-200">For community leaders running multiple circles and larger groups.</p>
                <ul className="space-y-2.5 text-xs text-slate-200 pt-2 border-t border-emerald-800/60">
                  <li className="flex items-center gap-2">✓ Unlimited Active Circles</li>
                  <li className="flex items-center gap-2">✓ Up to 25 Members per Circle</li>
                  <li className="flex items-center gap-2">✓ SMS Reminders for all members</li>
                  <li className="flex items-center gap-2">✓ Multiple Organisers / Co-Host Roles</li>
                  <li className="flex items-center gap-2">✓ Priority UK Support Desk</li>
                </ul>
              </div>

              <Link
                to="/register"
                className="w-full py-3 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-xl text-center block transition shadow-md cursor-pointer"
              >
                Get Community Pro
              </Link>
            </div>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
};
