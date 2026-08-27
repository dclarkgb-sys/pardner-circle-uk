import React from 'react';
import { LucideIcon } from 'lucide-react';

interface QuickActionButtonProps {
  label: string;
  description?: string;
  icon: LucideIcon;
  onClick: () => void;
  variant?: 'primary' | 'secondary' | 'accent' | 'default' | 'emerald' | 'subtle';
  badge?: string;
  highlight?: boolean;
}

export const QuickActionButton: React.FC<QuickActionButtonProps> = ({
  label,
  description,
  icon: Icon,
  onClick,
  variant = 'default',
  badge,
  highlight = false,
}) => {
  const variantStyles = {
    primary: 'bg-emerald-800 hover:bg-emerald-700 text-white border-emerald-900/40 shadow-xs hover:shadow-md',
    secondary: 'bg-slate-900 hover:bg-slate-800 text-white border-slate-800 shadow-xs hover:shadow-md',
    accent: 'bg-amber-50 hover:bg-amber-100/90 text-amber-950 border-amber-200/90 shadow-2xs hover:shadow-xs',
    emerald: 'bg-emerald-50 hover:bg-emerald-100/90 text-emerald-950 border-emerald-200/90 shadow-2xs hover:shadow-xs',
    subtle: 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200/80 shadow-2xs hover:shadow-xs',
    default: 'bg-white hover:bg-slate-50 text-slate-900 border-slate-200 shadow-2xs hover:shadow-xs hover:border-slate-300',
  };

  const iconStyles = {
    primary: 'bg-emerald-900/60 text-emerald-200',
    secondary: 'bg-slate-800 text-amber-400',
    accent: 'bg-amber-100 text-amber-900 border border-amber-200',
    emerald: 'bg-emerald-600 text-white shadow-xs',
    subtle: 'bg-white text-slate-700 border border-slate-200 shadow-2xs',
    default: 'bg-slate-100 text-slate-700',
  };

  return (
    <button
      onClick={onClick}
      className={`relative p-3.5 sm:p-4 rounded-2xl border text-left transition-all duration-200 flex items-center gap-3 shadow-2xs hover:shadow-sm hover:translate-y-[-1px] cursor-pointer w-full group ${variantStyles[variant]} ${
        highlight ? 'ring-2 ring-emerald-500/40' : ''
      }`}
    >
      {badge && (
        <span className="absolute -top-2 right-3 px-2 py-0.5 rounded-full text-[9px] font-extrabold tracking-wider uppercase bg-amber-400 text-slate-950 shadow-2xs border border-amber-300">
          {badge}
        </span>
      )}
      <div className={`p-2.5 rounded-xl shrink-0 transition-transform duration-200 group-hover:scale-105 ${iconStyles[variant]}`}>
        <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
      </div>
      <div className="overflow-hidden min-w-0 flex-1">
        <span className="block font-bold text-xs sm:text-sm tracking-tight truncate group-hover:text-emerald-700 transition-colors">
          {label}
        </span>
        {description && (
          <span className="block text-[11px] opacity-75 font-medium truncate mt-0.5">
            {description}
          </span>
        )}
      </div>
    </button>
  );
};
