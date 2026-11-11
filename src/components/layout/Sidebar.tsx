import React, { useState } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Compass, 
  PlusCircle, 
  CreditCard, 
  Calendar, 
  History, 
  Activity, 
  Bell, 
  FileText, 
  BarChart3, 
  User, 
  Settings, 
  HelpCircle, 
  LogOut, 
  ShieldAlert, 
  ChevronLeft, 
  ChevronRight,
  ShieldCheck,
  Sparkles,
  Zap
} from 'lucide-react';
import { Logo } from '../common/Logo';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';

export interface SidebarProps {
  onCloseMobile?: () => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  onCloseMobile, 
  collapsed = false, 
  onToggleCollapse 
}) => {
  const { logout, userProfile, activeRole } = useAuth();
  const { notifications } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const unreadCount = notifications.filter(n => !n.read).length;

  const isAdmin = 
    activeRole === 'superadmin' || 
    activeRole === 'Platform Administrator' || 
    activeRole === 'platform_admin' || 
    activeRole === 'platform_owner' ||
    userProfile?.role === 'superadmin' ||
    userProfile?.role === 'platform_admin';

  const sections = [
    {
      title: 'SAVINGS PRODUCTS',
      items: [
        { to: '/app?tab=traditional', label: 'Traditional Pardner', icon: Users },
        { to: '/app?tab=save', label: 'PardnerCircle Save', icon: Sparkles },
        { to: '/app?tab=flex', label: 'PardnerCircle Flex', icon: Zap },
      ],
    },
    {
      title: 'MAIN & CIRCLES',
      items: [
        { to: '/app', label: 'Dashboard', icon: LayoutDashboard, end: true },
        { to: '/app/circles', label: 'My Circles', icon: Users },
        { to: '/app/join', label: 'Join Circle', icon: Compass },
        { to: '/app/create', label: 'Create Circle', icon: PlusCircle },
      ],
    },
    {
      title: 'MONEY & ACTIVITY',
      items: [
        { to: '/app/contributions', label: 'Contributions', icon: CreditCard },
        { to: '/app/hands', label: 'Hand Schedule', icon: Calendar },
        { to: '/app/payments', label: 'Payment History', icon: History },
      ],
    },
    {
      title: 'TRUST & RECORDS',
      items: [
        { to: '/app/reports', label: 'Circle Health', icon: Activity },
        { 
          to: '/app/notifications', 
          label: 'Notifications', 
          icon: Bell,
          badge: unreadCount > 0 ? unreadCount : undefined 
        },
        { to: '/app/documents', label: 'Documents', icon: FileText },
        { to: '/app/reports', label: 'Reports', icon: BarChart3 },
      ],
    },
    {
      title: 'ACCOUNT',
      items: [
        { to: '/app/profile', label: 'Profile', icon: User },
        { to: '/app/settings', label: 'Settings', icon: Settings },
        { to: '/app/support', label: 'Support', icon: HelpCircle },
      ],
    },
  ];

  if (isAdmin) {
    sections.push({
      title: 'ADMIN',
      items: [
        { to: '/app/admin', label: 'Admin Dashboard', icon: ShieldAlert },
      ],
    });
  }

  const handleLogout = async () => {
    if (onCloseMobile) onCloseMobile();
    await logout();
    navigate('/login');
  };

  const navLinkClasses = (isActive: boolean) =>
    `flex items-center ${collapsed ? 'justify-center px-2.5' : 'justify-between px-3.5'} py-2.5 rounded-xl text-xs font-semibold transition-all duration-150 relative group ${
      isActive
        ? 'bg-emerald-800 text-white shadow-xs font-bold'
        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
    }`;

  return (
    <aside 
      className={`${
        collapsed ? 'w-20' : 'w-64'
      } bg-white border-r border-slate-200/90 h-screen flex flex-col justify-between shrink-0 overflow-y-auto select-none transition-all duration-200 relative`}
    >
      {/* Brand Header */}
      <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between">
        {!collapsed ? (
          <NavLink to="/app" onClick={onCloseMobile} className="block overflow-hidden">
            <Logo variant="horizontal" size="sm" theme="light" showTagline={false} />
          </NavLink>
        ) : (
          <NavLink to="/app" onClick={onCloseMobile} className="mx-auto block">
            <div className="w-9 h-9 rounded-xl bg-emerald-800 text-amber-300 font-extrabold flex items-center justify-center text-sm shadow-xs">
              PC
            </div>
          </NavLink>
        )}

        {/* Desktop Collapse Toggle Button */}
        {onToggleCollapse && (
          <button
            onClick={onToggleCollapse}
            className="hidden lg:flex p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        )}
      </div>

      {/* Navigation Sections */}
      <div className="p-3 sm:p-4 space-y-5 flex-1">
        {sections.map((section, sIdx) => (
          <div key={section.title || sIdx} className="space-y-1">
            {!collapsed && (
              <span className="px-3 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
                {section.title}
              </span>
            )}
            <nav className="space-y-1 mt-1">
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = item.end 
                  ? location.pathname === item.to 
                  : location.pathname.startsWith(item.to) && (item.to !== '/app' || location.pathname === '/app');

                return (
                  <NavLink
                    key={item.to + item.label}
                    to={item.to}
                    end={item.end}
                    onClick={onCloseMobile}
                    className={navLinkClasses(isActive)}
                    title={collapsed ? item.label : undefined}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="w-4 h-4 shrink-0" />
                      {!collapsed && <span>{item.label}</span>}
                    </div>

                    {!collapsed && item.badge !== undefined && (
                      <span className="px-1.5 py-0.5 text-[10px] font-extrabold bg-amber-500 text-slate-950 rounded-full">
                        {item.badge}
                      </span>
                    )}

                    {collapsed && item.badge !== undefined && (
                      <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-500 ring-2 ring-white" />
                    )}
                  </NavLink>
                );
              })}
            </nav>
          </div>
        ))}
      </div>

      {/* Bottom Footer / Help & Logout */}
      <div className="p-3 sm:p-4 border-t border-slate-100 bg-slate-50/80 space-y-2">
        <NavLink
          to="/app/support"
          onClick={onCloseMobile}
          title={collapsed ? "Support" : undefined}
          className={`flex items-center ${collapsed ? 'justify-center px-2' : 'gap-3 px-3.5'} py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 rounded-xl hover:bg-slate-200/60 transition`}
        >
          <HelpCircle className="w-4 h-4 text-emerald-700 shrink-0" />
          {!collapsed && <span>Help & Support</span>}
        </NavLink>

        <button
          onClick={handleLogout}
          title={collapsed ? "Sign Out" : undefined}
          className={`w-full flex items-center ${collapsed ? 'justify-center px-2' : 'gap-3 px-3.5'} py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl transition cursor-pointer text-left`}
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {!collapsed && <span>Sign Out</span>}
        </button>

        {/* User Mini Bar */}
        {!collapsed && userProfile && (
          <div className="pt-2 border-t border-slate-200/60 flex items-center gap-2.5 px-2">
            <div className="w-7 h-7 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-800 font-extrabold text-xs flex items-center justify-center shrink-0">
              {userProfile.displayName ? userProfile.displayName.charAt(0).toUpperCase() : (userProfile.firstName ? userProfile.firstName.charAt(0).toUpperCase() : 'U')}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-slate-800 truncate">
                {userProfile.firstName ? `${userProfile.firstName} ${userProfile.lastName || ''}`.trim() : userProfile.displayName || 'Member'}
              </p>
              <p className="text-[10px] text-slate-500 truncate">{userProfile.email}</p>
            </div>
          </div>
        )}

        {/* Mini Trust Stamp */}
        {!collapsed && (
          <div className="pt-1 text-[10px] text-slate-400 flex items-center gap-1.5 px-2">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span className="truncate">UK Community Savings Standard</span>
          </div>
        )}
      </div>
    </aside>
  );
};
