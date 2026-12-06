import React, { useState } from 'react';
import { 
  X, 
  AlertTriangle, 
  ArrowRight, 
  CheckCircle2, 
  ShieldCheck, 
  Zap, 
  Lock, 
  Info,
  CreditCard,
  Building
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { SavingsAccount } from '../../types';

interface FlexWithdrawalModalProps {
  isOpen: boolean;
  onClose: () => void;
  account?: SavingsAccount | null;
  onSuccess?: () => void;
}

export const FlexWithdrawalModal: React.FC<FlexWithdrawalModalProps> = ({
  isOpen,
  onClose,
  account,
  onSuccess
}) => {
  const { userProfile } = useAuth();
  const { requestFlexWithdrawal } = useApp();

  const [amountInput, setAmountInput] = useState<string>('');
  const [reason, setReason] = useState<string>('');
  const [disclaimerAccepted, setDisclaimerAccepted] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successResult, setSuccessResult] = useState<any | null>(null);

  if (!isOpen) return null;

  const currentAvailableBalance = account?.availableBalance ?? 0;
  const numAmount = Number(amountInput) || 0;
  const projectedRemaining = Math.max(0, currentAvailableBalance - numAmount);
  const isOverdraw = numAmount > currentAvailableBalance;

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!account) return;

    if (numAmount <= 0) {
      setErrorMsg('Please enter a valid withdrawal amount greater than £0.');
      return;
    }

    if (isOverdraw) {
      setErrorMsg(`Withdrawal cannot exceed cleared available balance of £${currentAvailableBalance.toLocaleString()}. Traditional circle funds cannot be cross-collateralized.`);
      return;
    }

    if (!disclaimerAccepted) {
      setErrorMsg('Please confirm withdrawal terms.');
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);

    try {
      // Server-side controlled execution via API or context
      const result = await requestFlexWithdrawal(account.accountId, numAmount, reason);
      setSuccessResult(result);
      if (onSuccess) onSuccess();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to process Flex withdrawal.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-amber-950 via-slate-900 to-amber-900 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center text-amber-400">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-300">
                PardnerCircle Flex
              </span>
              <h3 className="text-lg font-bold text-white">Early Access Withdrawal</h3>
              <p className="text-xs text-slate-300">Access your own cleared personal savings</p>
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

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1 text-slate-800 text-xs sm:text-sm">
          
          {successResult ? (
            <div className="text-center py-6 space-y-4 animate-in zoom-in-95 duration-200">
              <div className="w-14 h-14 mx-auto rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center border-4 border-emerald-50">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h4 className="text-lg font-extrabold text-slate-900">Withdrawal Cleared & Transferred</h4>
              <p className="text-xs text-slate-600 max-w-sm mx-auto leading-relaxed">
                £{successResult.requestedAmount.toLocaleString()} has been dispatched to your verified bank account (<code className="font-mono bg-slate-100 px-1 py-0.5 rounded">{successResult.destinationBankMasked || 'Verified UK Bank'}</code>).
              </p>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-left text-xs space-y-1.5 max-w-sm mx-auto">
                <div className="flex justify-between">
                  <span className="text-slate-500">Provider Ref:</span>
                  <span className="font-mono font-bold text-slate-900">{successResult.providerReference}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Remaining Personal Balance:</span>
                  <span className="font-bold text-emerald-700">£{successResult.remainingBalance.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Fee Charged:</span>
                  <span className="font-bold text-slate-700">£0.00 (Standard)</span>
                </div>
              </div>

              <button
                onClick={onClose}
                className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl transition min-h-[44px]"
              >
                Back to Dashboard
              </button>
            </div>
          ) : (
            <form onSubmit={handleWithdraw} className="space-y-5">
              
              {/* Balances Display Card */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                  <span>Total Personal Savings Balance</span>
                  <span className="font-bold text-slate-900">£{(account?.totalContributed ?? 0).toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between text-sm font-extrabold text-slate-900 pt-1 border-t border-slate-200">
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    Cleared Available for Early Withdrawal
                  </span>
                  <span className="text-emerald-700 font-extrabold text-base">
                    £{currentAvailableBalance.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Amount Input */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Withdrawal Amount (£ GBP)
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-extrabold text-lg">
                    £
                  </span>
                  <input
                    type="number"
                    min="1"
                    max={currentAvailableBalance}
                    value={amountInput}
                    onChange={(e) => setAmountInput(e.target.value)}
                    className="w-full pl-9 pr-4 py-3 rounded-xl border border-slate-300 font-extrabold text-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500 min-h-[44px]"
                    placeholder="Enter amount"
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                  <span>Projected remaining after withdrawal:</span>
                  <span className={`font-bold ${isOverdraw ? 'text-rose-600' : 'text-slate-800'}`}>
                    £{projectedRemaining.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Quick Preset Buttons */}
              <div className="flex gap-2">
                {[50, 100, 150, currentAvailableBalance].map((presetVal, i) => (
                  <button
                    key={i}
                    type="button"
                    disabled={presetVal <= 0 || presetVal > currentAvailableBalance}
                    onClick={() => setAmountInput(presetVal.toString())}
                    className="flex-1 py-1.5 px-2 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700 text-xs font-bold rounded-lg border border-slate-200 transition cursor-pointer min-h-[36px]"
                  >
                    {presetVal === currentAvailableBalance ? 'Max' : `£${presetVal}`}
                  </button>
                ))}
              </div>

              {/* Destination Bank Account */}
              <div className="p-3.5 rounded-xl border border-slate-200 bg-white flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-slate-100 text-slate-700">
                    <Building className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-400 uppercase font-bold block">Verified Destination</span>
                    <span className="text-xs font-bold text-slate-900">
                      {userProfile?.bankDetailsConfirmed ? 'Verified UK Bank Account' : 'Link UK Bank Account in KYC'}
                    </span>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                  {userProfile?.bankDetailsConfirmed ? 'Verified' : 'Pending KYC'}
                </span>
              </div>

              {/* Section 4 Rules Notice */}
              <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 text-[11px] text-slate-700 space-y-1.5">
                <p className="font-bold text-amber-950 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-700" />
                  Section 4 Platform Safety Rules Enforced:
                </p>
                <ul className="list-disc list-inside space-y-0.5 text-slate-600 leading-relaxed">
                  <li>You are accessing your own personal savings; members cannot withdraw another member's funds.</li>
                  <li>Withdrawals cannot exceed cleared available balance (£{currentAvailableBalance.toLocaleString()}).</li>
                  <li>Traditional rotating Pardner funds cannot be used to fund Flex withdrawals.</li>
                </ul>
              </div>

              {/* Terms Checkbox */}
              <div className="flex items-start gap-2.5 pt-1">
                <input
                  type="checkbox"
                  id="flexTerms"
                  checked={disclaimerAccepted}
                  onChange={(e) => setDisclaimerAccepted(e.target.checked)}
                  className="mt-0.5 w-4 h-4 text-amber-600 rounded border-slate-300 focus:ring-amber-500 cursor-pointer"
                />
                <label htmlFor="flexTerms" className="text-xs text-slate-600 select-none cursor-pointer">
                  I authorise early access of £{numAmount || 0} from my personal savings. I understand this reduces my 6-month maturity payout accordingly.
                </label>
              </div>

              {/* Error Message */}
              {errorMsg && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition cursor-pointer min-h-[44px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || isOverdraw || numAmount <= 0}
                  className="px-6 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-extrabold text-xs sm:text-sm rounded-xl shadow-md transition flex items-center gap-2 cursor-pointer disabled:opacity-50 min-h-[44px]"
                >
                  <span>{submitting ? 'Verifying & Disbursing...' : `Withdraw £${numAmount || 0}`}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

            </form>
          )}

        </div>

      </div>
    </div>
  );
};
