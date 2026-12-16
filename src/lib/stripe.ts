import Stripe from "stripe";

// Server-only Stripe client. STRIPE_SECRET_KEY is never exposed to the client.
// No apiVersion pinned here — uses the account's current default so the SDK's
// bundled types stay in sync with whatever version Stripe sends.
//
// Falls back to a placeholder key so this module can be imported during
// `next build`'s page-data collection (which runs locally, without Vercel's
// env vars) without throwing. Real requests still fail cleanly: routes that
// use `stripe` check STRIPE_SECRET_KEY/STRIPE_PLAYER_LISTING_PRICE_ID first
// and return a 500 before any Stripe API call would need a real key.
export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "sk_test_placeholder_build_time_only");
