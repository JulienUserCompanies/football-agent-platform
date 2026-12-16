import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { stripe } from "@/lib/stripe";

export async function POST(request: Request) {
  let body: { id?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body.id) {
    return NextResponse.json({ error: "id is required" }, { status: 400 });
  }

  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  const user = userData?.user;
  if (!user) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  // Only let a player create a checkout session for their own listing, and
  // only while it's actually awaiting payment.
  const { data: profile, error: profileError } = await supabase
    .from("player_profiles")
    .select("id, profile_id, name, status")
    .eq("id", body.id)
    .eq("profile_id", user.id)
    .maybeSingle();

  if (profileError || !profile) {
    return NextResponse.json({ error: "Player profile not found" }, { status: 404 });
  }

  if (profile.status !== "pending_payment") {
    return NextResponse.json(
      { error: "This listing isn't awaiting payment." },
      { status: 400 }
    );
  }

  const priceId = process.env.STRIPE_PLAYER_LISTING_PRICE_ID;
  if (!priceId || !process.env.STRIPE_SECRET_KEY) {
    return NextResponse.json(
      { error: "Payments aren't configured yet. Try again shortly." },
      { status: 500 }
    );
  }

  const origin = request.headers.get("origin") ?? new URL(request.url).origin;

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    line_items: [{ price: priceId, quantity: 1 }],
    client_reference_id: profile.profile_id,
    customer_email: user.email ?? undefined,
    metadata: {
      player_profile_id: profile.id,
      profile_id: profile.profile_id,
    },
    subscription_data: {
      metadata: {
        player_profile_id: profile.id,
        profile_id: profile.profile_id,
      },
    },
    success_url: `${origin}/players/join?checkout=success`,
    cancel_url: `${origin}/players/join?checkout=cancelled`,
  });

  if (!session.url) {
    return NextResponse.json({ error: "Couldn't start checkout. Try again." }, { status: 500 });
  }

  return NextResponse.json({ url: session.url });
}
