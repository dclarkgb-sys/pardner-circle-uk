import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Compass, 
  PlusCircle, 
  CreditCard, 
  Calendar, 
  Bell, 
  FileText, 
  History, 
  User, 
  Settings, 
  HelpCircle, 
  LogOut,
  ShieldCheck,
  BarChart3
} from 'lucide-react';
import { Logo } from '../common/Logo';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';

export interface SidebarProps {
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ onCloseMobile }) => {
  const { logout, userProfile } = useAuth();
  const { notifications } = useApp();
  const navigate = useNavigate();

  const unreadCount = notifications.filter(n => !n.read).length;

  const mainNavItems = [
    { to: '/app', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/app/circles', label: 'My Circles', icon: Users },
    { to: '/app/join', label: 'Explore Circles', icon: Compass },
    { to: '/app/create', label: 'Create Circle', icon: PlusCircle },
    { to: '/app/contributions', label: 'Contributions', icon: CreditCard },
    { to: '/app/hands', label: 'Hand Schedule', icon: Calendar },
    { 
      to: '/app/notifications', 
      label: 'Notifications', 
      icon: Bell,
      badge: unreadCount > 0 ? unreadCount : undefined 
    },
    { to: '/app/documents', label: 'Documents & Vault', icon: FileText },
    { to: '/app/payments', label: 'Payment History', icon: History },
    { to: '/app/reports', label: 'Reports & Cash Flow', icon: BarChart3 },
  ];

  const secondaryNavItems = [
    { to: '/app/profile', label: 'My Profile', icon: User },
    { to: '/app/kyc', label: 'Identity & KYC', icon: ShieldCheck },
    { to: '/app/settings', label: 'Account Settings', icon: Settings },
  ];

  const handleLogout = async () => {
    if (onCloseMobile) onCloseMobile();
    await logout();
    navigate('/login');
  };

  const navLinkClasses = ({ isActive }: { isActive: boolean }) =>
    `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-150 ${
      isActive
        ? 'bg-emerald-800 text-white shadow-xs font-bold'
        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
    }`;

  return (
    <aside className="w-64 bg-white border-r border-slate-200/90 h-screen flex flex-col justify-between shrink-0 overflow-y-auto select-none">
      {/* Brand Header */}
      <div className="p-5 border-b border-slate-100">
        <NavLink to="/app" onClick={onCloseMobile} className="block">
          <Logo variant="horizontal" size="sm" theme="light" showTagline={false} />
        </NavLink>
      </div>

      {/* Navigation Sections */}
      <div className="p-4 space-y-6 flex-1">
        {/* Core Navigation */}
        <div className="space-y-1">
          <span className="px-3 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
            Platform
          </span>
          <nav className="space-y-1 mt-1">
            {mainNavItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={onCloseMobile}
                  className={navLinkClasses}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </div>
                  {item.badge !== undefined && (
                    <span className="px-1.5 py-0.5 text-[10px] font-extrabold bg-amber-500 text-slate-950 rounded-full">
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Account & Preferences */}
        <div className="space-y-1">
          <span className="px-3 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
            Account
          </span>
          <nav className="space-y-1 mt-1">
            {secondaryNavItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={onCloseMobile}
                  className={navLinkClasses}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </div>
                </NavLink>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Bottom Footer / Help & Logout */}
      <div className="p-4 border-t border-slate-100 bg-slate-50/70 space-y-2">
        <NavLink
          to="/app/support"
          onClick={onCloseMobile}
          className="flex items-center gap-3 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 rounded-xl hover:bg-slate-200/60 transition"
        >
          <HelpCircle className="w-4 h-4 text-emerald-700" />
          <span>Help & Support</span>
        </NavLink>

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl transition cursor-pointer text-left"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>

        {/* User Mini Bar */}
        {userProfile && (
          <div className="pt-2 border-t border-slate-200/60 flex items-center gap-2.5 px-2">
            <div className="w-7 h-7 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-800 font-extrabold text-xs flex items-center justify-center shrink-0">
              {userProfile.displayName ? userProfile.displayName.charAt(0).toUpperCase() : 'U'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-slate-800 truncate">{userProfile.displayName || 'Member'}</p>
              <p className="text-[10px] text-slate-500 truncate">{userProfile.email}</p>
            </div>
          </div>
        )}

        {/* Mini Trust Stamp */}
        <div className="pt-1 text-[10px] text-slate-400 flex items-center gap-1.5 px-2">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span className="truncate">UK Community Savings Standard</span>
        </div>
      </div>
    </aside>
  );
};
