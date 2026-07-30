import React from 'react';
import { Award, Sparkles, CheckCircle2 } from 'lucide-react';

export interface BadgeItem {
  id: string;
  name: string;
  emoji: string;
  category: string;
  earned: boolean;
  earnedDate?: string;
}

interface Props {
  badges?: BadgeItem[];
}

export const DEFAULT_COMMUNITY_BADGES: BadgeItem[] = [
  { id: 'badge_1', name: 'First Circle Completed', emoji: '🎉', category: 'Milestone', earned: true, earnedDate: '2025-11-20' },
  { id: 'badge_2', name: 'Five Circles Completed', emoji: '⭐', category: 'Milestone', earned: true, earnedDate: '2026-04-15' },
  { id: 'badge_3', name: 'Ten Circles Completed', emoji: '🏆', category: 'Milestone', earned: false },
  { id: 'badge_4', name: 'Business Builder', emoji: '💼', category: 'Category Goal', earned: true, earnedDate: '2026-06-01' },
  { id: 'badge_5', name: 'Education Saver', emoji: '🎓', category: 'Category Goal', earned: false },
  { id: 'badge_6', name: 'Home Goal Achiever', emoji: '🏡', category: 'Category Goal', earned: false },
  { id: 'badge_7', name: 'Community Champion', emoji: '🌍', category: 'Special', earned: true, earnedDate: '2026-01-10' },
];

export const CommunityBadges: React.FC<Props> = ({ badges = DEFAULT_COMMUNITY_BADGES }) => {
  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-500" />
            <h3 className="font-serif font-bold text-base text-slate-900">Community Recognition</h3>
          </div>
          <p className="text-slate-500 text-xs">Milestones and badges earned through disciplined group savings</p>
        </div>
        <span className="px-2.5 py-1 bg-amber-100 text-amber-900 rounded-full font-bold text-xs">
          {badges.filter(b => b.earned).length} / {badges.length} Unlocked
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        {badges.map((b) => (
          <div
            key={b.id}
            className={`p-3 rounded-2xl border text-center transition space-y-1.5 flex flex-col justify-between ${
              b.earned
                ? 'bg-amber-50/60 border-amber-200 text-slate-900'
                : 'bg-slate-50/80 border-slate-200 text-slate-400 opacity-60'
            }`}
          >
            <span className="text-2xl block">{b.emoji}</span>
            <span className="font-serif font-bold text-[11px] block leading-tight">{b.name}</span>
            {b.earned ? (
              <span className="text-[9px] font-bold text-emerald-800 bg-emerald-100 px-1.5 py-0.5 rounded-full inline-block">
                ✓ Earned
              </span>
            ) : (
              <span className="text-[9px] font-medium text-slate-400 block">
                Locked
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
