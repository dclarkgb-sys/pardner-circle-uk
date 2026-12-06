import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { 
  Search, 
  Filter, 
  Users, 
  ShieldCheck, 
  Sparkles, 
  ArrowRight, 
  CheckCircle2, 
  Building,
  DollarSign
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { Circle } from '../../types';

export const ExploreCirclesPage: React.FC = () => {
  const { circles, joinCircle } = useApp();
  const { userProfile } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialQuery = searchParams.get('q') || '';
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedFrequency, setSelectedFrequency] = useState<string>('all');
  const [selectedCircle, setSelectedCircle] = useState<Circle | null>(null);
  const [joinModalOpen, setJoinModalOpen] = useState(false);
  const [joinSuccess, setJoinSuccess] = useState(false);

  const categories = ['all', 'General Savings', 'Business Builders', 'Emergency Fund', 'Special Occasions', 'Home & Property'];

  const filteredCircles = circles.filter((c) => {
    const matchesQuery =
      c.circleName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.category?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = selectedCategory === 'all' || c.category === selectedCategory;
    const matchesFrequency = selectedFrequency === 'all' || c.paymentFrequency === selectedFrequency;

    return matchesQuery && matchesCategory && matchesFrequency;
  });

  const handleJoinClick = (circle: Circle) => {
    setSelectedCircle(circle);
    setJoinSuccess(false);
    setJoinModalOpen(true);
  };

  const handleConfirmJoin = async () => {
    if (!selectedCircle) return;
    await joinCircle(selectedCircle.circleId);
    setJoinSuccess(true);
    setTimeout(() => {
      setJoinModalOpen(false);
      navigate(`/app/circles/${selectedCircle.circleId}`);
    }, 1500);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Explore Pardner Circles</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Browse verified community savings circles, review health scores, and request to join.
        </p>
      </div>

      {/* Search & Filters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-3 shadow-2xs">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, purpose, or community..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:bg-white"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              value={selectedFrequency}
              onChange={(e) => setSelectedFrequency(e.target.value)}
              className="py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-emerald-600"
            >
              <option value="all">All Frequencies</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pt-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`py-1.5 px-3 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-emerald-800 text-white shadow-2xs'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {cat === 'all' ? 'All Categories' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Circle Results Grid */}
      {filteredCircles.length === 0 ? (
        <div className="bg-white rounded-3xl border border-dashed border-slate-200 p-12 text-center space-y-2">
          <Building className="w-8 h-8 text-slate-300 mx-auto" />
          <p className="text-sm font-bold text-slate-800">
            {circles.length === 0 ? 'No public circles listed yet' : 'No circles match your search filters'}
          </p>
          <p className="text-xs text-slate-500">
            {circles.length === 0
              ? 'Be the first to launch a community savings circle or check back shortly.'
              : 'Try adjusting your search query, category, or payment frequency.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCircles.map((circle) => {
            const isFull = circle.currentMembers >= circle.maximumMembers;
            const healthScore = circle.circleHealthScore ?? 0;

            return (
              <div
                key={circle.circleId}
                className="bg-white rounded-2xl border border-slate-200 hover:border-emerald-500/50 shadow-xs hover:shadow-md transition duration-200 p-5 sm:p-6 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                      {circle.category || 'General Savings'}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      {healthScore}/100 Health
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-slate-900">{circle.circleName}</h3>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">{circle.description}</p>
                  </div>

                  {/* Financial Summary */}
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 space-y-1.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Contribution:</span>
                      <span className="font-extrabold text-slate-900">
                        £{circle.contributionAmount} / {circle.paymentFrequency}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Total Pot Value:</span>
                      <span className="font-extrabold text-emerald-800">
                        £{circle.contributionAmount * circle.maximumMembers}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Spots Available:</span>
                      <span className="font-bold text-slate-800">
                        {circle.maximumMembers - circle.currentMembers} of {circle.maximumMembers} remaining
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-2 flex items-center gap-2">
                  <button
                    onClick={() => navigate(`/app/circles/${circle.circleId}`)}
                    className="py-2.5 px-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition flex-1 text-center cursor-pointer"
                  >
                    View Details
                  </button>
                  <button
                    onClick={() => handleJoinClick(circle)}
                    disabled={isFull}
                    className="py-2.5 px-4 bg-emerald-800 hover:bg-emerald-700 disabled:opacity-40 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>{isFull ? 'Circle Full' : 'Join Circle'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Join Modal */}
      {joinModalOpen && selectedCircle && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white text-slate-900 rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-200 space-y-5 animate-in fade-in zoom-in duration-150">
            {joinSuccess ? (
              <div className="text-center py-6 space-y-3">
                <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-extrabold text-slate-900">Welcome to the Circle!</h3>
                <p className="text-xs text-slate-600">
                  You have successfully joined <strong className="text-slate-900">{selectedCircle.circleName}</strong>.
                  Redirecting to circle dashboard...
                </p>
              </div>
            ) : (
              <>
                <div>
                  <span className="text-[10px] font-extrabold uppercase text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                    Membership Request
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 mt-1">{selectedCircle.circleName}</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Confirm your commitment to contribute £{selectedCircle.contributionAmount} {selectedCircle.paymentFrequency}.
                  </p>
                </div>

                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Contribution:</span>
                    <span className="font-bold text-slate-900">£{selectedCircle.contributionAmount} / {selectedCircle.paymentFrequency}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Total Payout Pot:</span>
                    <span className="font-bold text-emerald-800">£{selectedCircle.contributionAmount * selectedCircle.maximumMembers}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Your Hand Position:</span>
                    <span className="font-bold text-slate-900">Assigned on circle launch</span>
                  </div>
                </div>

                <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-[11px] text-slate-600 flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <p>
                    By joining, you agree to the UK Community Savings charter and acknowledge the prompt contribution schedule.
                  </p>
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    onClick={() => setJoinModalOpen(false)}
                    className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleConfirmJoin}
                    className="flex-1 py-2.5 bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>Confirm & Join</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
