import React from 'react';
import { ShieldCheck, ShieldAlert, Clock, AlertTriangle, Shield } from 'lucide-react';
import { KYCStatus, KYCTier } from '../../types';

interface KycBadgeProps {
  status?: KYCStatus;
  tier?: KYCTier;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
}

export const KycBadge: React.FC<KycBadgeProps> = ({
  status = 'pending',
  tier = 'unverified',
  size = 'md',
  showLabel = true,
}) => {
  const getStatusConfig = () => {
    switch (status) {
      case 'verified':
        return {
          icon: ShieldCheck,
          label: tier === 'tier3_organiser' ? 'Certified Organiser (Tier 3)' : 'Verified UK Member (Tier 2)',
          classes: 'bg-emerald-50 text-emerald-800 border-emerald-300 ring-emerald-500/20',
          iconClasses: 'text-emerald-700',
        };
      case 'in_review':
        return {
          icon: Clock,
          label: 'KYC Under Review',
          classes: 'bg-amber-50 text-amber-900 border-amber-300 ring-amber-500/20',
          iconClasses: 'text-amber-700',
        };
      case 'rejected':
        return {
          icon: AlertTriangle,
          label: 'Action Required',
          classes: 'bg-rose-50 text-rose-800 border-rose-300 ring-rose-500/20',
          iconClasses: 'text-rose-700',
        };
      case 'pending':
      case 'not_started':
      default:
        return {
          icon: ShieldAlert,
          label: 'Unverified Saver',
          classes: 'bg-slate-100 text-slate-700 border-slate-200 ring-slate-500/20',
          iconClasses: 'text-slate-500',
        };
    }
  };

  const config = getStatusConfig();
  const Icon = config.icon;

  const sizeClasses = {
    sm: 'text-[10px] px-2 py-0.5 gap-1',
    md: 'text-xs px-2.5 py-1 gap-1.5',
    lg: 'text-sm px-3.5 py-1.5 gap-2 font-bold',
  };

  const iconSizes = {
    sm: 'w-3 h-3',
    md: 'w-3.5 h-3.5',
    lg: 'w-4 h-4',
  };

  return (
    <span
      className={`inline-flex items-center font-bold rounded-full border ring-1 transition-all ${sizeClasses[size]} ${config.classes}`}
    >
      <Icon className={`${iconSizes[size]} ${config.iconClasses} shrink-0`} />
      {showLabel && <span>{config.label}</span>}
    </span>
  );
};

export default KycBadge;
