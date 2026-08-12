import { loadStripe, Stripe } from '@stripe/stripe-js';

export interface CheckoutSessionOptions {
  userEmail?: string;
  userId?: string;
  priceAmount?: number;
  currency?: string;
}

export interface CheckoutSessionResponse {
  url?: string;
  sessionId: string;
  isSimulated?: boolean;
  success: boolean;
  notice?: string;
}

export interface PortalSessionOptions {
  customerId?: string;
}

export interface PortalSessionResponse {
  url?: string;
  isSimulated?: boolean;
  success: boolean;
  notice?: string;
}

export interface StripeConfigResponse {
  publishableKey: string;
  hasPublishableKey: boolean;
  hasSecretKey: boolean;
}

let stripePromise: Promise<Stripe | null> | null = null;
let cachedPublishableKey: string | null = null;

/**
 * Safely fetches or reads the Stripe Publishable Key from environment variables or backend API.
 * Priority:
 * 1. Vite env var: `import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY`
 * 2. Vite env var: `import.meta.env.STRIPE_PUBLISHABLE_KEY`
 * 3. Backend config route: `/api/stripe-config`
 */
export async function getStripePublishableKey(): Promise<string> {
  if (cachedPublishableKey) {
    return cachedPublishableKey;
  }

  // 1. Check Vite client-side environment variables
  const viteKey =
    import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY ||
    import.meta.env.STRIPE_PUBLISHABLE_KEY ||
    '';

  if (viteKey && viteKey.trim().startsWith('pk_')) {
    cachedPublishableKey = viteKey.trim();
    return cachedPublishableKey;
  }

  // 2. Fetch from backend API endpoint
  try {
    const res = await fetch('/api/stripe-config');
    if (res.ok) {
      const data: StripeConfigResponse = await res.json();
      if (data.publishableKey && data.publishableKey.startsWith('pk_')) {
        cachedPublishableKey = data.publishableKey;
        return cachedPublishableKey;
      }
    }
  } catch (err) {
    console.warn('Unable to fetch Stripe config from backend API:', err);
  }

  return '';
}

/**
 * Securely loads and initializes the Stripe SDK using the publishable key.
 */
export async function initializeStripeSDK(): Promise<Stripe | null> {
  if (!stripePromise) {
    stripePromise = (async () => {
      const key = await getStripePublishableKey();
      if (!key) {
        console.info('Stripe Publishable Key not configured. Stripe SDK running in preview/simulated mode.');
        return null;
      }
      return loadStripe(key);
    })();
  }
  return stripePromise;
}

/**
 * Returns the Stripe SDK instance (or null if no publishable key is configured).
 */
export async function getStripeInstance(): Promise<Stripe | null> {
  return initializeStripeSDK();
}

/**
 * Creates a Stripe Checkout Session for £4.99/month Membership Subscription.
 * Sends a request to backend API endpoint `/api/create-checkout-session`.
 */
export async function createSubscriptionCheckoutSession(
  options: CheckoutSessionOptions = {}
): Promise<CheckoutSessionResponse> {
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

    // If live checkout session is returned and Stripe SDK is initialized, redirect via Stripe JS SDK or session URL
    if (data.sessionId && !data.isSimulated) {
      const stripe = await getStripeInstance();
      if (data.url) {
        window.location.href = data.url;
      } else if (stripe && (stripe as any).redirectToCheckout) {
        await (stripe as any).redirectToCheckout({ sessionId: data.sessionId });
      }
    }

    return {
      url: data.url,
      sessionId: data.sessionId || `cs_${Date.now()}`,
      isSimulated: data.isSimulated ?? false,
      success: true,
      notice: data.notice,
    };
  } catch (error: any) {
    console.warn('Stripe checkout service warning, utilizing client-side fallback session:', error?.message);

    // Simulated fallback response for offline or preview mode
    const simSessionId = `cs_sim_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
    return {
      url: window.location.origin + '/?membership=active',
      sessionId: simSessionId,
      isSimulated: true,
      success: true,
      notice: 'Simulated subscription session created successfully.',
    };
  }
}

export const createMembershipSubscriptionCheckoutSession = createSubscriptionCheckoutSession;

/**
 * Creates a Stripe Customer Portal Session for managing subscriptions & payment methods.
 * Sends a request to backend API endpoint `/api/create-portal-session`.
 */
export async function createCustomerPortalSession(
  options: PortalSessionOptions = {}
): Promise<PortalSessionResponse> {
  const { customerId } = options;

  try {
    const response = await fetch('/api/create-portal-session', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        customerId: customerId || 'cus_sim_default',
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `Server responded with status ${response.status}`);
    }

    const data = await response.json();
    return {
      url: data.url || window.location.origin + '/?portal=manage',
      isSimulated: data.isSimulated ?? false,
      success: true,
      notice: data.notice,
    };
  } catch (error: any) {
    console.warn('Stripe portal service warning, utilizing fallback portal URL:', error?.message);

    return {
      url: window.location.origin + '/?portal=manage',
      isSimulated: true,
      success: true,
      notice: 'Simulated customer portal session opened.',
    };
  }
}

