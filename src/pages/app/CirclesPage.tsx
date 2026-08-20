import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlusCircle, Search, Filter, Compass, Users } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CircleCard } from '../../components/app/ui/CircleCard';
import { EmptyState } from '../../components/app/ui/EmptyState';

export const CirclesPage: React.FC = () => {
  const { circles } = useApp();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<'active' | 'upcoming' | 'completed'>('active');
  const [searchQuery, setSearchQuery] = useState('');

  const activeCircles = circles.filter((c) => c.status === 'active' || c.status === 'locked');
  const upcomingCircles = circles.filter((c) => c.status === 'open' || c.status === 'pending');
  const completedCircles = circles.filter((c) => c.status === 'completed');

  const getFilteredCircles = () => {
    let currentList = activeTab === 'active' 
      ? activeCircles 
      : activeTab === 'upcoming' 
      ? upcomingCircles 
      : completedCircles;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      currentList = currentList.filter(
        (c) =>
          c.circleName.toLowerCase().includes(q) ||
          c.category?.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q)
      );
    }
    return currentList;
  };

  const displayedCircles = getFilteredCircles();

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">My Circles</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Manage your active, upcoming, and completed savings circles.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/app/create')}
            className="py-2.5 px-4 bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-2 cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Create Circle</span>
          </button>
          <button
            onClick={() => navigate('/app/join')}
            className="py-2.5 px-4 bg-white hover:bg-slate-50 text-slate-800 font-bold text-xs rounded-xl border border-slate-200 shadow-2xs transition flex items-center gap-2 cursor-pointer"
          >
            <Compass className="w-4 h-4 text-emerald-700" />
            <span>Find Circles</span>
          </button>
        </div>
      </div>

      {/* Tabs & Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
        {/* Filter Tabs */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('active')}
            className={`py-2 px-4 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeTab === 'active'
                ? 'bg-emerald-800 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            Active ({activeCircles.length})
          </button>

          <button
            onClick={() => setActiveTab('upcoming')}
            className={`py-2 px-4 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeTab === 'upcoming'
                ? 'bg-emerald-800 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            Upcoming ({upcomingCircles.length})
          </button>

          <button
            onClick={() => setActiveTab('completed')}
            className={`py-2 px-4 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeTab === 'completed'
                ? 'bg-emerald-800 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            Completed ({completedCircles.length})
          </button>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter circles..."
            className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
        </div>
      </div>

      {/* Circle Cards Grid */}
      {displayedCircles.length === 0 ? (
        <EmptyState
          title={`No ${activeTab} circles found`}
          description={
            activeTab === 'active'
              ? 'You are not currently in any active circles. Explore open circles or create your own.'
              : activeTab === 'upcoming'
              ? 'You do not have any upcoming circles waiting to launch.'
              : 'You have not completed any savings cycles yet.'
          }
          icon={Users}
          actionLabel="Explore Open Circles"
          onAction={() => navigate('/app/join')}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayedCircles.map((circle) => (
            <CircleCard
              key={circle.circleId}
              circle={circle}
              onOpen={(id) => navigate(`/app/circles/${id}`)}
              onViewSchedule={() => navigate('/app/hands')}
              onViewPayments={() => navigate('/app/contributions')}
            />
          ))}
        </div>
      )}
    </div>
  );
};
