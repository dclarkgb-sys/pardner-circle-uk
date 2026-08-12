import React from 'react';
import { useLocation } from 'react-router-dom';
import Link from 'next/link';
import { 
  LayoutDashboard, 
  UserCheck, 
  ArrowUpDown, 
  Banknote, 
  FileText, 
  ShieldCheck, 
  Settings, 
  FileSpreadsheet 
} from 'lucide-react';

interface SidebarProps {
  circleId: string;
  circleName?: string;
  className?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({ circleId, circleName, className = '' }) => {
  const location = useLocation();

  const navItems = [
    {
      label: 'Overview',
      path: `/circle/${circleId}/admin`,
      icon: LayoutDashboard,
      exact: true,
    },
    {
      label: 'Member Approvals',
      path: `/circle/${circleId}/admin/approvals`,
      icon: UserCheck,
    },
    {
      label: 'Rotation Schedule',
      path: `/circle/${circleId}/admin/rotation`,
      icon: ArrowUpDown,
    },
    {
      label: 'Disburse Payouts',
      path: `/circle/${circleId}/admin/disburse`,
      icon: Banknote,
    },
    {
      label: 'Receipt Logs',
      path: `/circle/${circleId}/admin/receipts`,
      icon: FileText,
    },
    {
      label: 'Compliance Logs',
      path: `/circle/${circleId}/admin/compliance`,
      icon: ShieldCheck,
      highlight: true,
    },
    {
      label: 'Circle Settings',
      path: `/circle/${circleId}/admin/settings`,
      icon: Settings,
    },
    {
      label: 'Financial Reports',
      path: `/circle/${circleId}/admin/reports`,
      icon: FileSpreadsheet,
    },
  ];

  return (
    <aside className={`w-64 bg-slate-900 text-slate-200 border border-slate-800 rounded-2xl p-4 shadow-xl flex flex-col shrink-0 ${className}`}>
      <div className="px-3 py-2 mb-4 border-b border-slate-800">
        <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-400 block">Circle Admin Navigation</span>
        <h3 className="text-sm font-bold text-white truncate">{circleName || `Circle #${circleId}`}</h3>
      </div>

      <nav className="space-y-1 flex-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = item.exact 
            ? location.pathname === item.path
            : location.pathname.startsWith(item.path);

          return (
            <Link
              key={item.path}
              href={item.path}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition ${
                isActive
                  ? 'bg-emerald-800 text-amber-300 font-bold shadow-sm'
                  : item.highlight
                  ? 'text-amber-300 hover:bg-slate-800 hover:text-amber-200 font-semibold'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-amber-300' : item.highlight ? 'text-amber-400' : 'text-slate-400'}`} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="pt-4 border-t border-slate-800 px-3 text-[11px] text-slate-400 space-y-1">
        <div className="flex items-center gap-1.5 text-emerald-400 font-semibold">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>FCA Non-Banking Verified</span>
        </div>
        <p className="text-[10px] text-slate-500">Pardner Circle UK Compliance</p>
      </div>
    </aside>
  );
};

export default Sidebar;
