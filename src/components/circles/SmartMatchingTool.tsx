import React, { useState } from 'react';
import { Sparkles, Search, SlidersHorizontal, CheckCircle2, ShieldCheck, Users, Calendar, ArrowRight, BookmarkPlus } from 'lucide-react';
import { Circle, PaymentFrequency, CircleCategory } from '../../types';

interface Props {
  circles: Circle[];
  onSelectCircle: (circle: Circle) => void;
  onReservePlace: (circle: Circle) => void;
}

export const SmartMatchingTool: React.FC<Props> = ({ circles, onSelectCircle, onReservePlace }) => {
  const [preferredFrequency, setPreferredFrequency] = useState<PaymentFrequency | 'any'>('monthly');
  const [maxBudget, setMaxBudget] = useState<number>(250);
  const [preferredSize, setPreferredSize] = useState<number | 'any'>(10);
  const [selectedCategory, setSelectedCategory] = useState<string>('any');

  // Filter circles based on match criteria
  const matchedCircles = circles.filter(c => {
    if (preferredFrequency !== 'any' && c.paymentFrequency !== preferredFrequency) return false;
    if (c.contributionAmount > maxBudget) return false;
    if (preferredSize !== 'any' && c.maximumMembers !== preferredSize) return false;
    if (selectedCategory !== 'any' && c.category !== selectedCategory) return false;
    return true;
  });

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-100 text-amber-900 rounded-full text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" /> Smart Matching Engine
          </div>
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900">
            Find Your Ideal Savings Circle
          </h2>
          <p className="text-slate-500 text-xs sm:text-sm">
            Filter circles based on your budget, schedule preference, and financial objectives.
          </p>
        </div>
      </div>

      {/* Control Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-200/80 text-xs">
        
        {/* Frequency */}
        <div>
          <label className="block font-bold text-slate-700 mb-1">Schedule Preference</label>
          <select
            value={preferredFrequency}
            onChange={(e) => setPreferredFrequency(e.target.value as any)}
            className="w-full px-3 py-2 bg-white rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-700 font-medium"
          >
            <option value="any">Any Schedule</option>
            <option value="weekly">Weekly Circles</option>
            <option value="fortnightly">Fortnightly Circles</option>
            <option value="monthly">Monthly Circles</option>
          </select>
        </div>

        {/* Max Contribution */}
        <div>
          <label className="block font-bold text-slate-700 mb-1">Max Contribution: £{maxBudget}</label>
          <input
            type="range"
            min={25}
            max={500}
            step={25}
            value={maxBudget}
            onChange={(e) => setMaxBudget(Number(e.target.value))}
            className="w-full accent-emerald-800 cursor-pointer mt-2"
          />
        </div>

        {/* Circle Size */}
        <div>
          <label className="block font-bold text-slate-700 mb-1">Circle Size</label>
          <select
            value={preferredSize}
            onChange={(e) => setPreferredSize(e.target.value === 'any' ? 'any' : Number(e.target.value))}
            className="w-full px-3 py-2 bg-white rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-700 font-medium"
          >
            <option value="any">Any Member Count</option>
            <option value={5}>5 Members</option>
            <option value={10}>10 Members</option>
            <option value={15}>15 Members</option>
            <option value={20}>20 Members</option>
            <option value={25}>25 Members</option>
          </select>
        </div>

        {/* Category */}
        <div>
          <label className="block font-bold text-slate-700 mb-1">Savings Objective</label>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full px-3 py-2 bg-white rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-700 font-medium"
          >
            <option value="any">All Categories</option>
            <option value="Business Builders">Business Builders</option>
            <option value="General Savings">General Savings</option>
            <option value="Emergency Fund">Emergency Fund</option>
            <option value="Christmas Savings">Christmas Savings</option>
            <option value="Workplace Savings">Workplace Savings</option>
          </select>
        </div>

      </div>

      {/* Recommended Matches List */}
      <div className="space-y-4">
        <div className="flex justify-between items-center text-xs text-slate-500 font-semibold">
          <span>{matchedCircles.length} Matched Savings Circles Available</span>
          <span className="text-emerald-800">100% Non-Banking Record Keeping</span>
        </div>

        {matchedCircles.length === 0 ? (
          <div className="text-center py-10 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
            <Search className="w-8 h-8 text-slate-400 mx-auto" />
            <p className="font-bold text-slate-700 text-sm">No exact circle match found for this filter</p>
            <p className="text-xs text-slate-500">Try adjusting your contribution range or member size filter above.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {matchedCircles.map(c => {
              const isFull = c.currentMembers >= c.maximumMembers;
              const handAmount = c.contributionAmount * c.maximumMembers;

              return (
                <div 
                  key={c.circleId}
                  className="p-5 rounded-2xl border border-slate-200 hover:border-emerald-700/60 bg-white shadow-xs hover:shadow-md transition space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-0.5 bg-emerald-100 text-emerald-900 rounded-full text-[10px] font-bold uppercase">
                        {c.category || 'General Savings'}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        c.status === 'open' ? 'bg-emerald-100 text-emerald-800' :
                        c.status === 'ready' ? 'bg-blue-100 text-blue-800' :
                        c.status === 'locked' ? 'bg-amber-100 text-amber-900' :
                        'bg-slate-100 text-slate-700'
                      }`}>
                        Stage: {c.status}
                      </span>
                    </div>

                    <h3 className="font-serif font-bold text-base text-slate-900">{c.circleName}</h3>
                    <p className="text-xs text-slate-600 line-clamp-2">{c.description}</p>

                    <div className="grid grid-cols-2 gap-2 pt-2 text-xs bg-slate-50 p-2.5 rounded-xl">
                      <div>
                        <span className="text-[10px] text-slate-500 block uppercase">Contribution</span>
                        <strong className="text-slate-900 font-bold">£{c.contributionAmount}</strong> / <span className="capitalize">{c.paymentFrequency}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 block uppercase">Scheduled Hand</span>
                        <strong className="text-emerald-800 font-serif font-bold text-sm">£{handAmount.toLocaleString()}</strong>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-500 flex items-center gap-1 text-[11px]">
                      <Users className="w-3.5 h-3.5 text-slate-400" />
                      {c.currentMembers} / {c.maximumMembers} Members
                    </span>

                    {isFull ? (
                      <button
                        onClick={() => onReservePlace(c)}
                        className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs transition flex items-center gap-1"
                      >
                        <BookmarkPlus className="w-3.5 h-3.5" /> Reserve My Place
                      </button>
                    ) : (
                      <button
                        onClick={() => onSelectCircle(c)}
                        className="px-3.5 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-xl text-xs transition flex items-center gap-1"
                      >
                        Apply / Join Circle <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>

    </div>
  );
};
