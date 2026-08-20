import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PublicNavbar } from '../../components/public/PublicNavbar';
import { PublicFooter } from '../../components/public/PublicFooter';
import { Search, Filter, ArrowRight, ShieldCheck, Users } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const ExplorePage: React.FC = () => {
  const { circles } = useApp();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');

  const filtered = circles.filter((c) => {
    const matchQ = c.circleName.toLowerCase().includes(search.toLowerCase()) ||
                   c.description.toLowerCase().includes(search.toLowerCase());
    const matchCat = category === 'all' || c.category === category;
    return matchQ && matchCat;
  });

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans">
      <PublicNavbar />

      <main className="flex-1 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Header */}
          <div className="space-y-3">
            <span className="px-3 py-1 bg-emerald-900/60 text-emerald-300 text-xs font-bold rounded-full border border-emerald-700">
              Community Savings Directory
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white">Explore Verified Circles</h1>
            <p className="text-xs sm:text-sm text-slate-400 max-w-2xl">
              Browse open community groups across the UK. Review health scores, contribution schedules, and request to join.
            </p>
          </div>

          {/* Search bar */}
          <div className="bg-slate-800 p-4 rounded-2xl border border-slate-700 flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search circles by name or category..."
                className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto">
              {['all', 'General Savings', 'Business Builders', 'Emergency Fund'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`py-2 px-3.5 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                    category === cat
                      ? 'bg-amber-400 text-slate-950 shadow-xs'
                      : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-700'
                  }`}
                >
                  {cat === 'all' ? 'All' : cat}
                </button>
              ))}
            </div>
          </div>

          {/* Circle Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {filtered.map((circle) => {
              const pot = circle.contributionAmount * circle.maximumMembers;
              const isFull = circle.currentMembers >= circle.maximumMembers;

              return (
                <div
                  key={circle.circleId}
                  className="bg-slate-800/90 rounded-3xl border border-slate-700 hover:border-emerald-500/50 p-6 flex flex-col justify-between space-y-5 transition"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-400 bg-emerald-950/80 px-2.5 py-0.5 rounded-full border border-emerald-800">
                        {circle.category || 'General Savings'}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-300 bg-emerald-950/60 px-2.5 py-0.5 rounded-full border border-emerald-800">
                        🟢 {circle.circleHealthScore || 94}/100 Health
                      </span>
                    </div>

                    <div>
                      <h3 className="text-base font-bold text-white">{circle.circleName}</h3>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-2">{circle.description}</p>
                    </div>

                    <div className="bg-slate-900/80 p-3.5 rounded-2xl border border-slate-800 space-y-1.5 text-xs">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Contribution:</span>
                        <span className="font-extrabold text-white">
                          £{circle.contributionAmount} / {circle.paymentFrequency}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Pot Value:</span>
                        <span className="font-extrabold text-emerald-400">£{pot.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Capacity:</span>
                        <span className="font-bold text-slate-300">
                          {circle.currentMembers} of {circle.maximumMembers} members
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2">
                    <Link
                      to={`/register?circle=${circle.circleId}`}
                      className="w-full py-2.5 bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl text-center flex items-center justify-center gap-1.5 transition shadow-xs"
                    >
                      <span>{isFull ? 'View Full Circle' : 'Join This Circle'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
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
