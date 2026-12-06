import type Stripe from 'stripe'

// Dashboard eligibility, activity approval and a successful TEST payment must
// be verified before this flag is enabled. Never trust a browser-supplied list.
export function approvedPaymentOptions(env = process.env): Pick<Stripe.Checkout.SessionCreateParams, 'allowed_payment_method_types' | 'payment_method_options' | 'wallet_options'> {
  return {
    allowed_payment_method_types: env.STRIPE_PAYPAL_VERIFIED === 'true' ? ['card', 'paypal'] : ['card'],
    payment_method_options: { card: { restrictions: { brands_blocked: ['discover_global_network'] } } },
    wallet_options: { link: { display: 'never' } },
  }
}
