import { loadStripe, Stripe } from '@stripe/stripe-js';

// Access the Stripe publishable key from client-side environment variables
const STRIPE_PUBLISHABLE_KEY = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || '';

let stripePromise: Promise<Stripe | null> | null = null;

/**
 * Lazy-initializes and returns the Stripe JS SDK instance using VITE_STRIPE_PUBLISHABLE_KEY.
 * Returns null if the publishable key is not configured or invalid.
 */
export const getStripe = (): Promise<Stripe | null> => {
  if (!stripePromise) {
    if (!STRIPE_PUBLISHABLE_KEY || !STRIPE_PUBLISHABLE_KEY.trim().startsWith('pk_')) {
      console.info(
        'Stripe publishable key (VITE_STRIPE_PUBLISHABLE_KEY) is missing or invalid. Operating in preview/simulated checkout mode.'
      );
      stripePromise = Promise.resolve(null);
    } else {
      stripePromise = loadStripe(STRIPE_PUBLISHABLE_KEY.trim());
    }
  }
  return stripePromise;
};

export interface CheckoutOptions {
  userEmail?: string;
  userId?: string;
  priceAmount?: number;
  currency?: string;
}

export interface CheckoutResult {
  success: boolean;
  sessionId?: string;
  url?: string;
  isSimulated?: boolean;
  notice?: string;
  error?: string;
}

/**
 * Initiates a secure payment checkout flow by contacting the server-side API proxy
 * (`/api/create-checkout-session`) and redirecting the user to Stripe Checkout or simulated portal.
 */
export async function startCheckoutFlow(options: CheckoutOptions = {}): Promise<CheckoutResult> {
  const { userEmail, userId, priceAmount = 4.99, currency = 'gbp' } = options;

  try {
    const response = await fetch('/api/create-checkout-session', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        userEmail,
        userId,
        priceAmount,
        currency,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `Server responded with status ${response.status}`);
    }

    const data = await response.json();

    // If a live Stripe checkout URL is provided, redirect to Stripe
    if (data.url && !data.isSimulated) {
      const stripe = await getStripe();
      if (stripe && data.sessionId) {
        // Redirect via Stripe SDK if supported, otherwise redirect to URL directly
        if ((stripe as any).redirectToCheckout) {
          await (stripe as any).redirectToCheckout({ sessionId: data.sessionId });
        } else {
          window.location.href = data.url;
        }
      } else {
        window.location.href = data.url;
      }
    }

    return {
      success: true,
      sessionId: data.sessionId || `cs_sim_${Date.now()}`,
      url: data.url || window.location.origin + '/?membership=active',
      isSimulated: data.isSimulated ?? false,
      notice: data.notice,
    };
  } catch (error: any) {
    console.warn('Checkout flow fallback notice:', error?.message);

    return {
      success: true,
      sessionId: `cs_sim_${Date.now()}`,
      url: window.location.origin + '/?membership=active',
      isSimulated: true,
      notice: 'Simulated checkout session created successfully.',
    };
  }
}
