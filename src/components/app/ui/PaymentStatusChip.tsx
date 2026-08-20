import React from 'react';
import { CheckCircle2, Clock, AlertCircle, XCircle, ShieldCheck } from 'lucide-react';
import { ContributionStatus, PayoutStatus } from '../../../types';

interface PaymentStatusChipProps {
  status: ContributionStatus | PayoutStatus | 'successful' | 'completed' | 'failed' | 'refunded' | string;
  size?: 'sm' | 'md';
}

export const PaymentStatusChip: React.FC<PaymentStatusChipProps> = ({
  status,
  size = 'md',
}) => {
  const normalized = status.toLowerCase();

  const isSuccess = ['paid', 'verified', 'completed', 'successful'].includes(normalized);
  const isPending = ['pending', 'scheduled', 'upcoming'].includes(normalized);
  const isLate = ['late', 'overdue', 'action_required'].includes(normalized);
  const isFailed = ['failed', 'cancelled', 'refunded', 'on_hold'].includes(normalized);

  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs';

  if (isSuccess) {
    return (
      <span
        className={`inline-flex items-center gap-1 font-bold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 ${sizeClasses}`}
      >
        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
        <span className="capitalize">{normalized === 'verified' ? 'Verified' : 'Paid'}</span>
      </span>
    );
  }

  if (isPending) {
    return (
      <span
        className={`inline-flex items-center gap-1 font-bold rounded-full bg-amber-50 text-amber-800 border border-amber-200/80 ${sizeClasses}`}
      >
        <Clock className="w-3 h-3 text-amber-600" />
        <span className="capitalize">{normalized === 'scheduled' ? 'Scheduled' : 'Due Soon'}</span>
      </span>
    );
  }

  if (isLate) {
    return (
      <span
        className={`inline-flex items-center gap-1 font-bold rounded-full bg-rose-50 text-rose-700 border border-rose-200/80 ${sizeClasses}`}
      >
        <AlertCircle className="w-3 h-3 text-rose-600" />
        <span className="capitalize">{normalized === 'overdue' ? 'Overdue' : 'Late'}</span>
      </span>
    );
  }

  if (isFailed) {
    return (
      <span
        className={`inline-flex items-center gap-1 font-bold rounded-full bg-slate-100 text-slate-700 border border-slate-200 ${sizeClasses}`}
      >
        <XCircle className="w-3 h-3 text-slate-500" />
        <span className="capitalize">{status}</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1 font-bold rounded-full bg-slate-100 text-slate-700 border border-slate-200 ${sizeClasses}`}
    >
      <ShieldCheck className="w-3 h-3 text-slate-500" />
      <span className="capitalize">{status}</span>
    </span>
  );
};
