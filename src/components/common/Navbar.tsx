import React, { useState } from 'react';
import { 
  Users, 
  Shield, 
  LogOut, 
  User as UserIcon, 
  Menu, 
  X, 
  LayoutDashboard, 
  CircleDot, 
  Settings, 
  ShieldCheck, 
  HelpCircle, 
  DollarSign, 
  PhoneCall, 
  BookOpen, 
  Sparkles,
  Award
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { UserRole, AppNotification } from '../../types';
import { NotificationCenter } from './NotificationCenter';
import { Logo } from './Logo';
import { ViewAs } from './ViewAs';

interface Props {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  openAuthModal: (mode: 'login' | 'register') => void;
  notifications: AppNotification[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
}

export const Navbar: React.FC<Props> = ({
  activeTab,
  setActiveTab,
  openAuthModal,
  notifications,
  onMarkRead,
  onMarkAllRead,
}) => {
  const { userProfile, activeRole, switchRole, logout, demoLoginAs } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);

  const handleRoleSelect = (role: UserRole) => {
    switchRole(role);
    demoLoginAs(role);
    setRoleDropdownOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-slate-900 text-white border-b border-slate-800 shadow-md">
      {/* Top micro bar for non-bank disclosure */}
      <div className="bg-emerald-950 text-emerald-200 text-[11px] px-4 py-1.5 flex items-center justify-between border-b border-emerald-900/50">
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            <span>Community Savings & Record-Keeping Platform (UK) — <strong>NOT a bank or investment scheme</strong></span>
          </div>
          <div className="hidden md:flex items-center gap-4 text-emerald-300 font-medium">
            <span>FCA Compliant Non-Custodial Software</span>
            <span>•</span>
            <span>Zero Fees for Members</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo */}
          <button 
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-3 text-left group hover:opacity-95 transition"
            title="Pardner Circle UK - Return to Home"
          >
            <Logo variant="horizontal" size="md" theme="dark" showTagline={true} />
          </button>

          {/* Desktop Nav Items */}
          <nav className="hidden lg:flex items-center gap-1 text-sm font-medium">
            <button
              onClick={() => setActiveTab('home')}
              className={`px-3 py-1.5 rounded-lg transition ${
                activeTab === 'home' ? 'bg-emerald-800 text-amber-300' : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              Home
            </button>
            <button
              onClick={() => setActiveTab('how_it_works')}
              className={`px-3 py-1.5 rounded-lg transition ${
                activeTab === 'how_it_works' ? 'bg-emerald-800 text-amber-300' : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              How It Works
            </button>
            <button
              onClick={() => setActiveTab('trust_transparency')}
              className={`px-3 py-1.5 rounded-lg transition font-semibold ${
                activeTab === 'trust_transparency' ? 'bg-emerald-800 text-amber-300' : 'text-emerald-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-400 inline" /> Trust & Health
              </span>
            </button>
            <button
              onClick={() => setActiveTab('explore_circles')}
              className={`px-3 py-1.5 rounded-lg transition font-semibold ${
                activeTab === 'explore_circles' ? 'bg-emerald-800 text-amber-300' : 'text-amber-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              Explore Circles
            </button>
            <button
              onClick={() => setActiveTab('about')}
              className={`px-3 py-1.5 rounded-lg transition ${
                activeTab === 'about' ? 'bg-emerald-800 text-amber-300' : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              About
            </button>
            <button
              onClick={() => setActiveTab('faqs')}
              className={`px-3 py-1.5 rounded-lg transition ${
                activeTab === 'faqs' ? 'bg-emerald-800 text-amber-300' : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              FAQs
            </button>
            <button
              onClick={() => setActiveTab('pricing')}
              className={`px-3 py-1.5 rounded-lg transition ${
                activeTab === 'pricing' ? 'bg-emerald-800 text-amber-300' : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              Pricing
            </button>
            <button
              onClick={() => setActiveTab('contact')}
              className={`px-3 py-1.5 rounded-lg transition ${
                activeTab === 'contact' ? 'bg-emerald-800 text-amber-300' : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              Contact
            </button>

            {/* Dashboards conditionally shown if logged in or testing role */}
            {activeRole !== 'Guest' && (
              <div className="ml-2 pl-2 border-l border-slate-700 flex items-center gap-1">
                {activeRole === 'Member' && (
                  <button
                    onClick={() => setActiveTab('member_dashboard')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                      activeTab === 'member_dashboard' ? 'bg-amber-500 text-slate-950' : 'bg-emerald-900/60 text-emerald-200 hover:bg-emerald-800'
                    }`}
                  >
                    <LayoutDashboard className="w-3.5 h-3.5" /> Member App
                  </button>
                )}
                {(activeRole === 'Circle Administrator' || activeRole === 'circle_admin') && (
                  <button
                    onClick={() => setActiveTab('admin_dashboard')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                      activeTab === 'admin_dashboard' ? 'bg-amber-500 text-slate-950' : 'bg-emerald-900/60 text-emerald-200 hover:bg-emerald-800'
                    }`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5" /> Circle Admin
                  </button>
                )}
                {(activeRole === 'Platform Administrator' || activeRole === 'superadmin') && (
                  <button
                    onClick={() => setActiveTab('platform_dashboard')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                      activeTab === 'platform_dashboard' ? 'bg-amber-500 text-slate-950' : 'bg-emerald-900/60 text-emerald-200 hover:bg-emerald-800'
                    }`}
                  >
                    <Shield className="w-3.5 h-3.5" /> Super Admin
                  </button>
                )}
              </div>
            )}
          </nav>

          {/* Right Actions & Role Switcher */}
          <div className="flex items-center gap-3">

            {/* Live ViewAs Role Selector */}
            <ViewAs
              role={
                (activeRole === 'superadmin' || activeRole === 'Platform Administrator')
                  ? 'Platform Owner'
                  : (activeRole === 'circle_admin' || activeRole === 'Circle Administrator')
                  ? 'Circle Administrator'
                  : activeRole
              }
              name={
                (activeRole === 'superadmin' || activeRole === 'Platform Administrator')
                  ? 'Pardner Circle UK'
                  : (userProfile?.firstName ? `${userProfile.firstName} ${userProfile.lastName || ''}`.trim() : 'Pardner Circle UK')
              }
              email={
                (activeRole === 'superadmin' || activeRole === 'Platform Administrator')
                  ? 'admin@pardnercircleuk.com'
                  : (userProfile?.email || 'admin@pardnercircleuk.com')
              }
              activeRole={activeRole}
              onRoleSelect={handleRoleSelect}
            />

            {/* Notification Bell */}
            <NotificationCenter 
              notifications={notifications}
              onMarkRead={onMarkRead}
              onMarkAllRead={onMarkAllRead}
            />

            {/* Authentication Buttons / Profile */}
            {userProfile || activeRole !== 'Guest' ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    if (activeRole === 'Circle Administrator' || activeRole === 'circle_admin') setActiveTab('admin_dashboard');
                    else if (activeRole === 'Platform Administrator' || activeRole === 'superadmin') setActiveTab('platform_dashboard');
                    else setActiveTab('member_dashboard');
                  }}
                  className="flex items-center gap-2 bg-emerald-800/80 hover:bg-emerald-700 border border-emerald-600/50 px-3 py-1.5 rounded-lg text-xs font-semibold text-white transition"
                >
                  <UserIcon className="w-4 h-4 text-amber-400" />
                  <span className="hidden md:inline">
                    {userProfile?.firstName || activeRole}
                  </span>
                </button>
                <button
                  onClick={logout}
                  className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition"
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => openAuthModal('login')}
                  className="text-xs font-semibold text-slate-200 hover:text-white px-3 py-2 rounded-lg hover:bg-slate-800 transition"
                >
                  Sign In
                </button>
                <button
                  onClick={() => openAuthModal('register')}
                  className="text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 px-3.5 py-2 rounded-lg shadow-sm transition"
                >
                  Register
                </button>
              </div>
            )}

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-slate-900 border-b border-slate-800 px-4 pt-2 pb-6 space-y-2">
          <button
            onClick={() => { setActiveTab('home'); setMobileMenuOpen(false); }}
            className="w-full text-left py-2 px-3 text-slate-200 hover:bg-slate-800 rounded-lg text-sm font-medium"
          >
            Home
          </button>
          <button
            onClick={() => { setActiveTab('how_it_works'); setMobileMenuOpen(false); }}
            className="w-full text-left py-2 px-3 text-slate-200 hover:bg-slate-800 rounded-lg text-sm font-medium"
          >
            How It Works
          </button>
          <button
            onClick={() => { setActiveTab('about'); setMobileMenuOpen(false); }}
            className="w-full text-left py-2 px-3 text-slate-200 hover:bg-slate-800 rounded-lg text-sm font-medium"
          >
            About Us
          </button>
          <button
            onClick={() => { setActiveTab('faqs'); setMobileMenuOpen(false); }}
            className="w-full text-left py-2 px-3 text-slate-200 hover:bg-slate-800 rounded-lg text-sm font-medium"
          >
            FAQs
          </button>
          <button
            onClick={() => { setActiveTab('pricing'); setMobileMenuOpen(false); }}
            className="w-full text-left py-2 px-3 text-slate-200 hover:bg-slate-800 rounded-lg text-sm font-medium"
          >
            Pricing
          </button>
          <button
            onClick={() => { setActiveTab('contact'); setMobileMenuOpen(false); }}
            className="w-full text-left py-2 px-3 text-slate-200 hover:bg-slate-800 rounded-lg text-sm font-medium"
          >
            Contact
          </button>

          {activeRole !== 'Guest' && (
            <div className="pt-2 border-t border-slate-800">
              <button
                onClick={() => { setActiveTab('member_dashboard'); setMobileMenuOpen(false); }}
                className="w-full text-left py-2 px-3 bg-emerald-800/80 text-amber-300 font-semibold rounded-lg text-sm"
              >
                Go to Member Dashboard
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
};

const CheckCircle2Icon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
  </svg>
);
