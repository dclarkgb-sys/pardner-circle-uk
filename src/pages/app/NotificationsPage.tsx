import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Bell, 
  CheckCheck, 
  CreditCard, 
  Calendar, 
  Users, 
  AlertTriangle,
  ArrowRight,
  Sparkles,
  Check,
  CircleAlert
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AppNotification } from '../../types';

export const NotificationsPage: React.FC = () => {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useApp();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  // Custom standard notifications mapped to Master Prompt Section 13:
  const defaultItems: Array<{
    id: string;
    type: 'due_soon' | 'payment_received' | 'hand_payout' | 'member_joined' | 'action_required';
    title: string;
    message: string;
    date: string;
    read: boolean;
    actionLabel?: string;
    actionRoute?: string;
  }> = [
    {
      id: 'notif-1',
      type: 'due_soon',
      title: 'Contribution due in 3 days',
      message: 'Your monthly contribution of £200 for Brixton Community Pardner #12 is due on Friday 28 August.',
      date: '2 hours ago',
      read: false,
      actionLabel: 'Pay £200 Now',
      actionRoute: '/app/contributions',
    },
    {
      id: 'notif-2',
      type: 'hand_payout',
      title: 'Hand payout coming up',
      message: 'You are positioned at Hand #4! Lump sum disbursement of £2,000 is scheduled for 15 September 2026.',
      date: 'Yesterday',
      read: false,
      actionLabel: 'View Hand Schedule',
      actionRoute: '/app/hands',
    },
    {
      id: 'notif-3',
      type: 'action_required',
      title: 'Action required on circle',
      message: 'Please review and countersign the updated Hand Allocation Agreement for Brixton Community Pardner #12.',
      date: '3 days ago',
      read: false,
      actionLabel: 'Review Agreement',
      actionRoute: '/app/documents',
    },
    {
      id: 'notif-4',
      type: 'member_joined',
      title: 'New circle member joined',
      message: 'Hannah Clarke was verified and joined Brixton Community Pardner #12 (Round 8).',
      date: '5 days ago',
      read: true,
      actionLabel: 'View Circle',
      actionRoute: '/app/circles',
    },
    {
      id: 'notif-5',
      type: 'payment_received',
      title: 'Payment received & verified',
      message: 'Your payment of £200 for Round 7 was recorded and verified on the non-custodial ledger.',
      date: '15 July 2026',
      read: true,
      actionLabel: 'Download Receipt',
      actionRoute: '/app/documents',
    },
  ];

  const [items, setItems] = useState(defaultItems);

  const unreadCount = items.filter((n) => !n.read).length;

  const displayed = filter === 'unread'
    ? items.filter((n) => !n.read)
    : items;

  const markAllRead = () => {
    setItems((prev) => prev.map((item) => ({ ...item, read: true })));
    markAllNotificationsRead();
  };

  const toggleItemRead = (id: string) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, read: true } : item))
    );
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'due_soon':
        return <CreditCard className="w-5 h-5 text-amber-700" />;
      case 'payment_received':
        return <Check className="w-5 h-5 text-emerald-700" />;
      case 'hand_payout':
        return <Calendar className="w-5 h-5 text-emerald-800" />;
      case 'member_joined':
        return <Users className="w-5 h-5 text-blue-700" />;
      case 'action_required':
        return <CircleAlert className="w-5 h-5 text-orange-600" />;
      default:
        return <Bell className="w-5 h-5 text-slate-600" />;
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Notifications & Reminders</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Real-time contribution alerts, rotation payouts, and circle governance notices.
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={markAllRead}
            className="py-2 px-4 bg-white hover:bg-slate-50 text-slate-800 font-bold text-xs rounded-xl border border-slate-200 shadow-2xs transition flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
          >
            <CheckCheck className="w-4 h-4 text-emerald-700" />
            <span>Mark all as read</span>
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
        <button
          onClick={() => setFilter('all')}
          className={`py-2 px-4 rounded-xl text-xs font-bold transition cursor-pointer ${
            filter === 'all'
              ? 'bg-emerald-800 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          All Notifications ({items.length})
        </button>

        <button
          onClick={() => setFilter('unread')}
          className={`py-2 px-4 rounded-xl text-xs font-bold transition cursor-pointer ${
            filter === 'unread'
              ? 'bg-emerald-800 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          Unread ({unreadCount})
        </button>
      </div>

      {/* Notifications List */}
      <div className="space-y-3">
        {displayed.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 text-slate-500 text-xs">
            No notifications in this view.
          </div>
        ) : (
          displayed.map((item) => (
            <div
              key={item.id}
              onClick={() => toggleItemRead(item.id)}
              className={`p-4 sm:p-5 rounded-2xl border transition flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer ${
                item.read
                  ? 'bg-white border-slate-200/80 hover:bg-slate-50'
                  : 'bg-emerald-50/60 border-emerald-200 shadow-xs ring-1 ring-emerald-500/20'
              }`}
            >
              <div className="flex items-start gap-3.5">
                <div
                  className={`p-2.5 rounded-xl shrink-0 ${
                    item.read ? 'bg-slate-100 text-slate-600' : 'bg-white shadow-xs text-emerald-800'
                  }`}
                >
                  {getIcon(item.type)}
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h4 className={`text-sm ${item.read ? 'font-semibold text-slate-800' : 'font-extrabold text-slate-900'}`}>
                      {item.title}
                    </h4>
                    {!item.read && (
                      <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed max-w-2xl">{item.message}</p>
                  <span className="text-[11px] text-slate-400 font-medium block pt-0.5">
                    {item.date}
                  </span>
                </div>
              </div>

              {item.actionLabel && (
                <div className="self-end sm:self-center shrink-0">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleItemRead(item.id);
                      if (item.actionRoute) navigate(item.actionRoute);
                    }}
                    className={`py-2 px-3.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                      item.read
                        ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                        : 'bg-emerald-800 hover:bg-emerald-700 text-white shadow-xs'
                    }`}
                  >
                    <span>{item.actionLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default NotificationsPage;
