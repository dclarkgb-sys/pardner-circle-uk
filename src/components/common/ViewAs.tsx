import React, { useState } from 'react';
import { User as UserIcon, CheckCircle2, ShieldCheck, LogOut } from 'lucide-react';
import { UserRole } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

interface ViewAsProps {
  role?: string;
  name?: string;
  email?: string;
  activeRole?: UserRole;
  onRoleSelect?: (role: UserRole) => void;
}

export const ViewAs: React.FC<ViewAsProps> = () => {
  const { userProfile, activeRole, logout, currentUser } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  if (!currentUser && !userProfile) {
    return (
      <div className="flex items-center gap-2">
        <button
          onClick={() => navigate('/login')}
          className="px-3.5 py-1.5 text-xs font-bold text-slate-200 hover:text-white transition cursor-pointer"
        >
          Sign In
        </button>
        <button
          onClick={() => navigate('/register')}
          className="px-3.5 py-1.5 bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-sm transition cursor-pointer"
        >
          Join Now
        </button>
      </div>
    );
  }

  const displayName = userProfile?.firstName
    ? `${userProfile.firstName} ${userProfile.lastName || ''}`.trim()
    : currentUser?.displayName || currentUser?.email?.split('@')[0] || 'Member';
  const roleDisplay = userProfile?.role || activeRole || 'Member';
  const userEmail = userProfile?.email || currentUser?.email || '';

  return (
    <div className="relative inline-flex items-center">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="bg-slate-800 hover:bg-slate-750 border border-slate-700 px-3 py-1.5 rounded-lg text-xs flex items-center gap-2 text-white font-semibold shadow-xs transition cursor-pointer"
        title={`Verified Session: ${displayName} (${userEmail})`}
      >
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
        <span className="font-bold text-emerald-300">{roleDisplay}</span>
        <span className="hidden lg:inline text-slate-300 border-l border-slate-700 pl-2 font-medium">
          {displayName}
        </span>
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 top-full mt-2 w-64 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl z-50 p-3.5 text-xs space-y-3">
            <div className="text-slate-400 font-bold uppercase tracking-wider text-[10px] border-b border-slate-800 pb-1.5 flex items-center justify-between">
              <span>Verified Session</span>
              <span className="text-emerald-400 flex items-center gap-1 font-bold">
                <CheckCircle2 className="w-3 h-3" /> Live
              </span>
            </div>

            <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-800/80 space-y-1">
              <p className="font-extrabold text-white text-sm">{displayName}</p>
              <p className="text-emerald-400 text-xs font-semibold">{roleDisplay}</p>
              <p className="text-slate-400 text-[11px] truncate font-mono">{userEmail}</p>
            </div>

            <div className="space-y-1.5 pt-1">
              <button
                onClick={() => {
                  setIsOpen(false);
                  navigate('/app');
                }}
                className="w-full text-left px-3 py-2 rounded-xl text-slate-200 hover:bg-slate-800 hover:text-white font-bold transition flex items-center gap-2 cursor-pointer"
              >
                <UserIcon className="w-3.5 h-3.5 text-slate-400" />
                <span>Go to Dashboard</span>
              </button>

              <button
                onClick={async () => {
                  setIsOpen(false);
                  await logout();
                  navigate('/login');
                }}
                className="w-full text-left px-3 py-2 rounded-xl text-rose-300 hover:bg-rose-950/40 hover:text-rose-200 font-bold transition flex items-center gap-2 cursor-pointer border border-rose-900/20"
              >
                <LogOut className="w-3.5 h-3.5 text-rose-400" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
