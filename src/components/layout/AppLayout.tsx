import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { MobileNavigation } from './MobileNavigation';
import { X, MailCheck, RefreshCw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export interface AppLayoutProps {
  children?: React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  const { currentUser, emailVerified, resendVerificationEmail, refreshVerificationStatus } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [verifyNotice, setVerifyNotice] = useState<string | null>(null);
  const [sendingVerify, setSendingVerify] = useState(false);

  const handleResend = async () => {
    setSendingVerify(true);
    setVerifyNotice(null);
    try {
      await resendVerificationEmail();
      setVerifyNotice('Verification email sent. Please check your inbox and spam folder.');
    } catch (err: any) {
      setVerifyNotice(err?.message || 'Unable to resend verification email right now.');
    } finally {
      setSendingVerify(false);
    }
  };

  const handleCheckVerified = async () => {
    setSendingVerify(true);
    setVerifyNotice(null);
    try {
      const ok = await refreshVerificationStatus();
      setVerifyNotice(ok ? 'Email verified!' : 'Still awaiting verification. Please click the link in your email.');
    } catch {
      setVerifyNotice('Could not refresh verification status.');
    } finally {
      setSendingVerify(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex font-sans antialiased">
      {/* Desktop Sidebar (fixed/sticky on desktop) */}
      <div className="hidden lg:block sticky top-0 h-screen shrink-0 transition-all duration-200">
        <Sidebar 
          collapsed={sidebarCollapsed} 
          onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)} 
        />
      </div>

      {/* Mobile Drawer Backdrop & Sidebar */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative flex-1 flex flex-col max-w-xs w-full bg-white z-10 shadow-2xl">
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-700 rounded-full bg-slate-100 cursor-pointer"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
            <Sidebar onCloseMobile={() => setMobileMenuOpen(false)} />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 pb-20 lg:pb-0">
        <TopBar onOpenMobileMenu={() => setMobileMenuOpen(true)} />
        {currentUser && !emailVerified && (
          <div className="bg-amber-50 border-b border-amber-200 px-4 sm:px-6 lg:px-8 py-2.5 text-xs text-amber-950 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <MailCheck className="w-4 h-4 text-amber-700 shrink-0" />
              <span>
                Please verify your email address (<strong>{currentUser.email}</strong>) to secure your account and circle permissions.
                {verifyNotice && <span className="ml-2 font-semibold text-emerald-800">{verifyNotice}</span>}
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={sendingVerify}
                onClick={handleResend}
                className="px-3 py-1 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg transition cursor-pointer disabled:opacity-50"
              >
                Resend Verification
              </button>
              <button
                type="button"
                disabled={sendingVerify}
                onClick={handleCheckVerified}
                className="px-3 py-1 bg-white hover:bg-amber-100 text-amber-900 border border-amber-300 font-bold rounded-lg transition flex items-center gap-1 cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3 h-3 ${sendingVerify ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
            </div>
          </div>
        )}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children || <Outlet />}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <MobileNavigation />
    </div>
  );
};

export default AppLayout;
