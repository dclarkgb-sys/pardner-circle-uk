import React, { useState } from 'react';
import { 
  Users, 
  Search, 
  BookmarkPlus, 
  ArrowRight, 
  Lock, 
  CheckCircle2, 
  Clock, 
  Sparkles, 
  Filter, 
  Layers, 
  Calendar,
  AlertCircle
} from 'lucide-react';
import { Circle, CircleStatus } from '../../types';
import { AffordabilityModal } from '../common/AffordabilityModal';

interface Props {
  circles: Circle[];
  onJoinRequest: (circleId: string) => void;
  onReservePlace: (circle: Circle) => void;
}

export const CircleExplorer: React.FC<Props> = ({ circles, onJoinRequest, onReservePlace }) => {
  const [selectedStage, setSelectedStage] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Selected Circle for Affordability Acknowledgement Modal
  const [pendingCircleForAffordability, setPendingCircleForAffordability] = useState<Circle | null>(null);

  const filteredCircles = circles.filter(c => {
    if (selectedStage !== 'all' && c.status !== selectedStage) return false;
    if (selectedCategory !== 'all' && c.category !== selectedCategory) return false;
    if (searchTerm) {
      const query = searchTerm.toLowerCase();
      return (
        c.circleName.toLowerCase().includes(query) ||
        c.description.toLowerCase().includes(query) ||
        (c.category && c.category.toLowerCase().includes(query))
      );
    }
    return true;
  });

  const getStageBadge = (status: CircleStatus) => {
    switch (status) {
      case 'open':
        return <span className="px-2.5 py-0.5 bg-emerald-100 text-emerald-800 rounded-full text-[10px] font-bold uppercase flex items-center gap-1"><Clock className="w-3 h-3" /> Stage 1: OPEN</span>;
      case 'ready':
        return <span className="px-2.5 py-0.5 bg-blue-100 text-blue-800 rounded-full text-[10px] font-bold uppercase flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Stage 2: READY</span>;
      case 'locked':
        return <span className="px-2.5 py-0.5 bg-amber-100 text-amber-900 rounded-full text-[10px] font-bold uppercase flex items-center gap-1"><Lock className="w-3 h-3" /> Stage 3: LOCKED</span>;
      case 'active':
        return <span className="px-2.5 py-0.5 bg-emerald-800 text-amber-300 rounded-full text-[10px] font-bold uppercase flex items-center gap-1"><Sparkles className="w-3 h-3" /> Stage 4: ACTIVE</span>;
      case 'completed':
        return <span className="px-2.5 py-0.5 bg-slate-200 text-slate-700 rounded-full text-[10px] font-bold uppercase flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Stage 5: COMPLETED</span>;
      default:
        return <span className="px-2.5 py-0.5 bg-slate-100 text-slate-600 rounded-full text-[10px] font-bold uppercase">{status}</span>;
    }
  };

  return (
    <div className="space-y-8 py-8">
      
      {/* Title section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 text-white p-6 sm:p-8 rounded-3xl border border-slate-800 shadow-xl">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500/20 text-amber-300 rounded-full text-xs font-bold border border-amber-400/30">
            <Layers className="w-3.5 h-3.5 text-amber-400" /> Circle Lifecycle Explorer
          </div>
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white">
            Explore Open & Active Savings Circles
          </h2>
          <p className="text-slate-300 text-xs sm:text-sm max-w-xl">
            Browse savings circles across 5 distinct lifecycle stages: Open, Ready, Locked, Active, and Completed.
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search circle or goal..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-700 bg-slate-950 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200 pb-4 text-xs font-semibold">
        
        {/* Stage Filter */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'all', label: 'All Circles' },
            { id: 'open', label: 'Stage 1: Open' },
            { id: 'ready', label: 'Stage 2: Ready' },
            { id: 'locked', label: 'Stage 3: Locked' },
            { id: 'active', label: 'Stage 4: Active' },
            { id: 'completed', label: 'Stage 5: Completed' }
          ].map(stage => (
            <button
              key={stage.id}
              onClick={() => setSelectedStage(stage.id)}
              className={`px-3 py-1.5 rounded-xl transition cursor-pointer ${
                selectedStage === stage.id
                  ? 'bg-emerald-800 text-amber-300 font-bold shadow-xs'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              {stage.label}
            </button>
          ))}
        </div>

        {/* Category Filter */}
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none"
        >
          <option value="all">All Categories</option>
          <option value="General Savings">General Savings</option>
          <option value="Business Builders">Business Builders</option>
          <option value="Emergency Fund">Emergency Fund</option>
          <option value="Christmas Savings">Christmas Savings</option>
          <option value="Workplace Savings">Workplace Savings</option>
        </select>
      </div>

      {/* Circles Grid */}
      {filteredCircles.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 border border-slate-200 text-center space-y-2 shadow-xs">
          <Users className="w-8 h-8 text-slate-400 mx-auto" />
          <h3 className="font-serif font-bold text-base text-slate-900">
            No Savings Circles Available
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            {circles.length === 0
              ? 'No public or joined circles are currently active. Sign in to create a circle or join one by invitation.'
              : 'No circles match your current search or lifecycle filters.'}
          </p>
        </div>
      ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCircles.map(c => {
          const isFull = c.currentMembers >= c.maximumMembers;
          const handPot = c.contributionAmount * c.maximumMembers;

          return (
            <div 
              key={c.circleId}
              className="bg-white rounded-3xl p-6 border border-slate-200 hover:border-emerald-700/60 shadow-xs hover:shadow-lg transition space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 bg-emerald-50 text-emerald-900 border border-emerald-200 rounded-full text-[10px] font-bold">
                    {c.category || 'General Savings'}
                  </span>
                  {getStageBadge(c.status)}
                </div>

                <div>
                  <h3 className="font-serif font-bold text-lg text-slate-900">{c.circleName}</h3>
                  <p className="text-xs text-slate-600 line-clamp-2 mt-1">{c.description}</p>
                </div>

                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 text-xs space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">Contribution:</span>
                    <span className="font-bold text-slate-900">£{c.contributionAmount} / <span className="capitalize">{c.paymentFrequency}</span></span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">Circle Size:</span>
                    <span className="font-bold text-slate-900">{c.maximumMembers} Members</span>
                  </div>
                  <div className="flex justify-between items-center pt-1 border-t border-slate-200/60">
                    <span className="text-slate-500 font-bold">Scheduled Hand Pot:</span>
                    <span className="font-serif font-bold text-emerald-800 text-sm">£{handPot.toLocaleString()}</span>
                  </div>
                </div>

                {/* Status Notice */}
                {c.status === 'locked' && (
                  <div className="p-2.5 bg-amber-50 text-amber-950 text-[11px] rounded-xl border border-amber-200 flex items-center gap-1.5 font-medium">
                    <Lock className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                    <span>Schedule fixed & locked. Full circle transparency active.</span>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500 text-[11px] font-medium">
                  {c.currentMembers} / {c.maximumMembers} Members Joined
                </span>

                {isFull ? (
                  <div className="space-y-1 text-right">
                    <button
                      onClick={() => onReservePlace(c)}
                      className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs transition flex items-center gap-1 cursor-pointer"
                    >
                      <BookmarkPlus className="w-3.5 h-3.5" /> Reserve My Place
                    </button>
                    {c.nextCircleName && (
                      <span className="block text-[10px] text-slate-400 font-normal">
                        Next: {c.nextCircleName}
                      </span>
                    )}
                  </div>
                ) : c.status === 'completed' ? (
                  <span className="px-3 py-1 bg-slate-100 text-slate-500 font-bold rounded-lg text-xs">
                    Completed
                  </span>
                ) : (
                  <button
                    onClick={() => setPendingCircleForAffordability(c)}
                    className="px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-xl text-xs transition flex items-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    Apply to Join <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
      )}

      {/* Affordability Modal */}
      {pendingCircleForAffordability && (
        <AffordabilityModal
          circle={pendingCircleForAffordability}
          onConfirm={() => {
            onJoinRequest(pendingCircleForAffordability.circleId);
            setPendingCircleForAffordability(null);
          }}
          onClose={() => setPendingCircleForAffordability(null)}
        />
      )}

    </div>
  );
};
