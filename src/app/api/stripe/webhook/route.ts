import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import { createClient } from "@/lib/supabase/server";

// Stripe needs the raw request body to verify the signature — do not parse
// it as JSON before this.
export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  const rpcSecret = process.env.SUPABASE_WEBHOOK_RPC_SECRET;

  if (!signature || !webhookSecret || !rpcSecret) {
    return NextResponse.json({ error: "Webhook not configured" }, { status: 500 });
  }

  const rawBody = await request.text();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid signature";
    return NextResponse.json({ error: `Webhook signature verification failed: ${message}` }, { status: 400 });
  }

  const supabase = await createClient();

  // Pulls the current billing period end off a subscription's first item,
  // where Stripe's newer API versions keep it (it's no longer a top-level
  // field on the subscription object). Best-effort — never blocks the write.
  // Our subscriptions.status check constraint only allows a subset of
  // Stripe's subscription statuses — map anything else onto the closest fit.
  function normalizeStatus(status: string): "active" | "past_due" | "canceled" | "trialing" {
    if (status === "active" || status === "past_due" || status === "canceled" || status === "trialing") {
      return status;
    }
    if (status === "incomplete_expired") return "canceled";
    return "past_due"; // incomplete, unpaid, paused, etc. — treat as needing attention
  }

  function periodEndFromSubscription(sub: Stripe.Subscription): string | null {
    const item = sub.items?.data?.[0] as (Stripe.SubscriptionItem & { current_period_end?: number }) | undefined;
    const ts = item?.current_period_end;
    return typeof ts === "number" ? new Date(ts * 1000).toISOString() : null;
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const playerProfileId = session.metadata?.player_profile_id;
        const profileId = session.metadata?.profile_id ?? session.client_reference_id;
        const subscriptionId =
          typeof session.subscription === "string" ? session.subscription : session.subscription?.id;
        const customerId = typeof session.customer === "string" ? session.customer : session.customer?.id;

        if (!profileId || !subscriptionId || !customerId) {
          console.error("stripe webhook: checkout.session.completed missing required fields", {
            playerProfileId,
            profileId,
            subscriptionId,
            customerId,
          });
          break;
        }

        let periodEnd: string | null = null;
        try {
          const subscription = await stripe.subscriptions.retrieve(subscriptionId);
          periodEnd = periodEndFromSubscription(subscription);
        } catch {
          // Non-fatal — the row is still written without a period end.
        }

        const { error } = await supabase.rpc("complete_player_listing_payment", {
          p_secret: rpcSecret,
          p_profile_id: profileId,
          p_customer_id: customerId,
          p_subscription_id: subscriptionId,
          p_period_end: periodEnd,
        });
        if (error) console.error("stripe webhook: complete_player_listing_payment failed", error.message);
        break;
      }

      case "customer.subscription.updated":
      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;
        // Only ever touches player-listing subscriptions, identified by the
        // metadata we set at checkout time.
        if (subscription.metadata?.player_profile_id) {
          const { error } = await supabase.rpc("update_player_listing_subscription_status", {
            p_secret: rpcSecret,
            p_subscription_id: subscription.id,
            p_status:
              event.type === "customer.subscription.deleted" ? "canceled" : normalizeStatus(subscription.status),
            p_period_end: periodEndFromSubscription(subscription),
          });
          if (error) console.error("stripe webhook: update_player_listing_subscription_status failed", error.message);
        }
        break;
      }

      default:
        break;
    }
  } catch (err) {
    console.error("stripe webhook: unhandled error", err);
    return NextResponse.json({ error: "Webhook handler error" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
