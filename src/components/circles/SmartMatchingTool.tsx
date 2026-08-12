import React, { useState } from 'react';
import {
  Sparkles,
  Search,
  SlidersHorizontal,
  CheckCircle2,
  ShieldCheck,
  Users,
  Calendar,
  ArrowRight,
  BookmarkPlus,
  RefreshCw,
  Tag,
  Flame,
  Filter,
} from 'lucide-react';
import { Circle, PaymentFrequency } from '../../types';

interface Props {
  circles: Circle[];
  onSelectCircle: (circle: Circle) => void;
  onReservePlace: (circle: Circle) => void;
}

const SAVINGS_OBJECTIVES = [
  'All Objectives',
  'Business Builders',
  'General Savings',
  'Emergency Fund',
  'Christmas Savings',
  'Workplace Savings',
  'Property Deposit',
];

export const SmartMatchingTool: React.FC<Props> = ({ circles, onSelectCircle, onReservePlace }) => {
  const [minContribution, setMinContribution] = useState<number>(20);
  const [maxContribution, setMaxContribution] = useState<number>(300);
  const [preferredFrequency, setPreferredFrequency] = useState<PaymentFrequency | 'any'>('monthly');
  const [preferredSize, setPreferredSize] = useState<string>('any');
  const [selectedObjective, setSelectedObjective] = useState<string>('All Objectives');

  const [isMatching, setIsMatching] = useState(false);

  // Calculate Match Score and filter circles
  const getCircleMatchScore = (c: Circle): number => {
    let score = 50; // Base score

    // Frequency match
    if (preferredFrequency === 'any' || c.paymentFrequency === preferredFrequency) {
      score += 20;
    }

    // Contribution range match
    if (c.contributionAmount >= minContribution && c.contributionAmount <= maxContribution) {
      score += 20;
    } else {
      const distance = Math.min(
        Math.abs(c.contributionAmount - minContribution),
        Math.abs(c.contributionAmount - maxContribution)
      );
      score -= Math.min(30, Math.floor(distance / 10));
    }

    // Size match
    if (preferredSize === 'small' && c.maximumMembers <= 6) score += 10;
    else if (preferredSize === 'medium' && c.maximumMembers >= 7 && c.maximumMembers <= 12) score += 10;
    else if (preferredSize === 'large' && c.maximumMembers >= 13) score += 10;
    else if (preferredSize === 'any') score += 5;

    // Objective tag match
    if (selectedObjective !== 'All Objectives' && c.category === selectedObjective) {
      score += 10;
    }

    return Math.max(20, Math.min(99, score));
  };

  // Filter matched circles
  const matchedCircles = circles
    .map((c) => ({
      circle: c,
      matchScore: getCircleMatchScore(c),
    }))
    .filter(({ circle: c }) => {
      if (preferredFrequency !== 'any' && c.paymentFrequency !== preferredFrequency) return false;
      if (c.contributionAmount < minContribution || c.contributionAmount > maxContribution) return false;
      if (selectedObjective !== 'All Objectives' && c.category !== selectedObjective) return false;
      if (preferredSize === 'small' && c.maximumMembers > 6) return false;
      if (preferredSize === 'medium' && (c.maximumMembers < 7 || c.maximumMembers > 12)) return false;
      if (preferredSize === 'large' && c.maximumMembers < 13) return false;
      return true;
    })
    .sort((a, b) => b.matchScore - a.matchScore);

  const handleMatchMeClick = () => {
    setIsMatching(true);
    setTimeout(() => {
      setIsMatching(false);
    }, 450);
  };

  const resetFilters = () => {
    setMinContribution(20);
    setMaxContribution(300);
    setPreferredFrequency('any');
    setPreferredSize('any');
    setSelectedObjective('All Objectives');
  };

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
            Configure your savings budget, frequency, circle capacity, and savings goals to compute your perfect match.
          </p>
        </div>

        <button
          type="button"
          onClick={resetFilters}
          className="self-start sm:self-auto px-3 py-1.5 text-xs text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 font-semibold rounded-xl transition flex items-center gap-1 cursor-pointer"
        >
          <RefreshCw className="w-3 h-3" /> Reset Filters
        </button>
      </div>

      {/* Filter Control Box */}
      <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-5">
        
        {/* Row 1: Frequency, Circle Size, Contribution Range Slider */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs">
          
          {/* Frequency Selector */}
          <div className="space-y-1.5">
            <label className="block font-bold text-slate-800 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-emerald-700" /> Frequency Selector
            </label>
            <div className="grid grid-cols-4 gap-1 bg-white p-1 rounded-xl border border-slate-200">
              {[
                { label: 'Any', value: 'any' },
                { label: 'Weekly', value: 'weekly' },
                { label: 'Fortnightly', value: 'fortnightly' },
                { label: 'Monthly', value: 'monthly' },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setPreferredFrequency(opt.value as any)}
                  className={`py-1.5 px-1 rounded-lg text-[11px] font-semibold transition text-center cursor-pointer ${
                    preferredFrequency === opt.value
                      ? 'bg-emerald-800 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Circle Size Selector */}
          <div className="space-y-1.5">
            <label className="block font-bold text-slate-800 flex items-center gap-1">
              <Users className="w-3.5 h-3.5 text-emerald-700" /> Circle Size Selector
            </label>
            <div className="grid grid-cols-4 gap-1 bg-white p-1 rounded-xl border border-slate-200">
              {[
                { label: 'Any Size', value: 'any' },
                { label: '3-6 Small', value: 'small' },
                { label: '7-12 Med', value: 'medium' },
                { label: '13+ Large', value: 'large' },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setPreferredSize(opt.value)}
                  className={`py-1.5 px-1 rounded-lg text-[11px] font-semibold transition text-center cursor-pointer ${
                    preferredSize === opt.value
                      ? 'bg-emerald-800 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Contribution Range Slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label className="font-bold text-slate-800 flex items-center gap-1">
                <Filter className="w-3.5 h-3.5 text-emerald-700" /> Contribution Range Slider
              </label>
              <span className="font-serif font-bold text-emerald-800 text-xs">
                £{minContribution} – £{maxContribution}
              </span>
            </div>

            <div className="space-y-1 bg-white p-2.5 rounded-xl border border-slate-200">
              <div className="flex items-center gap-2 text-[11px] text-slate-500">
                <span>Min: £{minContribution}</span>
                <input
                  type="range"
                  min={10}
                  max={200}
                  step={10}
                  value={minContribution}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (val < maxContribution) setMinContribution(val);
                  }}
                  className="w-full accent-emerald-800 cursor-pointer"
                />
              </div>

              <div className="flex items-center gap-2 text-[11px] text-slate-500">
                <span>Max: £{maxContribution}</span>
                <input
                  type="range"
                  min={50}
                  max={1000}
                  step={25}
                  value={maxContribution}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (val > minContribution) setMaxContribution(val);
                  }}
                  className="w-full accent-emerald-800 cursor-pointer"
                />
              </div>
            </div>
          </div>

        </div>

        {/* Row 2: Savings Objective Tags */}
        <div className="space-y-2 border-t border-slate-200/60 pt-3">
          <label className="block text-xs font-bold text-slate-800 flex items-center gap-1.5">
            <Tag className="w-3.5 h-3.5 text-amber-600" /> Savings Objective Tags
          </label>
          <div className="flex flex-wrap gap-1.5">
            {SAVINGS_OBJECTIVES.map((tag) => {
              const isActive = selectedObjective === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSelectedObjective(tag)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition cursor-pointer ${
                    isActive
                      ? 'bg-amber-500 text-slate-950 shadow-xs border border-amber-600'
                      : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </div>

        {/* Action Row: Match Me Button */}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-200/60">
          <div className="text-xs text-slate-500 font-medium">
            Showing <strong className="text-slate-900 font-bold">{matchedCircles.length}</strong> matching circles matching your selected criteria.
          </div>

          <button
            type="button"
            onClick={handleMatchMeClick}
            disabled={isMatching}
            className="w-full sm:w-auto px-6 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-amber-300 font-bold text-xs rounded-xl shadow-md hover:shadow-lg transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {isMatching ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-amber-300" />
                Computing Ideal Matches...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-amber-400" />
                Match Me
              </>
            )}
          </button>
        </div>

      </div>

      {/* Recommended Matches List */}
      <div className="space-y-4">
        <div className="flex justify-between items-center text-xs text-slate-500 font-semibold">
          <span className="text-slate-700 font-bold">
            {matchedCircles.length} Matched Savings Circles Available
          </span>
          <span className="text-emerald-800 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" /> 100% Non-Banking Record Keeping
          </span>
        </div>

        {matchedCircles.length === 0 ? (
          <div className="text-center py-10 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
            <Search className="w-8 h-8 text-slate-400 mx-auto" />
            <p className="font-bold text-slate-700 text-sm">No exact circle match found for this filter</p>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Try broadening your contribution range, changing your schedule preference, or selecting "All Objectives".
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-2 px-4 py-1.5 bg-emerald-800 text-white font-bold text-xs rounded-xl hover:bg-emerald-900 transition"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {matchedCircles.map(({ circle: c, matchScore }, idx) => {
              const isFull = c.currentMembers >= c.maximumMembers;
              const handAmount = c.contributionAmount * c.maximumMembers;
              const isTopMatch = idx === 0 && matchScore >= 80;

              return (
                <div
                  key={c.circleId}
                  className={`p-5 rounded-2xl border bg-white shadow-xs hover:shadow-md transition space-y-3 flex flex-col justify-between relative ${
                    isTopMatch
                      ? 'border-emerald-700 ring-1 ring-emerald-700/30'
                      : 'border-slate-200 hover:border-emerald-700/50'
                  }`}
                >
                  <div className="space-y-2">
                    {/* Top Row: Category + Match Badge */}
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-0.5 bg-emerald-100 text-emerald-900 rounded-full text-[10px] font-bold uppercase">
                        {c.category || 'General Savings'}
                      </span>

                      <div className="flex items-center gap-1.5">
                        {isTopMatch && (
                          <span className="px-2 py-0.5 bg-amber-500 text-slate-950 font-extrabold text-[9px] rounded-md uppercase tracking-wide flex items-center gap-1">
                            <Flame className="w-3 h-3 text-slate-950 fill-slate-950" /> Best Match
                          </span>
                        )}
                        <span className="px-2.5 py-0.5 bg-amber-100 text-amber-900 border border-amber-300 font-extrabold text-[10px] rounded-full flex items-center gap-1">
                          <Sparkles className="w-3 h-3 text-amber-600" /> {matchScore}% Match
                        </span>
                      </div>
                    </div>

                    <h3 className="font-serif font-bold text-base text-slate-900">{c.circleName}</h3>
                    <p className="text-xs text-slate-600 line-clamp-2">{c.description}</p>

                    <div className="grid grid-cols-2 gap-2 pt-2 text-xs bg-slate-50 p-2.5 rounded-xl">
                      <div>
                        <span className="text-[10px] text-slate-500 block uppercase font-medium">Contribution</span>
                        <strong className="text-slate-900 font-bold">£{c.contributionAmount}</strong> /{' '}
                        <span className="capitalize">{c.paymentFrequency}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 block uppercase font-medium">Scheduled Hand</span>
                        <strong className="text-emerald-800 font-serif font-bold text-sm">
                          £{handAmount.toLocaleString()}
                        </strong>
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
                        className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs transition flex items-center gap-1 cursor-pointer"
                      >
                        <BookmarkPlus className="w-3.5 h-3.5" /> Reserve My Place
                      </button>
                    ) : (
                      <button
                        onClick={() => onSelectCircle(c)}
                        className="px-3.5 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-xl text-xs transition flex items-center gap-1 cursor-pointer"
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

