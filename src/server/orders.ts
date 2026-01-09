import { createServerFn } from "@tanstack/react-start";
import prisma from "@/lib/prisma";
import type { CreateOrderInput } from "@/types";
import { ItemStatus, OrderStatus } from "@prisma/client";
import { generateOrderNumber } from "@/lib/utils";

// Simple serialization using JSON to convert Decimal to number
function serialize<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

// Platform fee percentage
const PLATFORM_FEE_RATE = 0.1; // 10%

// Create order (buy item)
export const createOrder = createServerFn({ method: "POST" })
  .inputValidator((data: CreateOrderInput & { buyerId: string }) => data)
  .handler(async ({ data }) => {
    const { buyerId, itemId, shippingAddressId, paymentMethod } = data;

    // Get the item and verify it's available
    const item = await prisma.item.findUnique({
      where: { id: itemId },
      select: {
        id: true,
        sellerId: true,
        price: true,
        status: true,
      },
    });

    if (!item) {
      throw new Error("Item not found");
    }

    if (item.status !== ItemStatus.AVAILABLE) {
      throw new Error("Item is no longer available");
    }

    if (item.sellerId === buyerId) {
      throw new Error("You cannot buy your own item");
    }

    // Calculate fees
    const itemPrice = Number(item.price);
    const platformFee = itemPrice * PLATFORM_FEE_RATE;
    const shippingCost = 15; // Fixed shipping cost for MVP (Bs. 15)
    const totalAmount = itemPrice + platformFee + shippingCost;

    // Create order and update item status in a transaction
    const order = await prisma.$transaction(async (tx) => {
      // Lock the item
      await tx.item.update({
        where: { id: itemId },
        data: { status: ItemStatus.PENDING },
      });

      // Create the order
      const newOrder = await tx.order.create({
        data: {
          orderNumber: generateOrderNumber(),
          buyerId,
          sellerId: item.sellerId,
          itemId,
          itemPrice,
          platformFee,
          shippingCost,
          totalAmount,
          shippingAddressId,
          paymentMethod,
          status: OrderStatus.PENDING_VERIFICATION,
        },
        include: {
          item: {
            select: {
              id: true,
              title: true,
              images: true,
            },
          },
          shippingAddress: true,
        },
      });

      return newOrder;
    });

    return serialize(order);
  });

// Upload payment proof
export const uploadPaymentProof = createServerFn({ method: "POST" })
  .inputValidator((data: { orderId: string; proofUrl: string; reference?: string }) => data)
  .handler(async ({ data }) => {
    const { orderId, proofUrl, reference } = data;

    const order = await prisma.order.update({
      where: { id: orderId },
      data: {
        paymentProofUrl: proofUrl,
        paymentReference: reference,
      },
    });

    return serialize(order);
  });

// Mark order as shipped (seller action)
export const markAsShipped = createServerFn({ method: "POST" })
  .inputValidator((data: { orderId: string; trackingCode: string; carrier?: string; trackingUrl?: string }) => data)
  .handler(async ({ data }) => {
    const { orderId, trackingCode, carrier, trackingUrl } = data;

    const order = await prisma.order.update({
      where: { id: orderId },
      data: {
        status: OrderStatus.SHIPPED,
        trackingCode,
        carrier,
        trackingUrl,
        shippedAt: new Date(),
      },
    });

    return serialize(order);
  });

// Confirm receipt (buyer action) - releases funds to seller
export const confirmReceipt = createServerFn({ method: "POST" })
  .inputValidator((data: { orderId: string; buyerId: string }) => data)
  .handler(async ({ data }) => {
    const { orderId, buyerId } = data;

    // Get order details
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      select: {
        id: true,
        buyerId: true,
        sellerId: true,
        itemId: true,
        itemPrice: true,
        platformFee: true,
        status: true,
      },
    });

    if (!order) {
      throw new Error("Order not found");
    }

    if (order.buyerId !== buyerId) {
      throw new Error("Only the buyer can confirm receipt");
    }

    if (order.status !== OrderStatus.SHIPPED && order.status !== OrderStatus.DELIVERED) {
      throw new Error("Order must be shipped before confirming receipt");
    }

    // Calculate seller payout (item price minus platform fee)
    const sellerPayout = Number(order.itemPrice) - Number(order.platformFee);

    // Complete the order and credit seller in a transaction
    await prisma.$transaction(async (tx) => {
      // Update order status
      await tx.order.update({
        where: { id: orderId },
        data: {
          status: OrderStatus.COMPLETED,
          completedAt: new Date(),
        },
      });

      // Mark item as sold
      await tx.item.update({
        where: { id: order.itemId },
        data: { status: ItemStatus.SOLD },
      });

      // Get seller's current balance
      const seller = await tx.user.findUnique({
        where: { id: order.sellerId },
        select: { walletBalance: true },
      });

      const newBalance = Number(seller?.walletBalance || 0) + sellerPayout;

      // Credit seller's wallet
      await tx.user.update({
        where: { id: order.sellerId },
        data: {
          walletBalance: newBalance,
        },
      });

      // Create wallet transaction record
      await tx.walletTransaction.create({
        data: {
          userId: order.sellerId,
          orderId: order.id,
          type: "SALE_CREDIT",
          amount: sellerPayout,
          balanceAfter: newBalance,
          description: `Sale completed for order ${order.id}`,
        },
      });
    });

    return { success: true };
  });

