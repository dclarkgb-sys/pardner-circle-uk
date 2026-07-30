import React, { useState } from 'react';
import { Sparkles, CheckCircle2 } from 'lucide-react';
import { UserRole } from '../../types';

interface ViewAsProps {
  role: string;
  name: string;
  email: string;
  activeRole?: UserRole;
  onRoleSelect?: (role: UserRole) => void;
}

export const ViewAs: React.FC<ViewAsProps> = ({
  role,
  name,
  email,
  activeRole,
  onRoleSelect
}) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative inline-flex items-center">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="bg-slate-800 hover:bg-slate-700 border border-slate-700 px-3 py-1.5 rounded-lg text-xs flex items-center gap-2 text-amber-300 font-semibold shadow-sm transition"
        title={`Logged in as ${name} (${email}) - Role: ${role}`}
      >
        <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
        <span className="text-slate-400 font-normal">View as:</span>
        <span className="font-bold text-amber-300">{role}</span>
        <span className="hidden lg:inline text-slate-300 border-l border-slate-700 pl-2 font-medium">
          {name}
        </span>
      </button>

      {isOpen && onRoleSelect && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 top-full mt-2 w-64 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl z-50 p-3 text-xs space-y-2">
            <div className="text-slate-400 font-semibold uppercase tracking-wider text-[10px] border-b border-slate-700 pb-1">
              Active Session
            </div>
            <div className="p-2 bg-slate-900/80 rounded-lg text-slate-200 space-y-0.5">
              <p className="font-bold text-white text-sm">{name}</p>
              <p className="text-amber-400 text-xs font-semibold">{role}</p>
              <p className="text-slate-400 text-[11px] truncate font-mono">{email}</p>
            </div>
            <div className="text-slate-400 font-semibold uppercase tracking-wider text-[10px] pt-1">
              Switch Demo Role View
            </div>
            <div className="space-y-1">
              {(['superadmin', 'Platform Administrator', 'Circle Administrator', 'Member', 'Guest'] as UserRole[]).map((r) => (
                <button
                  key={r}
                  onClick={() => {
                    onRoleSelect(r);
                    setIsOpen(false);
                  }}
                  className={`w-full text-left px-3 py-1.5 rounded-lg flex items-center justify-between font-medium transition ${
                    activeRole === r ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-200 hover:bg-slate-700'
                  }`}
                >
                  <span>{r === 'superadmin' ? 'Platform Owner' : r}</span>
                  {activeRole === r && <CheckCircle2 className="w-3.5 h-3.5" />}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
