import React from 'react';
import { Sparkles, DollarSign, UserPlus, CheckCircle2, TrendingUp } from 'lucide-react';

export interface FeedEvent {
  id: string;
  type: 'contribution' | 'join' | 'milestone' | 'payout';
  title: string;
  timestamp: string;
  detail?: string;
  circleName?: string;
}

const DEFAULT_FEED_EVENTS: FeedEvent[] = [
  {
    id: 'feed-1',
    type: 'contribution',
    title: 'Sarah contributed £50',
    timestamp: '14m ago',
    detail: 'On-time monthly instalment recorded',
    circleName: 'Brixton Community Pardner #12',
  },
  {
    id: 'feed-2',
    type: 'join',
    title: 'Michael joined the circle',
    timestamp: '2h ago',
    detail: 'Assigned rotation slot #10 following ID verification',
    circleName: 'Brixton Community Pardner #12',
  },
  {
    id: 'feed-3',
    type: 'milestone',
    title: 'Business Builders reached 80% completion',
    timestamp: 'Yesterday',
    detail: '8 of 10 hands successfully disbursed without default',
    circleName: 'Business Builders UK',
  },
  {
    id: 'feed-4',
    type: 'contribution',
    title: 'David settled £200 contribution',
    timestamp: '2 days ago',
    detail: 'Verified via Direct Bank Settlement',
    circleName: 'Brixton Community Pardner #12',
  },
];

interface CircleFeedProps {
  events?: FeedEvent[];
  title?: string;
}

export const CircleFeed: React.FC<CircleFeedProps> = ({
  events = DEFAULT_FEED_EVENTS,
  title = 'Community Circle Feed',
}) => {
  const getIcon = (type: FeedEvent['type']) => {
    switch (type) {
      case 'contribution':
        return (
          <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-100">
            <DollarSign className="w-3.5 h-3.5" />
          </div>
        );
      case 'join':
        return (
          <div className="p-1.5 rounded-lg bg-blue-50 text-blue-700 border border-blue-100">
            <UserPlus className="w-3.5 h-3.5" />
          </div>
        );
      case 'milestone':
        return (
          <div className="p-1.5 rounded-lg bg-amber-50 text-amber-700 border border-amber-100">
            <TrendingUp className="w-3.5 h-3.5" />
          </div>
        );
      default:
        return (
          <div className="p-1.5 rounded-lg bg-slate-50 text-slate-700 border border-slate-100">
            <CheckCircle2 className="w-3.5 h-3.5" />
          </div>
        );
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-emerald-50 text-emerald-800 rounded-xl border border-emerald-100">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">{title}</h3>
            <p className="text-xs text-slate-500 font-medium">Live community milestones and activities</p>
          </div>
        </div>
        <span className="text-[11px] font-semibold text-slate-400">Live Stream</span>
      </div>

      <div className="divide-y divide-slate-100">
        {events.map((event) => (
          <div key={event.id} className="py-3 flex items-start gap-3 first:pt-1 last:pb-0">
            {getIcon(event.type)}
            <div className="min-w-0 flex-1 space-y-0.5">
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                  {event.title}
                </p>
                <span className="text-[10px] text-slate-400 whitespace-nowrap shrink-0">
                  {event.timestamp}
                </span>
              </div>
              {event.detail && (
                <p className="text-[11px] text-slate-500 line-clamp-1">{event.detail}</p>
              )}
              {event.circleName && (
                <span className="inline-block text-[10px] font-medium text-slate-400">
                  {event.circleName}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
