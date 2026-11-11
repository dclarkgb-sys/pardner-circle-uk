import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, CheckCircle2, AlertTriangle, ArrowRight, Upload, Building2, UserCheck } from 'lucide-react';

interface VerificationCentreProps {
  completionPercentage?: number;
  emailVerified?: boolean;
  mobileVerified?: boolean;
  addressVerified?: boolean;
  idUploaded?: boolean;
  bankMatchChecked?: boolean;
  onOpenKyc?: () => void;
}

export const VerificationCentre: React.FC<VerificationCentreProps> = ({
  completionPercentage = 75,
  emailVerified = true,
  mobileVerified = true,
  addressVerified = true,
  idUploaded = false,
  bankMatchChecked = false,
  onOpenKyc,
}) => {
  const navigate = useNavigate();

  const handleAction = () => {
    if (onOpenKyc) {
      onOpenKyc();
    } else {
      navigate('/app/kyc');
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
      {/* Top Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-emerald-50 text-emerald-800 rounded-xl border border-emerald-100">
            <UserCheck className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">Verification Centre</h3>
            <p className="text-xs text-slate-500 font-medium">Identity and compliance safeguards</p>
          </div>
        </div>

        <div className="text-right">
          <span className="text-xs font-bold text-slate-500 block">Profile Completion</span>
          <span className="text-lg font-extrabold text-slate-900 tabular-nums">
            {completionPercentage}%
          </span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
        <div 
          className="bg-emerald-600 h-full rounded-full transition-all duration-300"
          style={{ width: `${completionPercentage}%` }}
        />
      </div>

      {/* Checklist Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 text-xs">
        {/* Completed items */}
        <div className="flex items-center gap-2 text-slate-700 font-medium p-2 rounded-lg bg-emerald-50/60 border border-emerald-100/60">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Email Verified</span>
        </div>

        <div className="flex items-center gap-2 text-slate-700 font-medium p-2 rounded-lg bg-emerald-50/60 border border-emerald-100/60">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Mobile Verified</span>
        </div>

        <div className="flex items-center gap-2 text-slate-700 font-medium p-2 rounded-lg bg-emerald-50/60 border border-emerald-100/60">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Address Verified</span>
        </div>

        {/* Pending items needing user action */}
        <button
          onClick={handleAction}
          className="flex items-center justify-between text-amber-900 font-bold p-2 rounded-lg bg-amber-50 hover:bg-amber-100/80 border border-amber-200 transition text-left cursor-pointer group"
        >
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>Upload ID</span>
          </div>
          <span className="text-[10px] text-amber-700 underline group-hover:text-amber-900 flex items-center">
            Upload <ArrowRight className="w-3 h-3 ml-0.5" />
          </span>
        </button>

        <button
          onClick={handleAction}
          className="flex items-center justify-between text-amber-900 font-bold p-2 rounded-lg bg-amber-50 hover:bg-amber-100/80 border border-amber-200 transition text-left cursor-pointer group sm:col-span-2"
        >
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>Bank Match Check</span>
          </div>
          <span className="text-[10px] text-amber-700 underline group-hover:text-amber-900 flex items-center">
            Verify Bank <ArrowRight className="w-3 h-3 ml-0.5" />
          </span>
        </button>
      </div>

      {/* Bottom helper */}
      <div className="pt-1 flex items-center justify-between text-[11px] text-slate-500 border-t border-slate-100">
        <span>Complete remaining items to unlock Tier 3 Organiser status</span>
        <button
          onClick={handleAction}
          className="font-bold text-emerald-800 hover:text-emerald-700 transition"
        >
          Complete Now →
        </button>
      </div>
    </div>
  );
};
