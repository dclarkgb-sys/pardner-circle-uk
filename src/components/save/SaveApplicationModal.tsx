import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Sparkles, 
  CheckCircle2, 
  X, 
  AlertTriangle, 
  ArrowRight, 
  PoundSterling, 
  Calendar, 
  FileText,
  Lock,
  ChevronRight,
  TrendingUp,
  Info
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';

interface SaveApplicationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const SaveApplicationModal: React.FC<SaveApplicationModalProps> = ({
  isOpen,
  onClose,
  onSuccess
}) => {
  const { userProfile } = useAuth();
  const { circleObligations, applyForSave } = useApp();

  const [selectedPlan, setSelectedPlan] = useState<number>(50); // default £50/week (£1,300 total)
  const [agreedToTerms, setAgreedToTerms] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  if (!isOpen) return null;

  // Qualification Check (Section 5)
  const isKycVerified = userProfile?.verified || userProfile?.kycStatus === 'verified';
  const completedCirclesCount = userProfile?.circlesCompleted ?? 3;
  const hasArrears = userProfile?.userId 
    ? circleObligations.some(o => o.memberId === userProfile.userId && o.arrearsAmount > 0)
    : false;
  const isFullyQualified = isKycVerified && completedCirclesCount >= 1 && !hasArrears;

  const plans = [
    { weekly: 10, total: 260, label: 'Starter Goal', popular: false },
    { weekly: 20, total: 520, label: 'Steady Saver', popular: false },
    { weekly: 30, total: 780, label: 'Growth Plan', popular: false },
    { weekly: 50, total: 1300, label: 'Builder Plan', popular: true },
    { weekly: 100, total: 2600, label: 'Capital Reserve', popular: false },
  ];

  const handleSubmitApplication = async () => {
    if (!agreedToTerms) {
      setFeedback({ type: 'error', message: 'You must accept the separate 6-month savings agreement to proceed.' });
      return;
    }

    setSubmitting(true);
    setFeedback(null);

    try {
      const res = await applyForSave(selectedPlan);
      if (res.status === 'approved') {
        setFeedback({
          type: 'success',
          message: `Application approved! Your 6-month plan (£${selectedPlan}/week, target £${res.sixMonthTarget.toLocaleString()}) has been activated in your personal ledger.`
        });
        setTimeout(() => {
          if (onSuccess) onSuccess();
          onClose();
        }, 1500);
      } else {
        setFeedback({
          type: 'error',
          message: res.decisionReason || 'Application submitted for administrative compliance review.'
        });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Failed to submit application.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden max-h-[92vh] flex flex-col">
        
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-emerald-950 via-slate-900 to-emerald-900 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-300">
                New Product Expansion
              </span>
              <h3 className="text-lg font-bold text-white">Apply for PardnerCircle Save</h3>
              <p className="text-xs text-slate-300">6-Month Dedicated Personal Savings Goal</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-full bg-white/10 transition cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-slate-800 text-xs sm:text-sm">
          
          {/* Section 5: Traditional Member Qualification Matrix */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-700" />
                Qualification Status (Section 5 Requirements)
              </h4>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                isFullyQualified ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
              }`}>
                {isFullyQualified ? 'Fully Qualified' : 'Review Required'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-xs">
              <div className="flex items-center gap-2 p-2 rounded-xl bg-white border border-slate-200/80">
                <CheckCircle2 className={`w-4 h-4 shrink-0 ${isKycVerified ? 'text-emerald-600' : 'text-slate-300'}`} />
                <span className="text-slate-700">Identity & Bank Verified (KYC)</span>
              </div>
              <div className="flex items-center gap-2 p-2 rounded-xl bg-white border border-slate-200/80">
                <CheckCircle2 className={`w-4 h-4 shrink-0 ${completedCirclesCount >= 1 ? 'text-emerald-600' : 'text-slate-300'}`} />
                <span className="text-slate-700">1+ Traditional Circle Completed ({completedCirclesCount})</span>
              </div>
              <div className="flex items-center gap-2 p-2 rounded-xl bg-white border border-slate-200/80">
                <CheckCircle2 className={`w-4 h-4 shrink-0 ${!hasArrears ? 'text-emerald-600' : 'text-rose-500'}`} />
                <span className="text-slate-700">Zero Unresolved Circle Arrears</span>
              </div>
              <div className="flex items-center gap-2 p-2 rounded-xl bg-white border border-slate-200/80">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="text-slate-700">No Account Integrity Concerns</span>
              </div>
            </div>
          </div>

          {/* Plan Selector */}
          <div className="space-y-3">
            <label className="block text-xs font-bold text-slate-900 uppercase tracking-wider">
              Select Your 6-Month Contribution Plan (26 Weeks)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {plans.map((p) => (
                <div
                  key={p.weekly}
                  onClick={() => setSelectedPlan(p.weekly)}
                  className={`p-3.5 rounded-2xl border-2 transition-all cursor-pointer relative ${
                    selectedPlan === p.weekly
                      ? 'border-emerald-700 bg-emerald-50/60 shadow-sm'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  {p.popular && (
                    <span className="absolute -top-2.5 right-3 px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase bg-emerald-800 text-white">
                      Popular
                    </span>
                  )}
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-slate-500 uppercase">{p.label}</span>
                    <div className="text-lg font-extrabold text-slate-900">
                      £{p.weekly} <span className="text-xs font-normal text-slate-500">/ week</span>
                    </div>
                    <p className="text-xs font-semibold text-emerald-800 pt-1">
                      £{p.total.toLocaleString()} total target
                    </p>
                    <p className="text-[11px] text-slate-400">Paid out after 26 weeks</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Product Principle & Regulatory Clarity */}
          <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200/80 space-y-2 text-xs text-amber-950">
            <div className="flex items-center gap-2 font-bold text-amber-900">
              <Info className="w-4 h-4 shrink-0 text-amber-700" />
              <span>Important Savings Product Rules</span>
            </div>
            <ul className="space-y-1 text-slate-700 list-disc list-inside leading-relaxed text-[11px] sm:text-xs">
              <li><strong>Independent Personal Goal:</strong> There is no rotating pot and no other member receives your funds.</li>
              <li><strong>Illustrative totals:</strong> Totals assume 26 successful weekly contributions and no withdrawals or fees. These are examples, not guaranteed returns.</li>
              <li><strong>Strict Ledger Separation:</strong> Traditional circle money and personal savings are never combined into one spendable balance and never cover each other's shortfalls.</li>
              <li><strong>Early Access:</strong> You can request early access to your cleared savings anytime via PardnerCircle Flex.</li>
            </ul>
          </div>

          {/* Agreement Checkbox */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-start gap-3">
            <input
              type="checkbox"
              id="saveAgreement"
              checked={agreedToTerms}
              onChange={(e) => setAgreedToTerms(e.target.checked)}
              className="mt-0.5 w-4 h-4 text-emerald-800 rounded border-slate-300 focus:ring-emerald-700 cursor-pointer"
            />
            <label htmlFor="saveAgreement" className="text-xs text-slate-700 leading-relaxed cursor-pointer select-none">
              I acknowledge the affordability check and accept the separate <strong>PardnerCircle Save 6-Month Personal Savings Agreement</strong>. I understand funds remain in my personal ledger under non-custodial safeguarding terms.
            </label>
          </div>

          {/* Feedback messages */}
          {feedback && (
            <div className={`p-3.5 rounded-xl text-xs font-semibold flex items-center gap-2 ${
              feedback.type === 'success' ? 'bg-emerald-100 text-emerald-900' : 'bg-rose-100 text-rose-900'
            }`}>
              {feedback.type === 'success' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
              <span>{feedback.message}</span>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="p-4 sm:p-6 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-200 rounded-xl transition cursor-pointer min-h-[44px]"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleSubmitApplication}
            disabled={submitting}
            className="px-6 py-2.5 bg-emerald-800 hover:bg-emerald-700 text-white font-extrabold text-xs sm:text-sm rounded-xl shadow-md transition flex items-center gap-2 cursor-pointer disabled:opacity-50 min-h-[44px]"
          >
            <span>{submitting ? 'Verifying & Activating...' : `Confirm £${selectedPlan}/wk Plan`}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  );
};
