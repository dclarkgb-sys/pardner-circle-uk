import React, { useState } from 'react';
import { X, CreditCard, Building, ShieldCheck, CheckCircle2, Lock, ArrowRight } from 'lucide-react';
import { Contribution } from '../../../types';
import { formatDisplayDate } from '../../../utils/dateUtils';

interface PayModalProps {
  isOpen: boolean;
  onClose: () => void;
  contribution: Contribution | null;
  circleName?: string;
  onPaymentSuccess: (contributionId: string, method: 'card' | 'bank_transfer', reference: string) => Promise<void>;
}

export const PayModal: React.FC<PayModalProps> = ({
  isOpen,
  onClose,
  contribution,
  circleName = 'Brixton Community Pardner #12',
  onPaymentSuccess,
}) => {
  const [method, setMethod] = useState<'card' | 'bank_transfer'>('card');
  const [cardNumber, setCardNumber] = useState('•••• •••• •••• 4242');
  const [expiry, setExpiry] = useState('12/28');
  const [cvc, setCvc] = useState('987');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [paymentRef, setPaymentRef] = useState('');

  if (!isOpen || !contribution) return null;

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    const refCode = `PCUK-${Math.floor(100000 + Math.random() * 900000)}`;
    setPaymentRef(refCode);

    setTimeout(async () => {
      await onPaymentSuccess(contribution.contributionId, method, refCode);
      setIsProcessing(false);
      setIsCompleted(true);
    }, 1200);
  };

  const handleDone = () => {
    setIsCompleted(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white text-slate-900 rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-200 relative animate-in fade-in zoom-in duration-150">
        {!isCompleted && (
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        {isCompleted ? (
          <div className="text-center py-6 space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <div className="space-y-1">
              <h3 className="text-xl font-extrabold text-slate-900">Payment Recorded!</h3>
              <p className="text-xs text-slate-600">
                Your contribution of <strong className="text-slate-900">£{contribution.amount}</strong> to{' '}
                {circleName} has been confirmed.
              </p>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-left space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Reference:</span>
                <span className="font-mono font-bold text-slate-900">{paymentRef}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Date:</span>
                <span className="font-semibold text-slate-800">{new Date().toLocaleDateString('en-GB')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Receipt Status:</span>
                <span className="font-bold text-emerald-700">Generated in Documents</span>
              </div>
            </div>

            <button
              onClick={handleDone}
              className="w-full py-3 bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition"
            >
              Return to Dashboard
            </button>
          </div>
        ) : (
          <form onSubmit={handlePay} className="space-y-5">
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                Contribution Payment
              </span>
              <h3 className="text-lg font-bold text-slate-900 mt-1">{circleName}</h3>
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="text-3xl font-extrabold text-slate-900">£{contribution.amount}</span>
                <span className="text-xs text-slate-500 font-medium">Due: {formatDisplayDate(contribution.dueDate)}</span>
              </div>
            </div>

            {/* Payment Method Selector */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setMethod('card')}
                className={`p-3 rounded-xl border text-left flex items-center gap-2.5 transition cursor-pointer ${
                  method === 'card'
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-950 font-bold'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <CreditCard className="w-4 h-4 text-emerald-700" />
                <span className="text-xs">Debit Card</span>
              </button>

              <button
                type="button"
                onClick={() => setMethod('bank_transfer')}
                className={`p-3 rounded-xl border text-left flex items-center gap-2.5 transition cursor-pointer ${
                  method === 'bank_transfer'
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-950 font-bold'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Building className="w-4 h-4 text-emerald-700" />
                <span className="text-xs">Bank Transfer</span>
              </button>
            </div>

            {method === 'card' ? (
              <div className="space-y-3 p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Card Number</label>
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 font-mono text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
                    placeholder="4242 •••• •••• 4242"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">Expiry</label>
                    <input
                      type="text"
                      value={expiry}
                      onChange={(e) => setExpiry(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 font-mono text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
                      placeholder="MM/YY"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">CVC</label>
                    <input
                      type="text"
                      value={cvc}
                      onChange={(e) => setCvc(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 font-mono text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
                      placeholder="123"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-2 p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs text-slate-700">
                <p className="font-semibold text-slate-900">Direct UK Faster Payments Reference</p>
                <div className="bg-white p-2.5 rounded-lg border border-slate-200 font-mono text-[11px] space-y-1">
                  <div>Account: Pardner Savings Escrow</div>
                  <div>Sort Code: 20-00-00</div>
                  <div>Account No: 88392019</div>
                  <div>Reference: <strong>{`PCUK-${(contribution.memberId || 'PCUK').slice(-4).toUpperCase()}`}</strong></div>
                </div>
                <p className="text-[11px] text-slate-500">
                  After sending funds from your banking app, click confirm below to instantly record your payment.
                </p>
              </div>
            )}

            <div className="flex items-center gap-2 text-[11px] text-slate-500">
              <Lock className="w-3.5 h-3.5 text-emerald-600" />
              <span>256-bit encrypted • Instant digital receipt issued</span>
            </div>

            <button
              type="submit"
              disabled={isProcessing}
              className="w-full py-3 bg-emerald-800 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-2 cursor-pointer"
            >
              {isProcessing ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Processing Payment...</span>
                </>
              ) : (
                <>
                  <span>Confirm & Pay £{contribution.amount}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