// Get orders for buyer
export const getBuyerOrders = createServerFn({ method: "GET" })
  .inputValidator((data: { buyerId: string; status?: string }) => data)
  .handler(async ({ data }) => {
    const { buyerId, status } = data;

    const where: Record<string, unknown> = { buyerId };
    if (status) {
      where.status = status;
    }

    const orders = await prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        item: {
          select: {
            id: true,
            title: true,
            images: true,
            size: true,
            condition: true,
          },
        },
        seller: {
          select: {
            id: true,
            username: true,
            displayName: true,
            avatarUrl: true,
          },
        },
        shippingAddress: {
          select: {
            firstName: true,
            lastName: true,
            streetAddress: true,
            city: true,
          },
        },
      },
    });

    return serialize(orders);
  });

// Get orders for seller
export const getSellerOrders = createServerFn({ method: "GET" })
  .inputValidator((data: { sellerId: string; status?: string }) => data)
  .handler(async ({ data }) => {
    const { sellerId, status } = data;

    const where: Record<string, unknown> = { sellerId };
    if (status) {
      where.status = status;
    }

    const orders = await prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        item: {
          select: {
            id: true,
            title: true,
            images: true,
            size: true,
            condition: true,
          },
        },
        buyer: {
          select: {
            id: true,
            username: true,
            displayName: true,
            avatarUrl: true,
          },
        },
        shippingAddress: {
          select: {
            firstName: true,
            lastName: true,
            streetAddress: true,
            apartment: true,
            city: true,
            neighborhood: true,
            deliveryRef: true,
            phone: true,
          },
        },
      },
    });

    return serialize(orders);
  });

// Get single order details
export const getOrder = createServerFn({ method: "GET" })
  .inputValidator((data: { orderId: string; userId: string }) => data)
  .handler(async ({ data }) => {
    const { orderId, userId } = data;

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        item: {
          select: {
            id: true,
            title: true,
            images: true,
            size: true,
            condition: true,
            description: true,
          },
        },
        buyer: {
          select: {
            id: true,
            username: true,
            displayName: true,
            avatarUrl: true,
          },
        },
        seller: {
          select: {
            id: true,
            username: true,
            displayName: true,
            avatarUrl: true,
          },
        },
        shippingAddress: true,
      },
    });

    if (!order) {
      throw new Error("Order not found");
    }

    // Verify user is either buyer or seller
    if (order.buyerId !== userId && order.sellerId !== userId) {
      throw new Error("You don't have access to this order");
    }

    return serialize(order);
  });

// Cancel order
export const cancelOrder = createServerFn({ method: "POST" })
  .inputValidator((data: { orderId: string; userId: string; reason?: string }) => data)
  .handler(async ({ data }) => {
    const { orderId, userId, reason } = data;

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      select: {
        id: true,
        buyerId: true,
        itemId: true,
        status: true,
      },
    });

    if (!order) {
      throw new Error("Order not found");
    }

    // Only buyer can cancel, and only if payment not verified
    if (order.buyerId !== userId) {
      throw new Error("Only the buyer can cancel the order");
    }

    if (order.status !== OrderStatus.PENDING_VERIFICATION) {
      throw new Error("Order cannot be cancelled at this stage");
    }

    // Cancel order and release item
    await prisma.$transaction([
      prisma.order.update({
        where: { id: orderId },
        data: {
          status: OrderStatus.CANCELLED,
          cancelledAt: new Date(),
          cancelReason: reason,
        },
      }),
      prisma.item.update({
        where: { id: order.itemId },
        data: { status: ItemStatus.AVAILABLE },
      }),
    ]);

    return { success: true };
  });
