import React, { useState, useEffect } from 'react';
import { Shield, Lock, CreditCard, CheckCircle2, X, Sparkles, RefreshCw, Check, ExternalLink } from 'lucide-react';
import { 
  createMembershipSubscriptionCheckoutSession, 
  createCustomerPortalSession, 
  initializeStripeSDK 
} from '../../services/stripeService';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  isAlreadySubscribed?: boolean;
  nextBillingDate?: string;
  memberName?: string;
  userEmail?: string;
  userId?: string;
}

export const MembershipUpgradeModal: React.FC<Props> = ({
  isOpen,
  onClose,
  onSuccess,
  isAlreadySubscribed = false,
  nextBillingDate = '3rd September 2026',
  memberName,
  userEmail,
  userId
}) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeTab, setActiveTab] = useState<'checkout' | 'portal'>(isAlreadySubscribed ? 'portal' : 'checkout');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [cardName, setCardName] = useState(memberName || '');
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [noticeMessage, setNoticeMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      initializeStripeSDK().catch((err) => {
        console.warn('Stripe SDK pre-initialization note:', err);
      });
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleStripeSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    setNoticeMessage(null);

    try {
      const response = await createMembershipSubscriptionCheckoutSession({
        userEmail,
        userId,
        priceAmount: 4.99,
        currency: 'gbp',
      });

      if (response.notice) {
        setNoticeMessage(response.notice);
      }

      if (response.url && !response.isSimulated) {
        window.location.href = response.url;
        return;
      }

      if (response.success) {
        setPaymentSuccess(true);
        setTimeout(() => {
          onSuccess();
          onClose();
        }, 1500);
      }
    } catch (err: any) {
      console.error('Subscription checkout session error:', err);
      setNoticeMessage('Failed to initialize Stripe checkout. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleManageSubscription = async () => {
    setIsProcessing(true);
    setNoticeMessage(null);

    try {
      const response = await createCustomerPortalSession({
        customerId: 'cus_active_member',
      });

      if (response.notice) {
        setNoticeMessage(response.notice);
      }

      if (response.url) {
        window.location.href = response.url;
      }
    } catch (err: any) {
      console.error('Customer portal error:', err);
      setNoticeMessage('Failed to open Stripe Customer Portal. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-slate-900 border border-slate-700 text-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl relative space-y-6">
        
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1.5 rounded-full bg-slate-800 transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
          <div className="p-3 bg-amber-500/20 text-amber-400 rounded-2xl border border-amber-500/30">
            <CreditCard className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-serif font-bold text-xl text-white">Stripe Billing Portal</h3>
              <span className="px-2.5 py-0.5 bg-emerald-500/20 text-emerald-400 text-[10px] font-extrabold rounded-full border border-emerald-500/30">
                FCA Safe & Non-Custodial
              </span>
            </div>
            <p className="text-xs text-slate-300">
              Product: <strong className="text-amber-300">Pardner Circle UK Membership (£4.99/mo)</strong>
            </p>
          </div>
        </div>

        {noticeMessage && (
          <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-200 text-xs flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{noticeMessage}</span>
          </div>
        )}

        {paymentSuccess ? (
          <div className="py-8 text-center space-y-4">
            <div className="w-16 h-16 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto border border-emerald-500/40">
              <Check className="w-8 h-8 text-emerald-400" />
            </div>
            <h4 className="text-2xl font-serif font-bold text-white">Membership Activated!</h4>
            <p className="text-sm text-slate-300">
              Welcome to Pardner Circle UK Membership. All limits have been unlocked!
            </p>
          </div>
        ) : isAlreadySubscribed && activeTab === 'portal' ? (
          /* Stripe Customer Portal View */
          <div className="space-y-4">
            <div className="p-4 bg-slate-800/90 rounded-2xl border border-slate-700 space-y-3">
              <div className="flex justify-between items-center border-b border-slate-700 pb-2">
                <span className="text-xs text-slate-400 font-semibold">Current Plan:</span>
                <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 font-bold text-xs rounded-full border border-emerald-500/30">
                  Membership (£4.99/mo Active)
                </span>
              </div>
              <div className="flex justify-between items-center border-b border-slate-700 pb-2 text-xs">
                <span className="text-slate-400">Next Billing Date:</span>
                <span className="font-bold text-amber-300">{nextBillingDate}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">Payment Method:</span>
                <span className="font-mono text-slate-200">Visa ending in 4242</span>
              </div>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={handleManageSubscription}
                disabled={isProcessing}
                className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl border border-slate-600 transition flex items-center justify-center gap-2 cursor-pointer"
              >
                {isProcessing ? (
                  <RefreshCw className="w-4 h-4 animate-spin text-amber-400" />
                ) : (
                  <RefreshCw className="w-4 h-4 text-amber-400" />
                )}
                Manage Subscription on Stripe Portal
              </button>
            </div>
          </div>
        ) : (
          /* Stripe Checkout Form */
          <form onSubmit={handleStripeSubscribe} className="space-y-4">
            <div className="p-4 bg-emerald-950/60 rounded-2xl border border-emerald-600/40 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-300 uppercase tracking-wider">Order Summary</span>
                <span className="text-xs text-amber-300 font-extrabold">£4.99 / month</span>
              </div>
              <p className="text-[11px] text-slate-300 leading-snug">
                Unlocks unlimited circles, admin dashboard, rotation editor, digital receipts, 48-hr reminders, compliance logs, CSV exports, and matching engine.
              </p>
            </div>

            <div className="space-y-3 text-left">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Cardholder Name</label>
                <input
                  type="text"
                  required
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white text-xs focus:ring-2 focus:ring-amber-400 outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Card Number (Stripe Encrypted)</label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white text-xs font-mono focus:ring-2 focus:ring-amber-400 outline-none pl-10"
                  />
                  <CreditCard className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">Expiry Date</label>
                  <input
                    type="text"
                    required
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white text-xs font-mono focus:ring-2 focus:ring-amber-400 outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">CVC / CVV</label>
                  <input
                    type="text"
                    required
                    value={cardCvc}
                    onChange={(e) => setCardCvc(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white text-xs font-mono focus:ring-2 focus:ring-amber-400 outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 text-[11px] text-slate-400 pt-1">
              <Lock className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Payments are processed securely via Stripe. Non-custodial record keeping platform.</span>
            </div>

            <button
              type="submit"
              disabled={isProcessing}
              className="w-full py-3.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm rounded-2xl shadow-xl shadow-amber-500/20 transition flex items-center justify-center gap-2 cursor-pointer"
            >
              {isProcessing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                  <span>Processing Stripe Payment...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4.5 h-4.5 text-slate-950" />
                  <span>Subscribe Now — £4.99/month</span>
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
