import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, CreditCard, Bell, User } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const MobileNavigation: React.FC = () => {
  const { notifications } = useApp();
  const unreadCount = notifications.filter((n) => !n.read).length;

  const tabs = [
    { to: '/app', label: 'Home', icon: LayoutDashboard, end: true },
    { to: '/app/circles', label: 'Circles', icon: Users },
    { to: '/app/contributions', label: 'Payments', icon: CreditCard },
    { 
      to: '/app/notifications', 
      label: 'Activity', 
      icon: Bell,
      badge: unreadCount > 0 ? unreadCount : undefined 
    },
    { to: '/app/profile', label: 'Profile', icon: User },
  ];

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200/90 px-2 py-1.5 flex items-center justify-around shadow-lg">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        return (
          <NavLink
            key={tab.to}
            to={tab.to}
            end={tab.end}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center py-1 px-3 rounded-xl text-[10px] font-bold transition-all relative ${
                isActive
                  ? 'text-emerald-800 font-extrabold'
                  : 'text-slate-500 hover:text-slate-900'
              }`
            }
          >
            <div className="relative">
              <Icon className="w-5 h-5" />
              {tab.badge !== undefined && (
                <span className="absolute -top-1 -right-2 w-4 h-4 rounded-full bg-amber-500 text-slate-950 text-[9px] font-extrabold flex items-center justify-center">
                  {tab.badge}
                </span>
              )}
            </div>
            <span className="mt-0.5">{tab.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
};
