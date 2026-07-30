import React, { useState, useEffect } from 'react';
import { X, CreditCard, ShieldCheck, Lock, CheckCircle2, AlertCircle, Loader2, Sparkles, Check, Server } from 'lucide-react';
import { createPaymentIntent, confirmPayment, sendStripeWebhookEvent, PaymentIntentResult, ConfirmPaymentResult } from '../../lib/stripeService';
import { Circle, Contribution } from '../../types';

interface StripePaymentModalProps {
  circle: Circle;
  contribution: Contribution;
  userId?: string;
  onClose: () => void;
  onSuccess: (contributionId: string, reference: string) => void;
}

export const StripePaymentModal: React.FC<StripePaymentModalProps> = ({
  circle,
  contribution,
  userId = 'usr_current',
  onClose,
  onSuccess,
}) => {
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [paymentIntent, setPaymentIntent] = useState<PaymentIntentResult | null>(null);
  const [confirmationResult, setConfirmationResult] = useState<ConfirmPaymentResult | null>(null);
  const [webhookLog, setWebhookLog] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);

  // Form states
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');

  useEffect(() => {
    let isMounted = true;
    async function initIntent() {
      setLoading(true);
      setError(null);
      try {
        const result = await createPaymentIntent({
          contributionAmount: contribution.amount,
          currency: 'gbp',
          userId,
          circleId: circle.circleId,
          contributionId: contribution.contributionId,
        });
        if (isMounted) {
          setPaymentIntent(result);
        }
      } catch (err: any) {
        if (isMounted) {
          setError(err.message || 'Unable to connect to Stripe server');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }
    initIntent();
    return () => {
      isMounted = false;
    };
  }, [circle.circleId, contribution.amount, contribution.contributionId, userId]);

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentIntent) return;

    setProcessing(true);
    setError(null);

    try {
      // 1. Confirm Payment using Client Secret / PaymentIntent ID
      const confirmRes = await confirmPayment({
        paymentIntentId: paymentIntent.paymentIntentId,
        clientSecret: paymentIntent.clientSecret,
        circleId: circle.circleId,
        contributionId: contribution.contributionId,
        userId,
      });

      setConfirmationResult(confirmRes);

      // 2. Dispatch Stripe Webhook Event (payment_intent.succeeded)
      const webhookRes = await sendStripeWebhookEvent('payment_intent.succeeded', {
        id: paymentIntent.paymentIntentId,
        amount: paymentIntent.amountInMinorUnits,
        currency: paymentIntent.currency,
        metadata: {
          circleId: circle.circleId,
          contributionId: contribution.contributionId,
          userId,
        },
      });

      setWebhookLog(webhookRes.actionSummary || 'Stripe payment_intent.succeeded webhook processed.');
      setCompleted(true);
      setProcessing(false);

      const ref = `STRIPE-${paymentIntent.paymentIntentId}`;
      setTimeout(() => {
        onSuccess(contribution.contributionId, ref);
      }, 2500);

    } catch (err: any) {
      setError(err.message || 'Payment confirmation failed');
      setProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-100 transition-all transform animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-900 via-emerald-950 to-slate-900 text-white p-6 relative">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 text-slate-400 hover:text-white bg-white/10 hover:bg-white/20 p-2 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-2xl bg-amber-400/20 text-amber-400 border border-amber-400/30 flex items-center justify-center font-bold">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs uppercase tracking-wider font-semibold text-emerald-300">
                Stripe Direct PaymentIntent
              </span>
              <h3 className="text-xl font-bold font-serif text-white">
                Pay Contribution
              </h3>
            </div>
          </div>
          <p className="text-xs text-emerald-100/80">
            {circle.name} • {contribution.periodLabel || 'Monthly Round'}
          </p>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          
          {/* Summary Box */}
          <div className="bg-emerald-50/70 rounded-2xl p-4 border border-emerald-100 flex items-center justify-between">
            <div>
              <p className="text-xs text-emerald-700 font-medium">Total Payable Contribution</p>
              <p className="text-2xl font-extrabold text-emerald-950 font-serif">
                £{contribution.amount.toLocaleString('en-GB', { minimumFractionDigits: 2 })} <span className="text-xs font-normal text-slate-500">GBP</span>
              </p>
            </div>
            <div className="text-right">
              <span className="inline-flex items-center gap-1 text-xs px-2.5 py-1 bg-emerald-100 text-emerald-800 font-semibold rounded-full border border-emerald-200">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Encrypted
              </span>
            </div>
          </div>

          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center text-center space-y-3">
              <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
              <p className="text-sm text-slate-600 font-medium">Initializing Stripe Payment Intent...</p>
              <p className="text-xs text-slate-400">Connecting securely to server API</p>
            </div>
          ) : completed ? (
            <div className="py-6 text-center space-y-4">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <div>
                <h4 className="text-xl font-bold text-slate-900">Payment Confirmed!</h4>
                <p className="text-xs text-slate-600 mt-1">
                  Payment confirmed using client secret. Reference ID:
                </p>
                <div className="mt-2 inline-block bg-slate-100 border border-slate-200 text-slate-800 text-xs font-mono px-3 py-1.5 rounded-lg">
                  STRIPE-{paymentIntent?.paymentIntentId}
                </div>
              </div>

              {/* Updates Breakdown */}
              <div className="bg-emerald-50/80 border border-emerald-200 rounded-2xl p-3 text-left space-y-2 text-xs">
                <div className="font-semibold text-emerald-950 flex items-center gap-1.5 border-b border-emerald-200 pb-1.5">
                  <Server className="w-3.5 h-3.5 text-emerald-700" /> Backend Automated Updates
                </div>
                <div className="space-y-1 text-slate-700 font-sans">
                  <div className="flex items-center justify-between">
                    <span>✓ Contribution Ledger:</span>
                    <span className="font-semibold text-emerald-800">Status marked as Paid</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>✓ Circle Balance:</span>
                    <span className="font-semibold text-emerald-800">+£{contribution.amount} GBP recorded</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>✓ Rotation Schedule:</span>
                    <span className="font-semibold text-emerald-800">Payout threshold recalculated</span>
                  </div>
                </div>

                {webhookLog && (
                  <div className="mt-2 text-[11px] bg-white/80 p-2 rounded-lg border border-emerald-200 font-mono text-emerald-900">
                    ⚡ Webhook: payment_intent.succeeded
                  </div>
                )}
              </div>

              <p className="text-xs text-emerald-600 font-medium flex items-center justify-center gap-1 pt-1 animate-pulse">
                <Sparkles className="w-3.5 h-3.5" /> Synchronizing ledger and returning to dashboard...
              </p>
            </div>
          ) : error ? (
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-rose-800 text-sm space-y-2">
              <div className="flex items-center gap-2 font-semibold">
                <AlertCircle className="w-4 h-4 text-rose-600" /> Failed to setup Payment Intent
              </div>
              <p className="text-xs text-rose-600">{error}</p>
              <button
                onClick={() => window.location.reload()}
                className="mt-2 text-xs text-rose-800 underline font-semibold"
              >
                Retry Request
              </button>
            </div>
          ) : (
            <form onSubmit={handlePay} className="space-y-4">
              
              {/* PaymentIntent Metadata Badge */}
              {paymentIntent && (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs space-y-1">
                  <div className="flex items-center justify-between text-slate-600 font-mono">
                    <span>Intent ID:</span>
                    <span className="font-semibold text-slate-800">{paymentIntent.paymentIntentId}</span>
                  </div>
                  {paymentIntent.isSimulated && (
                    <div className="text-[11px] text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 font-sans mt-1">
                      ℹ️ {paymentIntent.notice || 'Stripe simulated mode active'}
                    </div>
                  )}
                </div>
              )}

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Cardholder Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Aisha Okonkwo"
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Card Number
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      placeholder="4242 •••• •••• 4242"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      className="w-full px-3.5 py-2.5 pl-10 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all font-mono"
                    />
                    <CreditCard className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Expiry Date
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="MM / YY"
                      value={expiry}
                      onChange={(e) => setExpiry(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      CVC / CVV
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="123"
                      maxLength={4}
                      value={cvc}
                      onChange={(e) => setCvc(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all font-mono"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={processing}
                  className="w-full py-3.5 px-4 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {processing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Processing Payment Intent...
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" /> Pay £{contribution.amount.toFixed(2)} GBP via Stripe
                    </>
                  )}
                </button>
              </div>

              <div className="flex items-center justify-center gap-2 text-[11px] text-slate-400 text-center pt-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> 256-Bit SSL Secured • Powered by Stripe API
              </div>
            </form>
          )}

        </div>
      </div>
    </div>
  );
};
