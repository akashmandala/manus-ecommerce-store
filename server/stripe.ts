import Stripe from "stripe";
import { ENV } from "./_core/env";

export const stripe = new Stripe(ENV.stripeSecretKey, {
  apiVersion: "2025-12-15.clover" as any,
});

export async function createCheckoutSession(
  userId: number,
  userEmail: string,
  userName: string | null,
  items: Array<{ productId: number; productName: string; quantity: number; price: string }>,
  totalAmount: number,
  successUrl: string,
  cancelUrl: string
) {
  const lineItems = items.map((item) => ({
    price_data: {
      currency: "usd",
      product_data: {
        name: item.productName,
      },
      unit_amount: Math.round(parseFloat(item.price) * 100),
    },
    quantity: item.quantity,
  }));

  const session = await stripe.checkout.sessions.create({
    customer_email: userEmail,
    client_reference_id: userId.toString(),
    metadata: {
      user_id: userId.toString(),
      customer_email: userEmail,
      customer_name: userName || "Guest",
    },
    line_items: lineItems,
    mode: "payment",
    success_url: successUrl,
    cancel_url: cancelUrl,
    allow_promotion_codes: true,
  } as any);

  return session;
}

export async function handleCheckoutSessionCompleted(
  sessionId: string
) {
  const session = await stripe.checkout.sessions.retrieve(sessionId);
  return {
    clientReferenceId: session.client_reference_id,
    customerId: session.customer,
    paymentIntentId: session.payment_intent,
    metadata: session.metadata,
    amountTotal: session.amount_total,
    currency: session.currency,
    status: session.status,
  };
}
