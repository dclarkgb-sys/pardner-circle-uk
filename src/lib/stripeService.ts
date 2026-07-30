export interface CreatePaymentIntentParams {
  contributionAmount: number;
  currency?: string;
  userId?: string;
  circleId?: string;
  contributionId?: string;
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
  updatedBalance: {
    circleId: string;
    totalCollectedIncrement: number;
    status: string;
    lastUpdated: string;
  };
  updatedRotation: {
    circleId: string;
    memberId: string;
    contributionRecorded: boolean;
    roundProgress: string;
    nextPayoutStatus: string;
    lastUpdated: string;
  };
  message: string;
}

export async function createPaymentIntent(params: CreatePaymentIntentParams): Promise<PaymentIntentResult> {
  try {
    const response = await fetch('/api/create-payment-intent', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(params),
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error || `Server responded with status ${response.status}`);
    }

    const data: PaymentIntentResult = await response.json();
    return data;
  } catch (err: any) {
    console.error('Failed to create payment intent:', err);
    throw new Error(err.message || 'Payment intent creation failed');
  }
}

export async function confirmPayment(params: ConfirmPaymentParams): Promise<ConfirmPaymentResult> {
  try {
    const response = await fetch('/api/confirm-payment', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(params),
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error || `Confirm payment failed with status ${response.status}`);
    }

    const data: ConfirmPaymentResult = await response.json();
    return data;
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
    const response = await fetch('/api/create-payout', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(params),
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error || `Server responded with status ${response.status}`);
    }

    const data: PayoutResult = await response.json();
    return data;
  } catch (err: any) {
    console.error('Failed to create Stripe payout:', err);
    throw new Error(err.message || 'Stripe payout creation failed');
  }
}

export async function sendStripeWebhookEvent(eventType: 'payment_intent.succeeded' | 'payment_intent.payment_failed' | 'payout.paid', payloadData: any) {
  try {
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

    return await response.json();
  } catch (err: any) {
    console.error('Webhook dispatch failed:', err);
    throw err;
  }
}

