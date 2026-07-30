import React from 'react';
import { Award, Crown, Medal, ShieldCheck } from 'lucide-react';

export type OrganiserBadgeTier = 'new' | 'trusted' | 'experienced' | 'community_leader' | 'elite';

interface Props {
  tier?: OrganiserBadgeTier;
  completedCircles?: number;
  size?: 'sm' | 'md' | 'lg';
}

export const OrganiserBadge: React.FC<Props> = ({ tier = 'elite', completedCircles = 12, size = 'md' }) => {
  const badgeConfig = {
    new: {
      label: 'New Organiser',
      emoji: '🏅',
      color: 'bg-slate-100 text-slate-800 border-slate-300',
      icon: Award
    },
    trusted: {
      label: 'Trusted Organiser',
      emoji: '🥉',
      color: 'bg-amber-100 text-amber-950 border-amber-300',
      icon: Medal
    },
    experienced: {
      label: 'Experienced Organiser',
      emoji: '🥈',
      color: 'bg-slate-200 text-slate-900 border-slate-400',
      icon: Medal
    },
    community_leader: {
      label: 'Community Leader',
      emoji: '🥇',
      color: 'bg-amber-200 text-amber-950 border-amber-400',
      icon: Crown
    },
    elite: {
      label: 'Elite Organiser',
      emoji: '👑',
      color: 'bg-emerald-900 text-amber-300 border-emerald-700 shadow-xs',
      icon: Crown
    }
  };

  const config = badgeConfig[tier] || badgeConfig.elite;

  if (size === 'sm') {
    return (
      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${config.color}`}>
        <span>{config.emoji}</span>
        <span>{config.label}</span>
      </span>
    );
  }

  return (
    <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold border ${config.color}`}>
      <span className="text-base leading-none">{config.emoji}</span>
      <div className="flex flex-col text-left">
        <span className="leading-tight">{config.label}</span>
        {completedCircles > 0 && (
          <span className="text-[9px] opacity-80 font-semibold">{completedCircles} Circles Successfully Administered</span>
        )}
      </div>
    </div>
  );
};
