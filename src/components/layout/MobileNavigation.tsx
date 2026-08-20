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
      label: 'Notifications', 
      icon: Bell,
      badge: unreadCount > 0 ? unreadCount : undefined 
    },
    { to: '/app/profile', label: 'Profile', icon: User },
  ];

  return (
    <nav 
      id="mobile-bottom-navigation"
      aria-label="Mobile Navigation"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 px-2 py-1 flex items-center justify-around shadow-lg select-none pb-[calc(0.25rem+env(safe-area-inset-bottom,0px))]"
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        return (
          <NavLink
            key={tab.to}
            to={tab.to}
            end={tab.end}
            id={`mobile-nav-${tab.label.toLowerCase()}`}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center min-w-[56px] min-h-[44px] px-2 py-1 rounded-xl text-[10px] font-semibold transition-all relative cursor-pointer ${
                isActive
                  ? 'text-emerald-600 font-extrabold'
                  : 'text-slate-500 hover:text-slate-900 active:scale-95'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <div className="relative flex items-center justify-center">
                  <Icon
                    className={`w-5 h-5 transition-all duration-150 ${
                      isActive
                        ? 'scale-110 text-emerald-600 drop-shadow-[0_1px_3px_rgba(5,150,105,0.25)]'
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                  />
                  {tab.badge !== undefined && (
                    <span 
                      aria-label={`${tab.badge} unread notifications`}
                      className="absolute -top-1 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-amber-500 text-slate-950 text-[9px] font-extrabold flex items-center justify-center shadow-xs"
                    >
                      {tab.badge > 99 ? '99+' : tab.badge}
                    </span>
                  )}
                </div>
                <span
                  className={`mt-1 tracking-tight leading-none ${
                    isActive ? 'font-extrabold text-emerald-600' : 'text-slate-600'
                  }`}
                >
                  {tab.label}
                </span>
                {isActive && (
                  <span className="w-1.5 h-1.5 bg-emerald-600 rounded-full mt-0.5 animate-in fade-in zoom-in duration-150" />
                )}
              </>
            )}
          </NavLink>
        );
      })}
    </nav>
  );
};

export default MobileNavigation;
