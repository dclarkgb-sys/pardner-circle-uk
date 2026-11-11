import { apiFetch } from './apiClient';

export interface CreatePaymentIntentParams {
  contributionAmount: number;
  currency?: string;
  userId?: string;
  circleId?: string;
  contributionId?: string;
  productType?: 'traditional' | 'save';
}

export interface PaymentIntentResult {
  clientSecret: string;
  paymentIntentId: string;
  amount: number;
  amountInMinorUnits: number;
  currency: string;
  isSimulated: boolean;
  notice?: string;
  error?: string;
}

export interface ConfirmPaymentParams {
  paymentIntentId: string;
  clientSecret: string;
  circleId?: string;
  contributionId?: string;
  userId?: string;
}

export interface ConfirmPaymentResult {
  success: boolean;
  paymentStatus: string;
  amountPaid: number;
  currency: string;
  updatedLedger: {
    contributionId: string;
    circleId: string;
    memberId: string;
    status: string;
    paidDate?: string;
    paymentReference: string;
    amount: number;
  };
  message: string;
}

export async function createPaymentIntent(params: CreatePaymentIntentParams): Promise<PaymentIntentResult> {
  try {
    return await apiFetch<PaymentIntentResult>('/api/create-payment-intent', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  } catch (err: any) {
    console.error('Failed to create payment intent:', err);
    throw new Error(err.message || 'Payment intent creation failed');
  }
}

export async function confirmPayment(params: ConfirmPaymentParams): Promise<ConfirmPaymentResult> {
  try {
    return await apiFetch<ConfirmPaymentResult>('/api/confirm-payment', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  } catch (err: any) {
    console.error('Failed to confirm payment:', err);
    throw new Error(err.message || 'Payment confirmation failed');
  }
}

export interface CreatePayoutParams {
  payoutAmount: number;
  currency?: string;
  circleId?: string;
  recipientId?: string;
  payoutId?: string;
}

export interface PayoutResult {
  payoutId: string;
  amount: number;
  amountInMinorUnits: number;
  currency: string;
  status: string;
  isSimulated: boolean;
  notice?: string;
  error?: string;
}

export async function createStripePayout(params: CreatePayoutParams): Promise<PayoutResult> {
  try {
    return await apiFetch<PayoutResult>('/api/create-payout', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  } catch (err: any) {
    console.error('Failed to create Stripe payout:', err);
    throw new Error(err.message || 'Stripe payout creation failed');
  }
}

export async function sendStripeWebhookEvent(
  eventType: 'payment_intent.succeeded' | 'payment_intent.payment_failed' | 'payout.paid', 
  payloadData: any
): Promise<any> {
  try {
    // In production, webhooks are triggered only by Stripe with verified signatures
    if (process.env.NODE_ENV === 'production') {
      console.warn('Manual webhook triggers are disabled in production.');
      return { success: false, message: 'Webhooks can only be triggered by Stripe in production.' };
    }

    const response = await fetch('/api/stripe-webhook', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        type: eventType,
        data: {
          object: payloadData,
        },
      }),
    });

    return await response.json().catch(() => ({ received: true }));
  } catch (err) {
    console.warn('Simulated webhook event dispatched:', err);
    return { received: true };
  }
}
