import { eq } from "drizzle-orm";
import { orders } from "../drizzle/schema";
import { getDb } from "./db";

export async function updateOrderPaymentIntent(orderId: number, paymentIntentId: string) {
  const db = await getDb();
  if (!db) return undefined;
  return db.update(orders).set({ stripePaymentIntentId: paymentIntentId }).where(eq(orders.id, orderId));
}

export async function getOrdersByPaymentIntent(paymentIntentId: string) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(orders).where(eq(orders.stripePaymentIntentId, paymentIntentId));
}

export async function updateOrderStatus(orderId: number, status: string) {
  const db = await getDb();
  if (!db) return undefined;
  return db.update(orders).set({ status: status as any }).where(eq(orders.id, orderId));
}
