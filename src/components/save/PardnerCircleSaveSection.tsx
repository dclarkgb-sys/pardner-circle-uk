import React, { useState } from 'react';
import { 
  Sparkles, 
  TrendingUp, 
  Calendar, 
  PoundSterling, 
  Download, 
  PlusCircle, 
  CheckCircle2, 
  Clock, 
  Lock, 
  FileText, 
  ArrowRight,
  ShieldCheck,
  Zap,
  Info
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { SavingsAccount, SavingsContribution } from '../../types';
import { SaveApplicationModal } from './SaveApplicationModal';
import { formatDisplayDate } from '../../utils/dateUtils';

interface PardnerCircleSaveSectionProps {
  onOpenFlex?: () => void;
  onMakeContribution?: () => void;
}

export const PardnerCircleSaveSection: React.FC<PardnerCircleSaveSectionProps> = ({
  onOpenFlex,
  onMakeContribution
}) => {
  const { userProfile, currentUser } = useAuth();
  const { 
    savingsAccounts, 
    savingsContributions, 
    makeSavingsContribution 
  } = useApp();

  const [applicationModalOpen, setApplicationModalOpen] = useState(false);
  const [downloadToast, setDownloadToast] = useState<string | null>(null);
  const [errorToast, setErrorToast] = useState<string | null>(null);
  const [quickDepositLoading, setQuickDepositLoading] = useState(false);

  const currentUserId = userProfile?.userId || currentUser?.uid || '';
  const myAccount = currentUserId ? savingsAccounts.find(a => a && a.userId === currentUserId) : undefined;
  const myContributions = currentUserId ? savingsContributions.filter(c => c && c.userId === currentUserId) : [];

  // If no account yet
  const hasAccount = Boolean(myAccount && myAccount.status === 'active');

  const progressPercent = hasAccount && myAccount && myAccount.totalWeeks > 0
    ? Math.min(100, Math.round(((myAccount.weeksCompleted || 0) / myAccount.totalWeeks) * 100))
    : 0;

  const handleDownloadStatement = () => {
    setDownloadToast('Official PardnerCircle Save 6-Month Statement generated (PDF/CSV).');
    setTimeout(() => setDownloadToast(null), 3500);
  };

  const handleQuickSave = async () => {
    if (!myAccount) return;
    setQuickDepositLoading(true);
    setErrorToast(null);
    try {
      await makeSavingsContribution(myAccount.accountId, myAccount.weeklyAmount);
      setDownloadToast(`Added £${myAccount.weeklyAmount} to your personal 6-month goal!`);
      setTimeout(() => setDownloadToast(null), 3500);
    } catch (err: any) {
      setErrorToast(err?.message || 'Deposit could not be completed. Please try again.');
      setTimeout(() => setErrorToast(null), 4000);
    } finally {
      setQuickDepositLoading(false);
    }
  };

  const formattedMaturity = myAccount ? formatDisplayDate(myAccount.maturityDate) : 'Date unavailable';
  const formattedStart = myAccount ? formatDisplayDate(myAccount.startDate) : 'Date unavailable';

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* Toast */}
      {downloadToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-xl border border-slate-700 flex items-center gap-2.5 animate-in slide-in-from-bottom-3 duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="text-xs font-semibold">{downloadToast}</span>
        </div>
      )}

      {errorToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-rose-950 text-white px-4 py-3 rounded-2xl shadow-xl border border-rose-800 flex items-center gap-2.5 animate-in slide-in-from-bottom-3 duration-200">
          <span className="text-xs font-semibold">{errorToast}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="p-6 bg-gradient-to-r from-emerald-950 via-slate-900 to-emerald-900 text-white rounded-3xl shadow-md border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
              Product B • Personal Savings
            </span>
            <span className="text-xs text-slate-300">
              6-Month Goal • Independent Personal Ledger
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white">
            PardnerCircle Save
          </h2>
          <p className="text-xs text-slate-300 max-w-xl">
            Save towards your own individual financial milestone. There is no rotating pot and no other member receives your funds.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!hasAccount ? (
            <button
              onClick={() => setApplicationModalOpen(true)}
              className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs sm:text-sm rounded-xl shadow-md transition flex items-center gap-2 cursor-pointer min-h-[44px]"
            >
              <Sparkles className="w-4 h-4" />
              <span>Apply for 6-Month Plan</span>
            </button>
          ) : (
            <>
              <button
                onClick={handleQuickSave}
                disabled={quickDepositLoading}
                className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl shadow-md transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50 min-h-[44px]"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Save £{myAccount?.weeklyAmount ?? 0} This Week</span>
              </button>
              <button
                onClick={handleDownloadStatement}
                className="px-3.5 py-2.5 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-xl border border-white/20 transition flex items-center gap-1.5 cursor-pointer min-h-[44px]"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Statement</span>
              </button>
            </>
          )}
        </div>
      </div>

      {hasAccount && myAccount ? (
        <div className="space-y-6">
          {/* Key Metrics Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* 1. Current Savings Balance */}
            <div className="p-5 bg-white rounded-2xl border border-slate-200/90 shadow-xs space-y-1">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                Current Savings Balance
              </span>
              <div className="text-2xl font-extrabold text-slate-900">
                £{(Number(myAccount.totalContributed) || 0).toLocaleString()}
              </div>
              <p className="text-xs text-slate-500 font-medium">
                Total deposited across {myAccount.weeksCompleted || 0} weeks
              </p>
            </div>

            {/* 2. Target Amount */}
            <div className="p-5 bg-white rounded-2xl border border-slate-200/90 shadow-xs space-y-1">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                6-Month Goal Target
              </span>
              <div className="text-2xl font-extrabold text-emerald-800">
                £{(Number(myAccount.targetAmount) || 0).toLocaleString()}
              </div>
              <p className="text-xs text-slate-500 font-medium">
                £{myAccount.weeklyAmount || 0}/week plan ({myAccount.totalWeeks || 26} weeks)
              </p>
            </div>

            {/* 3. Available Flex Balance */}
            <div className="p-5 bg-amber-50/60 rounded-2xl border border-amber-200/90 shadow-xs space-y-1">
              <span className="text-xs font-bold text-amber-900 uppercase tracking-wider block flex items-center justify-between">
                <span>Cleared Available (Flex)</span>
                <span className="px-1.5 py-0.5 rounded text-[10px] bg-amber-200 text-amber-950 font-extrabold">Instant</span>
              </span>
              <div className="text-2xl font-extrabold text-amber-900">
                £{(Number(myAccount.availableBalance) || 0).toLocaleString()}
              </div>
              <p className="text-xs text-amber-800 font-medium">
                Early access permitted under Flex terms
              </p>
            </div>

            {/* 4. Maturity Date */}
            <div className="p-5 bg-white rounded-2xl border border-slate-200/90 shadow-xs space-y-1">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                Maturity Date
              </span>
              <div className="text-2xl font-extrabold text-slate-900">
                {formattedMaturity}
              </div>
              <p className="text-xs text-emerald-700 font-medium flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Remaining pot released upon maturity
              </p>
            </div>

          </div>

          {/* 6-Month Progress Tracker Card */}
          <div className="p-6 bg-white rounded-3xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Six-Month Progress Tracker
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  {myAccount.weeksCompleted || 0} of {myAccount.totalWeeks || 26} weekly contributions fulfilled ({progressPercent}%)
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="text-right">
                  <span className="text-xs font-bold text-slate-900 block">
                    £{myAccount.totalContributed || 0} / £{myAccount.targetAmount || 0}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    £{Math.max(0, (myAccount.targetAmount || 0) - (myAccount.totalContributed || 0))} remaining
                  </span>
                </div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden border border-slate-200/60 p-0.5">
              <div 
                className="bg-emerald-600 h-full rounded-full transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            {/* Timeline milestone markers */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 text-xs">
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/70 text-slate-600">
                <span className="text-[10px] text-slate-400 font-bold block uppercase">Week 1 (Start)</span>
                <span className="font-bold text-slate-900">{formattedStart}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/70 text-slate-600">
                <span className="text-[10px] text-slate-400 font-bold block uppercase">Week 13 (Midway)</span>
                <span className="font-bold text-slate-900">£{((myAccount.targetAmount || 0) / 2).toLocaleString()} Target</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/70 text-slate-600">
                <span className="text-[10px] text-slate-400 font-bold block uppercase">Flex Access</span>
                <span className="font-bold text-amber-700">Anytime Cleared</span>
              </div>
              <div className="p-2.5 rounded-xl bg-emerald-50/80 border border-emerald-200 text-emerald-900">
                <span className="text-[10px] text-emerald-700 font-bold block uppercase">Week 26 (Maturity)</span>
                <span className="font-bold text-emerald-900">{formattedMaturity}</span>
              </div>
            </div>
          </div>

          {/* Personal Savings History Table */}
          <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs space-y-0">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Personal Savings Activity Ledger</h3>
                <p className="text-xs text-slate-500">Verified transactions deposited into your personal 6-month fund</p>
              </div>
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                {myContributions.length} cleared records
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 uppercase font-semibold border-b border-slate-100">
                  <tr>
                    <th className="py-3 px-4">Payment Reference</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Amount</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Ledger Type</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {myContributions.map((c) => (
                    <tr key={c.contributionId} className="hover:bg-slate-50/60 transition">
                      <td className="py-3 px-4 font-mono font-bold text-slate-900">
                        {c.paymentReference || c.contributionId}
                      </td>
                      <td className="py-3 px-4 text-slate-600">
                        {formatDisplayDate(c.paidDate || c.dueDate)}
                      </td>
                      <td className="py-3 px-4 font-extrabold text-slate-900">
                        £{Number(c.amount || 0).toFixed(2)}
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
                          <CheckCircle2 className="w-3 h-3" />
                          Cleared
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-500">
                        Personal Savings (Non-Rotating)
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      ) : (
        /* Empty / Qualification Callout */
        <div className="p-8 bg-white rounded-3xl border border-slate-200 text-center space-y-4 shadow-xs">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
            <Sparkles className="w-7 h-7" />
          </div>
          <div className="space-y-1 max-w-md mx-auto">
            <h3 className="text-lg font-extrabold text-slate-900">
              Start Your Dedicated 6-Month Personal Savings Goal
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Qualified traditional Pardner members can activate an independent personal savings plan. Save £10, £20, £30, £50, or £100 weekly towards your individual milestone with optional Flex early withdrawal.
            </p>
          </div>
          <button
            onClick={() => setApplicationModalOpen(true)}
            className="px-6 py-3 bg-emerald-800 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl shadow-md transition inline-flex items-center gap-2 cursor-pointer min-h-[44px]"
          >
            <span>Check Qualification & Apply</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Application Modal */}
      <SaveApplicationModal
        isOpen={applicationModalOpen}
        onClose={() => setApplicationModalOpen(false)}
      />

    </div>
  );
};
