import { protectedProcedure, publicProcedure, router } from "../_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import * as db from "../db";
import { createCheckoutSession } from "../stripe";

export const paymentRouter = router({
  createCheckoutSession: protectedProcedure
    .input(z.object({
      orderId: z.number().int().positive(),
      successUrl: z.string().url(),
      cancelUrl: z.string().url(),
    }))
    .mutation(async ({ ctx, input }) => {
      // Get order
      const order = await db.getOrderById(input.orderId);
      if (!order) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Order not found" });
      }

      if (order.userId !== ctx.user.id) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Unauthorized" });
      }

      // Get order items
      const orderItems = await db.getOrderItems(input.orderId);
      if (orderItems.length === 0) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Order has no items" });
      }

      // Create Stripe checkout session
      try {
        const session = await createCheckoutSession(
          ctx.user.id,
          order.email,
          ctx.user.name,
          orderItems.map((item) => ({
            productId: item.productId,
            productName: item.productName,
            quantity: item.quantity,
            price: item.price,
          })),
          parseFloat(order.totalAmount.toString()),
          input.successUrl,
          input.cancelUrl
        );

        // Update order with payment intent ID
        if (session.payment_intent) {
          await db.updateOrderPaymentIntent(
            input.orderId,
            session.payment_intent.toString()
          );
        }

        return {
          sessionId: session.id,
          url: session.url,
        };
      } catch (error) {
        console.error("[Stripe] Error creating checkout session:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to create checkout session",
        });
      }
    }),

  getOrderByPaymentIntent: publicProcedure
    .input(z.object({ paymentIntentId: z.string() }))
    .query(async ({ input }) => {
      // This is used to find orders by payment intent ID for webhook handling
      const orders = await db.getOrdersByPaymentIntent(input.paymentIntentId);
      return orders;
    }),
});
