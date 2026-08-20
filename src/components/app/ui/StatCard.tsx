import React from 'react';
import { LucideIcon, ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: LucideIcon;
  trend?: {
    value: string;
    positive: boolean;
  };
  highlight?: boolean;
  onClick?: () => void;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  highlight = false,
  onClick,
}) => {
  return (
    <div
      onClick={onClick}
      className={`relative p-5 sm:p-6 rounded-2xl border transition-all duration-200 ${
        highlight
          ? 'bg-gradient-to-br from-emerald-900 to-slate-900 text-white border-emerald-500/40 shadow-lg shadow-emerald-950/20'
          : 'bg-white text-slate-900 border-slate-200/80 hover:border-slate-300 shadow-sm'
      } ${onClick ? 'cursor-pointer hover:translate-y-[-2px]' : ''}`}
    >
      <div className="flex items-center justify-between gap-3">
        <span
          className={`text-xs font-bold uppercase tracking-wider ${
            highlight ? 'text-emerald-300' : 'text-slate-500'
          }`}
        >
          {title}
        </span>
        {Icon && (
          <div
            className={`p-2 rounded-xl ${
              highlight
                ? 'bg-emerald-500/20 text-amber-300'
                : 'bg-slate-100 text-slate-700'
            }`}
          >
            <Icon className="w-4 h-4" />
          </div>
        )}
      </div>

      <div className="mt-3 flex items-baseline gap-2">
        <span
          className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${
            highlight ? 'text-white' : 'text-slate-900'
          }`}
        >
          {value}
        </span>
        {trend && (
          <span
            className={`inline-flex items-center text-xs font-semibold ${
              trend.positive
                ? highlight
                  ? 'text-emerald-400'
                  : 'text-emerald-600'
                : highlight
                ? 'text-amber-400'
                : 'text-amber-600'
            }`}
          >
            {trend.positive ? (
              <ArrowUpRight className="w-3.5 h-3.5 inline mr-0.5" />
            ) : (
              <ArrowDownRight className="w-3.5 h-3.5 inline mr-0.5" />
            )}
            {trend.value}
          </span>
        )}
      </div>

      {subtitle && (
        <p
          className={`mt-1 text-xs font-medium ${
            highlight ? 'text-emerald-200/80' : 'text-slate-500'
          }`}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
};
