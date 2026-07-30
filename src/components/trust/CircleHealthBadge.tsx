import React from 'react';
import { Activity, CheckCircle2, AlertTriangle, AlertCircle, ShieldAlert } from 'lucide-react';

export type HealthScoreType = 'excellent' | 'healthy' | 'needs_attention' | 'action_required' | 'critical';

interface Props {
  score?: HealthScoreType;
  showDetails?: boolean;
}

export const CircleHealthBadge: React.FC<Props> = ({ score = 'excellent', showDetails = false }) => {
  const healthConfig = {
    excellent: {
      label: 'Excellent',
      color: 'bg-emerald-100 text-emerald-950 border-emerald-300',
      dotColor: 'bg-emerald-600',
      icon: CheckCircle2,
      description: '100% of expected contributions are up to date. Everyone is on schedule.'
    },
    healthy: {
      label: 'Healthy',
      color: 'bg-emerald-50 text-emerald-900 border-emerald-200',
      dotColor: 'bg-emerald-500',
      icon: CheckCircle2,
      description: 'Most contributions are up to date. Minor delays only.'
    },
    needs_attention: {
      label: 'Needs Attention',
      color: 'bg-amber-100 text-amber-950 border-amber-300',
      dotColor: 'bg-amber-500',
      icon: AlertTriangle,
      description: 'One or more scheduled contributions are overdue. Organiser is following up.'
    },
    action_required: {
      label: 'Action Required',
      color: 'bg-orange-100 text-orange-950 border-orange-300',
      dotColor: 'bg-orange-600',
      icon: AlertCircle,
      description: 'Multiple contributions are overdue. Organiser is actively managing.'
    },
    critical: {
      label: 'Critical',
      color: 'bg-rose-100 text-rose-950 border-rose-300',
      dotColor: 'bg-rose-600',
      icon: ShieldAlert,
      description: 'Circle requires immediate attention. Organiser communicates next steps.'
    }
  };

  const config = healthConfig[score] || healthConfig.excellent;
  const Icon = config.icon;

  if (!showDetails) {
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${config.color}`}>
        <span className={`w-2 h-2 rounded-full animate-pulse ${config.dotColor}`} />
        Circle Health Score™: {config.label}
      </span>
    );
  }

  return (
    <div className={`p-4 rounded-2xl border ${config.color} space-y-1.5`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon className="w-5 h-5 shrink-0" />
          <span className="font-serif font-bold text-xs uppercase tracking-wide">Circle Health Score™</span>
        </div>
        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-white/80 shadow-2xs">
          {config.label}
        </span>
      </div>
      <p className="text-[11px] leading-relaxed opacity-90">{config.description}</p>
    </div>
  );
};
