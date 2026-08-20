import React from 'react';
import { LucideIcon } from 'lucide-react';

interface QuickActionButtonProps {
  label: string;
  description?: string;
  icon: LucideIcon;
  onClick: () => void;
  variant?: 'primary' | 'secondary' | 'accent' | 'default';
}

export const QuickActionButton: React.FC<QuickActionButtonProps> = ({
  label,
  description,
  icon: Icon,
  onClick,
  variant = 'default',
}) => {
  const variantStyles = {
    primary: 'bg-emerald-50 hover:bg-emerald-100/80 text-emerald-900 border-emerald-200/80',
    secondary: 'bg-slate-900 hover:bg-slate-800 text-white border-slate-800',
    accent: 'bg-amber-50 hover:bg-amber-100/80 text-amber-950 border-amber-200/80',
    default: 'bg-white hover:bg-slate-50 text-slate-900 border-slate-200/90',
  };

  const iconStyles = {
    primary: 'bg-emerald-600 text-white',
    secondary: 'bg-amber-400 text-slate-950',
    accent: 'bg-amber-500 text-slate-950',
    default: 'bg-slate-100 text-slate-700',
  };

  return (
    <button
      onClick={onClick}
      className={`p-4 rounded-2xl border text-left transition-all duration-200 flex items-center gap-3.5 shadow-2xs hover:shadow-sm hover:translate-y-[-1px] cursor-pointer w-full ${variantStyles[variant]}`}
    >
      <div className={`p-2.5 rounded-xl shrink-0 ${iconStyles[variant]}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="overflow-hidden">
        <span className="block font-bold text-sm tracking-tight truncate">{label}</span>
        {description && (
          <span className="block text-xs opacity-75 font-medium truncate mt-0.5">{description}</span>
        )}
      </div>
    </button>
  );
};
