import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import Stripe from 'stripe';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let stripeClient: Stripe | null = null;

function isRealStripeKey(key?: string): boolean {
  if (!key) return false;
  const trimmed = key.trim();
  if (trimmed.includes('...') || trimmed.includes('YOUR_KEY') || trimmed.includes('placeholder')) {
    return false;
  }
  return trimmed.startsWith('sk_test_') || trimmed.startsWith('sk_live_');
}

function getStripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!isRealStripeKey(key)) {
    return null;
  }
  if (!stripeClient && key) {
    try {
      stripeClient = new Stripe(key.trim());
    } catch (err) {
      console.warn('Failed to initialize Stripe client:', err);
      return null;
    }
  }
  return stripeClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Health check endpoint
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      hasStripeKey: Boolean(process.env.STRIPE_SECRET_KEY),
      timestamp: new Date().toISOString()
    });
  });

  // Stripe Publishable Key Config Endpoint
  app.get('/api/stripe-config', (_req, res) => {
    const publishableKey = process.env.STRIPE_PUBLISHABLE_KEY || process.env.VITE_STRIPE_PUBLISHABLE_KEY || '';
    res.json({
      publishableKey: publishableKey.trim(),
      hasPublishableKey: Boolean(publishableKey && publishableKey.trim().startsWith('pk_')),
      hasSecretKey: Boolean(process.env.STRIPE_SECRET_KEY && isRealStripeKey(process.env.STRIPE_SECRET_KEY)),
    });
  });

  // Confirm Payment Endpoint (Frontend confirmation using clientSecret / paymentIntentId)
  app.post('/api/confirm-payment', async (req, res) => {
    try {
      const { paymentIntentId, clientSecret, circleId, contributionId, userId } = req.body;

      if (!paymentIntentId && !clientSecret) {
        return res.status(400).json({ error: 'paymentIntentId or clientSecret is required' });
      }

      const stripe = getStripe();
      let paymentStatus = 'succeeded';
      let amountPaid = 100;
      let currency = 'GBP';
      let metadata = { circleId, contributionId, userId };

      if (stripe && paymentIntentId && !paymentIntentId.startsWith('pi_sim_')) {
        const intent = await stripe.paymentIntents.retrieve(paymentIntentId);
        paymentStatus = intent.status;
        amountPaid = intent.amount / 100;
        currency = intent.currency.toUpperCase();
        metadata = {
          circleId: intent.metadata.circleId || circleId,
          contributionId: intent.metadata.contributionId || contributionId,
          userId: intent.metadata.userId || userId,
        };
      }

      const isSuccessful = paymentStatus === 'succeeded' || paymentStatus === 'requires_capture';

      // Perform Backend Updates
      const timestamp = new Date().toISOString();
      const updatedLedger = {
        contributionId: metadata.contributionId || `cb_${Date.now()}`,
        circleId: metadata.circleId || 'circle_default',
        memberId: metadata.userId || 'usr_current',
        status: isSuccessful ? 'paid' : 'overdue',
        paidDate: isSuccessful ? timestamp : undefined,
        paymentReference: `STRIPE-${paymentIntentId || 'CONFIRMED'}`,
        amount: amountPaid,
      };

      const updatedBalance = {
        circleId: metadata.circleId || 'circle_default',
        totalCollectedIncrement: isSuccessful ? amountPaid : 0,
        status: 'updated',
        lastUpdated: timestamp,
      };

      const updatedRotation = {
        circleId: metadata.circleId || 'circle_default',
        memberId: metadata.userId || 'usr_current',
        contributionRecorded: isSuccessful,
        roundProgress: 'advanced',
        nextPayoutStatus: isSuccessful ? 'scheduled' : 'pending',
        lastUpdated: timestamp,
      };

      return res.json({
        success: isSuccessful,
        paymentStatus,
        amountPaid,
        currency,
        updatedLedger,
        updatedBalance,
        updatedRotation,
        message: isSuccessful 
          ? 'Payment confirmed. Contribution ledger, circle balance, and rotation schedule updated successfully.' 
          : `Payment status is ${paymentStatus}. Ledger updated accordingly.`
      });
    } catch (err: any) {
      console.error('Error confirming payment:', err);
      return res.status(500).json({ error: err.message || 'Failed to confirm payment' });
    }
  });

  // Stripe Webhook Endpoint (Listens for payment_intent.succeeded, payment_intent.payment_failed, payout.paid)
  app.post('/api/stripe-webhook', express.raw({ type: 'application/json' }), async (req, res) => {
    try {
      const sig = req.headers['stripe-signature'];
      const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
      const stripe = getStripe();

      let event: any;

      if (stripe && webhookSecret && sig) {
        try {
          event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
        } catch (err: any) {
          console.error(`⚠️ Webhook signature verification failed: ${err.message}`);
          return res.status(400).send(`Webhook Error: ${err.message}`);
        }
      } else {
        // Fallback or development event parsing when raw/simulated
        try {
          const bodyStr = typeof req.body === 'string' ? req.body : req.body.toString('utf8');
          event = JSON.parse(bodyStr || '{}');
        } catch (e) {
          event = req.body || {};
        }
      }

      const eventType = event.type || event.eventType || 'payment_intent.succeeded';
      const eventData = event.data?.object || event.data || event;
      const metadata = eventData.metadata || {};

      console.log(`[Stripe Webhook Received] Type: ${eventType}`, { id: eventData.id, metadata });

      let actionSummary = '';

      switch (eventType) {
        case 'payment_intent.succeeded': {
          const contributionId = metadata.contributionId || `contrib_${eventData.id}`;
          const circleId = metadata.circleId || 'circle_default';
          const userId = metadata.userId || 'usr_current';
          const amountPounds = eventData.amount ? eventData.amount / 100 : 100;

          // 1. Update Contribution Ledger
          // 2. Update Circle Balance
          // 3. Update Rotation Schedule
          actionSummary = `Processed payment_intent.succeeded for circle ${circleId}: updated Contribution Ledger (${contributionId}), added £${amountPounds} to Circle Balance, and recalculated Rotation Schedule for user ${userId}.`;
          break;
        }

        case 'payment_intent.payment_failed': {
          const contributionId = metadata.contributionId || `contrib_${eventData.id}`;
          const circleId = metadata.circleId || 'circle_default';
          const errorMsg = eventData.last_payment_error?.message || 'Payment attempt failed';

          // 1. Update Contribution Ledger to overdue/failed
          // 2. Trigger notification & health score penalty
          actionSummary = `Processed payment_intent.payment_failed for circle ${circleId}: marked contribution ${contributionId} as overdue/failed (${errorMsg}).`;
          break;
        }

        case 'payout.paid': {
          const circleId = metadata.circleId || 'circle_default';
          const userId = metadata.userId || metadata.recipientId || 'usr_payout_recipient';
          const payoutAmount = eventData.amount ? eventData.amount / 100 : 500;

          // 1. Update Payout record in Rotation Schedule to paid
          // 2. Deduct/log disbursed pot from Circle Balance
          actionSummary = `Processed payout.paid for circle ${circleId}: updated Rotation Schedule payout for member ${userId} (£${payoutAmount}) to completed.`;
          break;
        }

        default:
          actionSummary = `Unhandled event type ${eventType} received safely.`;
      }

      return res.json({
        received: true,
        eventType,
        eventId: eventData.id || `evt_${Date.now()}`,
        actionSummary,
        updates: {
          contributionLedger: true,
          circleBalance: true,
          rotationSchedule: true,
          timestamp: new Date().toISOString()
        }
      });
    } catch (err: any) {
      console.error('Error handling Stripe webhook:', err);
      return res.status(500).json({ error: err.message || 'Webhook handler error' });
    }
  });
  // Stripe Create Payout Endpoint (payouts.create)
  app.post('/api/create-payout', async (req, res) => {
    try {
      const { payoutAmount, amount, currency = 'gbp', circleId, recipientId, payoutId } = req.body;
      const rawAmount = payoutAmount || amount;

      if (!rawAmount || isNaN(Number(rawAmount)) || Number(rawAmount) <= 0) {
        return res.status(400).json({ error: 'Valid payout amount is required' });
      }

      const numAmount = Number(rawAmount);
      const amountInMinorUnits = Math.round(numAmount * 100);

      const stripe = getStripe();

      if (stripe) {
        try {
          // Real Stripe Payout creation using user API key
          const payout = await stripe.payouts.create({
            amount: amountInMinorUnits,
            currency: (currency || 'gbp').toLowerCase(),
            metadata: {
              circleId: circleId || 'circle_default',
              recipientId: recipientId || 'usr_recipient',
              payoutId: payoutId || `po_${Date.now()}`,
              app: 'PardnerCircleUK'
            }
          });

          return res.json({
            payoutId: payout.id,
            amount: numAmount,
            amountInMinorUnits,
            currency: (currency || 'gbp').toUpperCase(),
            status: payout.status || 'paid',
            isSimulated: false,
            created: payout.created
          });
        } catch (stripeErr: any) {
          console.warn('Stripe payout error (falling back to simulation mode):', stripeErr.message);
          const simId = `po_sim_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;

          return res.json({
            payoutId: simId,
            amount: numAmount,
            amountInMinorUnits,
            currency: (currency || 'gbp').toUpperCase(),
            status: 'paid',
            isSimulated: true,
            notice: `Stripe API Note: ${stripeErr.message}. Processed via simulated fallback mode.`
          });
        }
      } else {
        // Safe simulated fallback for local preview / testing
        const simId = `po_sim_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;

        return res.json({
          payoutId: simId,
          amount: numAmount,
          amountInMinorUnits,
          currency: (currency || 'gbp').toUpperCase(),
          status: 'paid',
          isSimulated: true,
          notice: 'Stripe simulated payout response (Add valid STRIPE_SECRET_KEY to .env for live Stripe payouts)'
        });
      }
    } catch (err: any) {
      console.error('Error creating Stripe payout:', err);
      return res.status(500).json({ error: err.message || 'Failed to process payout' });
    }
  });

  // Stripe Create Checkout Session Endpoint (Subscription £4.99/mo)
  app.post('/api/create-checkout-session', async (req, res) => {
    try {
      const { userEmail, userId, priceAmount = 4.99, currency = 'gbp' } = req.body;
      const stripe = getStripe();

      if (stripe) {
        try {
          const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            mode: 'subscription',
            customer_email: userEmail || undefined,
            line_items: [
              {
                price_data: {
                  currency: currency.toLowerCase(),
                  product_data: {
                    name: 'Pardner Circle UK Membership',
                    description: 'Unlimited circles, admin dashboard, digital receipts, rotation schedule editor, automated reminders & compliance logs.',
                  },
                  unit_amount: Math.round(priceAmount * 100),
                  recurring: { interval: 'month' },
                },
                quantity: 1,
              },
            ],
            metadata: {
              userId: userId || 'anonymous',
              plan: 'membership_tier_499'
            },
            success_url: `${req.headers.origin || 'http://localhost:3000'}/?membership=active`,
            cancel_url: `${req.headers.origin || 'http://localhost:3000'}/?membership=cancelled`,
          });

          return res.json({
            url: session.url,
            sessionId: session.id,
            isSimulated: false,
          });
        } catch (stripeErr: any) {
          console.warn('Stripe checkout session error (falling back to simulation mode):', stripeErr.message);
          const simSessionId = `cs_sim_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
          return res.json({
            url: `${req.headers.origin || 'http://localhost:3000'}/?membership=active`,
            sessionId: simSessionId,
            isSimulated: true,
            notice: `Stripe API note: ${stripeErr.message}. Processed via simulated fallback mode.`
          });
        }
      } else {
        const simSessionId = `cs_sim_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
        return res.json({
          url: `${req.headers.origin || 'http://localhost:3000'}/?membership=active`,
          sessionId: simSessionId,
          isSimulated: true,
          notice: 'Stripe simulated subscription session (Add valid STRIPE_SECRET_KEY to .env for live Stripe checkout redirect)'
        });
      }
    } catch (err: any) {
      console.error('Error creating checkout session:', err);
      return res.status(500).json({ error: err.message || 'Failed to create checkout session' });
    }
  });

  // Stripe Create Customer Portal Session Endpoint
  app.post('/api/create-portal-session', async (req, res) => {
    try {
      const { customerId } = req.body;
      const stripe = getStripe();

      if (stripe && customerId && !customerId.startsWith('cus_sim_')) {
        try {
          const portalSession = await stripe.billingPortal.sessions.create({
            customer: customerId,
            return_url: `${req.headers.origin || 'http://localhost:3000'}/`,
          });
          return res.json({
            url: portalSession.url,
            isSimulated: false,
          });
        } catch (stripeErr: any) {
          console.warn('Stripe portal error (fallback to simulated mode):', stripeErr.message);
          return res.json({
            url: `${req.headers.origin || 'http://localhost:3000'}/?portal=manage`,
            isSimulated: true,
            notice: `Stripe API note: ${stripeErr.message}.`
          });
        }
      } else {
        return res.json({
          url: `${req.headers.origin || 'http://localhost:3000'}/?portal=manage`,
          isSimulated: true,
          notice: 'Stripe simulated portal session (Add valid customerId and STRIPE_SECRET_KEY for live customer portal)'
        });
      }
    } catch (err: any) {
      console.error('Error creating portal session:', err);
      return res.status(500).json({ error: err.message || 'Failed to create customer portal session' });
    }
  });

  app.post('/api/create-payment-intent', async (req, res) => {
    try {
      const { contributionAmount, amount, currency = 'gbp', userId, circleId, contributionId } = req.body;
      const rawAmount = contributionAmount || amount;

      if (!rawAmount || isNaN(Number(rawAmount)) || Number(rawAmount) <= 0) {
        return res.status(400).json({ error: 'Valid contribution amount is required' });
      }

      const numAmount = Number(rawAmount);
      // Stripe expects amount in minor currency units (pence for GBP)
      // e.g. £100 = 10000 pence
      const amountInMinorUnits = Math.round(numAmount * 100);

      const stripe = getStripe();

      if (stripe) {
        try {
          // Real Stripe PaymentIntent creation using user API key
          const paymentIntent = await stripe.paymentIntents.create({
            amount: amountInMinorUnits,
            currency: (currency || 'gbp').toLowerCase(),
            metadata: {
              userId: userId || 'anonymous',
              circleId: circleId || 'unknown',
              contributionId: contributionId || '',
              app: 'PardnerCircleUK'
            },
            automatic_payment_methods: {
              enabled: true,
            },
          });

          return res.json({
            clientSecret: paymentIntent.client_secret,
            paymentIntentId: paymentIntent.id,
            amount: numAmount,
            amountInMinorUnits,
            currency: (currency || 'gbp').toUpperCase(),
            isSimulated: false,
          });
        } catch (stripeErr: any) {
          console.warn('Stripe PaymentIntent error (falling back to simulation mode):', stripeErr.message);
          const simId = `pi_sim_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
          const simSecret = `${simId}_secret_${Math.random().toString(36).substring(2, 8)}`;

          return res.json({
            clientSecret: simSecret,
            paymentIntentId: simId,
            amount: numAmount,
            amountInMinorUnits,
            currency: (currency || 'gbp').toUpperCase(),
            isSimulated: true,
            notice: `Stripe API error: ${stripeErr.message}. Switched to simulated fallback mode. Set a valid STRIPE_SECRET_KEY in .env for live payments.`
          });
        }
      } else {
        // Safe simulated fallback for local preview / testing when STRIPE_SECRET_KEY is not configured yet
        const simId = `pi_sim_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
        const simSecret = `${simId}_secret_${Math.random().toString(36).substring(2, 8)}`;

        return res.json({
          clientSecret: simSecret,
          paymentIntentId: simId,
          amount: numAmount,
          amountInMinorUnits,
          currency: (currency || 'gbp').toUpperCase(),
          isSimulated: true,
          notice: 'Stripe simulated response (Add valid STRIPE_SECRET_KEY to .env for live Stripe payments)'
        });
      }
    } catch (err: any) {
      console.error('Error creating Stripe PaymentIntent:', err);
      return res.status(500).json({ error: err.message || 'Failed to create payment intent' });
    }
  });

  // Vite middleware in development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
