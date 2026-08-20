import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Users, 
  ShieldCheck, 
  ArrowRight, 
  Sparkles, 
  CheckCircle2, 
  Lock, 
  Calendar, 
  CreditCard, 
  FileText, 
  HelpCircle,
  TrendingUp,
  Award
} from 'lucide-react';
import { PublicNavbar } from '../../components/public/PublicNavbar';
import { PublicFooter } from '../../components/public/PublicFooter';
import { useApp } from '../../context/AppContext';
import { CircleCard } from '../../components/app/ui/CircleCard';

export const LandingPage: React.FC = () => {
  const { circles } = useApp();
  const navigate = useNavigate();

  const featuredCircles = circles.slice(0, 3);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans">
      <PublicNavbar />

      <main className="flex-1">
        {/* 1. HERO SECTION */}
        <section className="relative bg-gradient-to-b from-slate-900 via-slate-900 to-emerald-950 text-white overflow-hidden pt-16 pb-24 border-b border-slate-800">
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#34d399_1px,transparent_1px)] [background-size:16px_16px]" />

          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-6">
            {/* Tagline Pill */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-900/80 border border-emerald-600/60 text-emerald-200 text-xs font-bold shadow-inner">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>UK Community Savings & Non-Custodial Record-Keeping</span>
            </div>

            {/* Display Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
              Traditional Savings.{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-500">
                Stronger Communities.
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-slate-300 text-base sm:text-lg leading-relaxed max-w-2xl mx-auto font-light">
              Organise and track your group's traditional rotating savings circle (Pardner, Susu, Committee, or Tontine) with complete transparency, automated reminders, and instant digital receipts.
            </p>

            {/* CTA Buttons */}
            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto">
              <Link
                to="/register"
                className="w-full sm:w-auto py-3.5 px-6 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-sm rounded-xl shadow-lg transition flex items-center justify-center gap-2"
              >
                <span>Join Pardner Circle</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/app/create"
                className="w-full sm:w-auto py-3.5 px-6 bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl border border-emerald-600 transition flex items-center justify-center gap-2"
              >
                <Users className="w-4 h-4" />
                <span>Create a Circle</span>
              </Link>
            </div>

            {/* Trust Assurance Pill */}
            <div className="pt-4 flex items-center justify-center gap-2 text-xs text-amber-300 font-semibold">
              <Lock className="w-3.5 h-3.5 text-amber-400" />
              <span>No credit checks • No bank connections required • Pure digital record-keeping</span>
            </div>
          </div>
        </section>

        {/* 2. HOW IT WORKS */}
        <section className="py-20 bg-slate-900 border-b border-slate-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">Simple & Fair</span>
              <h2 className="text-3xl font-extrabold text-white">How Pardner Circle Works</h2>
              <p className="text-xs sm:text-sm text-slate-400">
                Four simple steps to modernise your community rotating savings circle.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {[
                {
                  step: '01',
                  title: 'Form or Join Circle',
                  desc: 'Create a private savings group with trusted friends, family, or colleagues with custom amounts and frequency.',
                  icon: Users,
                },
                {
                  step: '02',
                  title: 'Agree Rotation Order',
                  desc: 'Set hand payout sequence transparently via fixed order, need-based priority, or random draw.',
                  icon: Calendar,
                },
                {
                  step: '03',
                  title: 'Punctual Contributions',
                  desc: 'Members contribute on schedule with 48-hour reminders and instant digital receipts.',
                  icon: CreditCard,
                },
                {
                  step: '04',
                  title: 'Receive Your Hand',
                  desc: 'When your assigned round arrives, receive the full lump-sum payout to achieve your milestone.',
                  icon: Award,
                },
              ].map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.step}
                    className="p-6 rounded-2xl bg-slate-800/80 border border-slate-700/80 space-y-3 relative hover:border-emerald-500/50 transition"
                  >
                    <span className="text-2xl font-black text-amber-400/40 block">{card.step}</span>
                    <div className="p-2.5 bg-emerald-900/60 text-emerald-300 rounded-xl w-fit">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-base font-bold text-white">{card.title}</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">{card.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 3. TRUST & TRANSPARENCY */}
        <section className="py-20 bg-slate-950 border-b border-slate-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
              <div className="space-y-5">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                  Built on Trust & Integrity
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
                  Circle Health & Trust Score Standard
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed font-light">
                  Our proprietary Circle Health Score gives every group objective transparency on contribution punctuality, rotation fidelity, and organiser governance without exposing private banking details.
                </p>

                <div className="space-y-3 pt-2 text-xs text-slate-300">
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Immutable digital receipt vault for dispute-free accounting</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Automated 48-hour payment notifications via SMS and email</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Full compliance with UK Community Savings peer-to-peer standards</span>
                  </div>
                </div>

                <div className="pt-2">
                  <Link
                    to="/trust"
                    className="inline-flex items-center gap-2 text-xs font-bold text-amber-400 hover:text-amber-300 transition"
                  >
                    <span>Learn more about our trust architecture</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              {/* Visual Showcase Card */}
              <div className="bg-slate-900 border border-emerald-500/40 rounded-3xl p-6 sm:p-8 space-y-5 shadow-2xl">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                    Live Health Metric Preview
                  </span>
                  <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 rounded-full text-xs font-extrabold">
                    🟢 94 / 100 Score
                  </span>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <div className="flex justify-between text-slate-300 font-semibold mb-1">
                      <span>Contribution Completion</span>
                      <span className="text-emerald-400 font-bold">100%</span>
                    </div>
                    <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div className="bg-emerald-500 h-full w-full rounded-full" />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-slate-300 font-semibold mb-1">
                      <span>Payment Reliability</span>
                      <span className="text-emerald-400 font-bold">96%</span>
                    </div>
                    <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div className="bg-emerald-500 h-full w-[96%] rounded-full" />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-slate-300 font-semibold mb-1">
                      <span>Organiser Governance</span>
                      <span className="text-emerald-400 font-bold">100%</span>
                    </div>
                    <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div className="bg-emerald-500 h-full w-full rounded-full" />
                    </div>
                  </div>
                </div>

                <div className="p-3.5 bg-slate-800/80 rounded-xl border border-slate-700 text-[11px] text-slate-400">
                  Strict non-custodial privacy: Personal account numbers are never shared across circle members.
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. FEATURED OPEN CIRCLES */}
        <section className="py-20 bg-slate-900 border-b border-slate-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">Community Directory</span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white">Featured Open Circles</h2>
              </div>
              <Link
                to="/explore"
                className="text-xs font-bold text-amber-400 hover:text-amber-300 flex items-center gap-1 self-start sm:self-auto"
              >
                <span>Browse all circles</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featuredCircles.map((circle) => (
                <CircleCard
                  key={circle.circleId}
                  circle={circle}
                  onOpen={() => navigate(`/app/circles/${circle.circleId}`)}
                  onViewSchedule={() => navigate('/app/hands')}
                  onViewPayments={() => navigate('/app/contributions')}
                />
              ))}
            </div>
          </div>
        </section>

        {/* 5. PRICING & MEMBERSHIP */}
        <section className="py-20 bg-slate-950 border-b border-slate-800">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 text-center">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-400">Transparent Pricing</span>
              <h2 className="text-3xl font-extrabold text-white">Simple, Community-First Plans</h2>
              <p className="text-xs sm:text-sm text-slate-400 max-w-lg mx-auto">
                Start your first circle completely free. Upgrade anytime for unlimited groups and advanced tools.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left max-w-3xl mx-auto">
              {/* Free Tier */}
              <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6 flex flex-col justify-between">
                <div className="space-y-4">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-900/80 text-emerald-300 border border-emerald-700">
                    Free Tier
                  </span>
                  <div>
                    <h3 className="text-xl font-bold text-white">Community Starter</h3>
                    <div className="mt-2 flex items-baseline gap-1">
                      <span className="text-3xl font-black text-white">£0</span>
                      <span className="text-xs text-slate-400">/ forever</span>
                    </div>
                  </div>
                  <ul className="space-y-2.5 text-xs text-slate-300 pt-2 border-t border-slate-800">
                    <li className="flex items-center gap-2">✓ 1 Active Pardner Circle</li>
                    <li className="flex items-center gap-2">✓ Up to 10 Members</li>
                    <li className="flex items-center gap-2">✓ Automated Reminders</li>
                    <li className="flex items-center gap-2">✓ Digital Receipt Generator</li>
                  </ul>
                </div>

                <Link
                  to="/register"
                  className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl text-center block transition"
                >
                  Get Started Free
                </Link>
              </div>

              {/* Pro Tier */}
              <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-slate-900 to-emerald-950 border border-amber-400/60 space-y-6 flex flex-col justify-between shadow-xl">
                <div className="space-y-4">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-400 text-slate-950">
                    Most Popular
                  </span>
                  <div>
                    <h3 className="text-xl font-bold text-white">Premium Membership</h3>
                    <div className="mt-2 flex items-baseline gap-1">
                      <span className="text-3xl font-black text-white">£4.99</span>
                      <span className="text-xs text-slate-300">/ month</span>
                    </div>
                  </div>
                  <ul className="space-y-2.5 text-xs text-slate-200 pt-2 border-t border-emerald-800/60">
                    <li className="flex items-center gap-2">✓ Unlimited Active Circles</li>
                    <li className="flex items-center gap-2">✓ Up to 25 Members per Circle</li>
                    <li className="flex items-center gap-2">✓ Priority UK Support Desk</li>
                    <li className="flex items-center gap-2">✓ Multi-Admin Governance Controls</li>
                  </ul>
                </div>

                <Link
                  to="/register"
                  className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl text-center block transition shadow-md"
                >
                  Join Premium
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 6. FINAL CTA */}
        <section className="py-20 bg-gradient-to-t from-slate-950 via-slate-900 to-slate-900 text-center">
          <div className="max-w-3xl mx-auto px-4 space-y-6">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
              Start Building Financial Strength with Your Community Today
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto font-light">
              Join thousands of UK community members keeping accurate, transparent records for their rotating savings groups.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/register"
                className="w-full sm:w-auto py-3.5 px-8 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-sm rounded-xl shadow-lg transition"
              >
                Create Your Free Circle
              </Link>
              <Link
                to="/how-it-works"
                className="w-full sm:w-auto py-3.5 px-6 bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm rounded-xl border border-slate-700 transition"
              >
                Learn How It Works
              </Link>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
};
