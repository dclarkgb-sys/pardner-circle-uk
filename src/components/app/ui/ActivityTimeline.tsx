import React from 'react';
import { Calendar, CheckCircle2, DollarSign, FileText, Bell } from 'lucide-react';
import { formatDisplayDate } from '../../../utils/dateUtils';

export interface TimelineItem {
  id: string;
  title: string;
  subtitle?: string;
  date?: string | null;
  timeLabel?: string;
  amount?: string | number;
  type: 'contribution' | 'payout' | 'document' | 'announcement' | 'milestone';
  status?: 'completed' | 'upcoming' | 'due' | 'received';
}

interface ActivityTimelineProps {
  items: TimelineItem[];
  title?: string;
  emptyMessage?: string;
}

export const ActivityTimeline: React.FC<ActivityTimelineProps> = ({
  items,
  title = 'Upcoming Activity',
  emptyMessage = 'No upcoming activity scheduled.',
}) => {
  const safeItems = Array.isArray(items) ? items.filter(Boolean) : [];

  const getIcon = (type: TimelineItem['type'], _status?: string) => {
    switch (type) {
      case 'contribution':
        return <DollarSign className="w-4 h-4 text-emerald-600" />;
      case 'payout':
        return <Calendar className="w-4 h-4 text-amber-500" />;
      case 'document':
        return <FileText className="w-4 h-4 text-blue-600" />;
      case 'milestone':
        return <CheckCircle2 className="w-4 h-4 text-purple-600" />;
      default:
        return <Bell className="w-4 h-4 text-slate-600" />;
    }
  };

  const getStatusChip = (item: TimelineItem) => {
    if (item.status === 'completed') {
      return (
        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
          Completed
        </span>
      );
    }
    if (item.status === 'due') {
      return (
        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
          Due
        </span>
      );
    }
    return null;
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-5 sm:p-6 space-y-4">
      {title && (
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900">{title}</h3>
          <span className="text-xs font-semibold text-slate-500">{safeItems.length} items</span>
        </div>
      )}

      {safeItems.length === 0 ? (
        <p className="text-xs text-slate-500 py-4 text-center">{emptyMessage}</p>
      ) : (
        <div className="space-y-3">
          {safeItems.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 hover:bg-slate-100/80 transition border border-slate-100/80 gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2 rounded-xl bg-white shadow-2xs border border-slate-200 shrink-0">
                  {getIcon(item.type, item.status)}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                      {item.title}
                    </p>
                    {getStatusChip(item)}
                  </div>
                  {item.subtitle && (
                    <p className="text-[11px] text-slate-500 truncate">{item.subtitle}</p>
                  )}
                </div>
              </div>

              <div className="text-right shrink-0">
                {item.amount && (
                  <span className="block font-extrabold text-xs sm:text-sm text-slate-900">
                    {typeof item.amount === 'number' ? `£${item.amount}` : item.amount}
                  </span>
                )}
                <span className="block text-[11px] text-slate-500 font-medium">
                  {item.timeLabel || formatDisplayDate(item.date)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
