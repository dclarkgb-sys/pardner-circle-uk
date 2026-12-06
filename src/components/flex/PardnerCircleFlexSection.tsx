import React, { useState } from 'react';
import { 
  Zap, 
  ShieldCheck, 
  ArrowRight, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  Building, 
  Info, 
  RefreshCw,
  Lock,
  ExternalLink
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { FlexWithdrawalModal } from './FlexWithdrawalModal';
import { formatDisplayDate } from '../../utils/dateUtils';

export const PardnerCircleFlexSection: React.FC = () => {
  const { userProfile, currentUser } = useAuth();
  const { savingsAccounts, savingsWithdrawals } = useApp();

  const [modalOpen, setModalOpen] = useState(false);

  const currentUserId = userProfile?.userId || currentUser?.uid || '';
  const myAccount = currentUserId ? savingsAccounts.find(a => a && a.userId === currentUserId) : undefined;
  const myWithdrawals = currentUserId ? savingsWithdrawals.filter(w => w && w.userId === currentUserId) : [];

  const currentClearedBalance = Number(myAccount?.availableBalance ?? 0);
  const totalWithdrawnSoFar = Number(myAccount?.totalWithdrawn ?? 0);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* Header Banner */}
      <div className="p-6 bg-gradient-to-r from-amber-950 via-slate-900 to-amber-900 text-white rounded-3xl shadow-md border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-400/30">
              Product C • Early Access Facility
            </span>
            <span className="text-xs text-slate-300">
              Personal Savings Liquidity • Cleared Balances Only
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white">
            PardnerCircle Flex
          </h2>
          <p className="text-xs text-slate-300 max-w-xl">
            Access your own available personal savings before 6-month maturity whenever life happens. Subject to cleared funds and agreed terms.
          </p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          disabled={!myAccount || currentClearedBalance <= 0}
          className="px-5 py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs sm:text-sm rounded-xl shadow-md transition flex items-center gap-2 cursor-pointer disabled:opacity-50 min-h-[44px]"
        >
          <Zap className="w-4 h-4" />
          <span>Request Early Access (£{currentClearedBalance.toLocaleString()} Max)</span>
        </button>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        {/* Available Withdrawal Balance */}
        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Available Withdrawal Balance
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800">
              Cleared Funds
            </span>
          </div>
          <div className="text-3xl font-extrabold text-amber-900">
            £{currentClearedBalance.toLocaleString()}
          </div>
          <p className="text-xs text-slate-500 font-medium">
            Available for immediate withdrawal to your verified account
          </p>
        </div>

        {/* Total Early Withdrawals Disbursed */}
        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
            Total Early Withdrawals
          </span>
          <div className="text-3xl font-extrabold text-slate-900">
            £{totalWithdrawnSoFar.toLocaleString()}
          </div>
          <p className="text-xs text-slate-500 font-medium">
            {myWithdrawals.length} early withdrawal request fulfilled
          </p>
        </div>

        {/* Verified Payout Destination */}
        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Destination Account
            </span>
            <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> {userProfile?.bankDetailsConfirmed ? 'Verified' : 'Pending KYC'}
            </span>
          </div>
          <div className="text-base font-bold text-slate-900 pt-1">
            {userProfile?.bankDetailsConfirmed ? 'Verified UK Bank Account' : 'Link UK Bank Account in KYC'}
          </div>
          <p className="text-xs text-slate-500 font-medium">
            Name matches KYC identity record: {userProfile ? `${userProfile.firstName || ''} ${userProfile.lastName || ''}`.trim() || userProfile.displayName || 'Verified Member' : 'Verified Member'}
          </p>
        </div>

      </div>

      {/* Section 4 Important Operational Rules Notice */}
      <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 space-y-2 text-xs text-slate-800">
        <h4 className="font-extrabold text-amber-950 flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-amber-700" />
          PardnerCircle Flex Compliance & Safeguarding Rules:
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-slate-700 text-[11px] sm:text-xs">
          <div className="flex items-start gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-600 mt-1.5 shrink-0" />
            <span><strong>No Member Cross-Drawing:</strong> Members cannot withdraw money belonging to another member.</span>
          </div>
          <div className="flex items-start gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-600 mt-1.5 shrink-0" />
            <span><strong>Capped to Cleared Funds:</strong> Withdrawals cannot exceed your cleared available personal balance. Pending payments cannot be withdrawn.</span>
          </div>
          <div className="flex items-start gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-600 mt-1.5 shrink-0" />
            <span><strong>Zero Traditional Circle Cross-Funding:</strong> Traditional rotating Pardner money cannot be used to fund Flex withdrawals.</span>
          </div>
          <div className="flex items-start gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-600 mt-1.5 shrink-0" />
            <span><strong>Server Provider Confirmation:</strong> The platform updates balances only after payment provider confirmation.</span>
          </div>
        </div>
      </div>

      {/* Withdrawal History Table */}
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs space-y-0">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Flex Withdrawal History & Processing Status</h3>
            <p className="text-xs text-slate-500">Audit trail of all early access disbursements</p>
          </div>
          <span className="text-xs text-slate-400">
            {myWithdrawals.length} transactions
          </span>
        </div>

        {myWithdrawals.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">
            No Flex withdrawals requested yet. Your personal savings remain 100% intact towards your 6-month maturity target.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase font-semibold border-b border-slate-100">
                <tr>
                  <th className="py-3 px-4">Withdrawal ID</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Remaining Balance</th>
                  <th className="py-3 px-4">Destination</th>
                  <th className="py-3 px-4">Processing Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {myWithdrawals.map((w) => {
                  const amountVal = Number(w.requestedAmount ?? (w as any).amount ?? 0);
                  const remainingVal = Number(w.remainingBalance ?? (w as any).remainingBalanceAfter ?? 0);
                  return (
                    <tr key={w.withdrawalId} className="hover:bg-slate-50/60 transition">
                      <td className="py-3 px-4 font-mono font-bold text-slate-900">
                        {w.providerReference || w.withdrawalId}
                      </td>
                      <td className="py-3 px-4 text-slate-600">
                        {formatDisplayDate(w.requestedAt || w.confirmedAt)}
                      </td>
                      <td className="py-3 px-4 font-extrabold text-amber-900">
                        £{amountVal.toFixed(2)}
                      </td>
                      <td className="py-3 px-4 font-bold text-slate-700">
                        £{remainingVal.toFixed(2)}
                      </td>
                      <td className="py-3 px-4 text-slate-600">
                        {w.destinationBankMasked || 'Verified Bank'}
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
                          <CheckCircle2 className="w-3 h-3" />
                          Confirmed & Disbursed
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      <FlexWithdrawalModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        account={myAccount}
      />

    </div>
  );
};
