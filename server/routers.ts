import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { TRPCError } from "@trpc/server";
import { paymentRouter } from "./routers/payment";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Product catalog routes
  products: router({
    list: publicProcedure
      .input(z.object({
        limit: z.number().int().positive().default(20),
        offset: z.number().int().nonnegative().default(0),
      }))
      .query(async ({ input }) => {
        const products = await db.getProducts(input.limit, input.offset);
        return products;
      }),

    getById: publicProcedure
      .input(z.object({ id: z.number().int().positive() }))
      .query(async ({ input }) => {
        const product = await db.getProductById(input.id);
        if (!product) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Product not found" });
        }
        const images = await db.getProductImages(input.id);
        return { ...product, images };
      }),

    search: publicProcedure
      .input(z.object({
        query: z.string().min(1),
        limit: z.number().int().positive().default(20),
        offset: z.number().int().nonnegative().default(0),
      }))
      .query(async ({ input }) => {
        return db.searchProducts(input.query, input.limit, input.offset);
      }),

    byCategory: publicProcedure
      .input(z.object({
        categoryId: z.number().int().positive(),
        limit: z.number().int().positive().default(20),
        offset: z.number().int().nonnegative().default(0),
      }))
      .query(async ({ input }) => {
        return db.getProductsByCategory(input.categoryId, input.limit, input.offset);
      }),
  }),

  // Category routes
  categories: router({
    list: publicProcedure.query(async () => {
      return db.getCategories();
    }),

    getBySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        const category = await db.getCategoryBySlug(input.slug);
        if (!category) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Category not found" });
        }
        return category;
      }),
  }),

  // Shopping cart routes
  cart: router({
    getItems: protectedProcedure.query(async ({ ctx }) => {
      const items = await db.getCartItems(ctx.user.id);
      // Enrich with product details
      const enrichedItems = await Promise.all(
        items.map(async (item) => {
          const product = await db.getProductById(item.productId);
          return { ...item, product };
        })
      );
      return enrichedItems;
    }),

    addItem: protectedProcedure
      .input(z.object({
        productId: z.number().int().positive(),
        quantity: z.number().int().positive().default(1),
      }))
      .mutation(async ({ ctx, input }) => {
        const product = await db.getProductById(input.productId);
        if (!product) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Product not found" });
        }
        const inventory = await db.getInventory(input.productId);
        if (!inventory || inventory.quantity - inventory.reservedQuantity < input.quantity) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Insufficient inventory" });
        }
        return db.addToCart(ctx.user.id, input.productId, input.quantity);
      }),

    updateItem: protectedProcedure
      .input(z.object({
        cartItemId: z.number().int().positive(),
        quantity: z.number().int().nonnegative(),
      }))
      .mutation(async ({ input }) => {
        return db.updateCartItem(input.cartItemId, input.quantity);
      }),

    removeItem: protectedProcedure
      .input(z.object({ cartItemId: z.number().int().positive() }))
      .mutation(async ({ input }) => {
        return db.removeFromCart(input.cartItemId);
      }),

    clear: protectedProcedure.mutation(async ({ ctx }) => {
      return db.clearCart(ctx.user.id);
    }),
  }),

  // Order routes
  orders: router({
    getUserOrders: protectedProcedure
      .input(z.object({
        limit: z.number().int().positive().default(20),
        offset: z.number().int().nonnegative().default(0),
      }))
      .query(async ({ ctx, input }) => {
        return db.getUserOrders(ctx.user.id, input.limit, input.offset);
      }),

    getById: protectedProcedure
      .input(z.object({ orderId: z.number().int().positive() }))
      .query(async ({ ctx, input }) => {
        const order = await db.getOrderById(input.orderId);
        if (!order) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Order not found" });
        }
        if (order.userId !== ctx.user.id && ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Unauthorized" });
        }
        const items = await db.getOrderItems(input.orderId);
        return { ...order, items };
      }),

    create: protectedProcedure
      .input(z.object({
        email: z.string().email(),
        phone: z.string().optional(),
        shippingAddress: z.string(),
        billingAddress: z.string(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const cartItems = await db.getCartItems(ctx.user.id);
        if (cartItems.length === 0) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Cart is empty" });
        }

        let totalAmount = 0;
        const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

        // Calculate total and verify inventory
        for (const item of cartItems) {
          const product = await db.getProductById(item.productId);
          if (!product) {
            throw new TRPCError({ code: "NOT_FOUND", message: `Product ${item.productId} not found` });
          }
          const inventory = await db.getInventory(item.productId);
          if (!inventory || inventory.quantity - inventory.reservedQuantity < item.quantity) {
            throw new TRPCError({ code: "BAD_REQUEST", message: `Insufficient inventory for ${product.name}` });
          }
          totalAmount += parseFloat(product.price.toString()) * item.quantity;
        }

        // Create order
        const result = await db.createOrder({
          userId: ctx.user.id,
          orderNumber,
          status: "pending",
          totalAmount: totalAmount.toString(),
          email: input.email,
          phone: input.phone,
          shippingAddress: input.shippingAddress,
          billingAddress: input.billingAddress,
          notes: input.notes,
        });

        // Get the created order ID (assuming the insert returns an object with insertId)
        const orderId = (result as any).insertId;

        // Add order items
        for (const item of cartItems) {
          const product = await db.getProductById(item.productId);
          if (product) {
            await db.addOrderItem(
              orderId,
              item.productId,
              product.name,
              item.quantity,
              product.price.toString()
            );
            // Reserve inventory
            await db.reserveInventory(item.productId, item.quantity);
          }
        }

        // Clear cart
        await db.clearCart(ctx.user.id);

        return { orderId, orderNumber, totalAmount };
      }),
  }),

  // Payment routes
  payment: paymentRouter,
});

export type AppRouter = typeof appRouter;
