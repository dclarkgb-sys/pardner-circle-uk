import React from 'react';
import { LucideIcon, FolderOpen, Users, Calendar, CreditCard, ShieldAlert, BellOff, PlusCircle, Compass, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: LucideIcon;
  actionLabel?: string;
  onAction?: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  icon: Icon = FolderOpen,
  actionLabel,
  onAction,
  secondaryActionLabel,
  onSecondaryAction,
}) => {
  return (
    <div className="text-center py-10 px-4 sm:px-6 bg-white rounded-2xl border border-dashed border-slate-200 space-y-4">
      <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-800 flex items-center justify-center mx-auto border border-emerald-100">
        <Icon className="w-6 h-6" />
      </div>
      <div className="max-w-md mx-auto space-y-1">
        <h3 className="text-sm font-bold text-slate-900">{title}</h3>
        <p className="text-xs text-slate-500 leading-relaxed">{description}</p>
      </div>
      {(actionLabel || secondaryActionLabel) && (
        <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
          {actionLabel && onAction && (
            <button
              onClick={onAction}
              className="min-h-[44px] py-2.5 px-4 bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition cursor-pointer flex items-center gap-1.5"
            >
              <span>{actionLabel}</span>
            </button>
          )}
          {secondaryActionLabel && onSecondaryAction && (
            <button
              onClick={onSecondaryAction}
              className="min-h-[44px] py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl transition cursor-pointer flex items-center gap-1.5"
            >
              <span>{secondaryActionLabel}</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};

// 1. No Circles Yet Empty State
export const NoCirclesEmptyState: React.FC<{ onCreate?: () => void; onJoin?: () => void }> = ({
  onCreate,
  onJoin,
}) => {
  const navigate = useNavigate();
  return (
    <EmptyState
      title="Welcome to Pardner Circle UK"
      description="Create your first circle or join an existing community savings group to start building financial resilience."
      icon={Users}
      actionLabel="Create Circle"
      onAction={onCreate || (() => navigate('/app/create'))}
      secondaryActionLabel="Join Circle"
      onSecondaryAction={onJoin || (() => navigate('/app/join'))}
    />
  );
};

// 2. No Scheduled Payout Empty State
export const NoPayoutEmptyState: React.FC<{ onViewSchedule?: () => void }> = ({ onViewSchedule }) => {
  const navigate = useNavigate();
  return (
    <EmptyState
      title="No Scheduled Payout"
      description="You do not currently have a pending hand payout in the rotation queue. Check the circle schedule to see your assigned rotation position."
      icon={Calendar}
      actionLabel="View Rotation Schedule"
      onAction={onViewSchedule || (() => navigate('/app/hands'))}
    />
  );
};

// 3. No Contributions Made Empty State
export const NoContributionsEmptyState: React.FC<{ onMakeContribution?: () => void }> = ({ onMakeContribution }) => {
  const navigate = useNavigate();
  return (
    <EmptyState
      title="No Contributions Made Yet"
      description="Your non-custodial ledger is currently empty. Your first scheduled instalment will appear here once submitted."
      icon={CreditCard}
      actionLabel="Make Contribution"
      onAction={onMakeContribution || (() => navigate('/app/contributions'))}
    />
  );
};

// 4. Verification Pending Empty State
export const VerificationPendingEmptyState: React.FC<{ onVerify?: () => void }> = ({ onVerify }) => {
  const navigate = useNavigate();
  return (
    <EmptyState
      title="Verification Pending Review"
      description="Your identity or bank proof documents are undergoing compliance checks. Verification ensures all circle participants are protected."
      icon={ShieldAlert}
      actionLabel="Complete Verification"
      onAction={onVerify || (() => navigate('/app/kyc'))}
    />
  );
};

// 5. No Notifications Empty State
export const NoNotificationsEmptyState: React.FC = () => {
  return (
    <EmptyState
      title="No Notifications"
      description="You're all caught up! When new circle contributions, hand payouts, or reminders occur, they will appear here."
      icon={BellOff}
    />
  );
};
