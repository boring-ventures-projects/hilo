import { createServerFn } from "@tanstack/react-start";
import prisma from "@/lib/prisma";
import type { CreateListingInput, ItemFilters } from "@/types";
import { ItemStatus } from "@prisma/client";

// Simple serialization using JSON to convert Decimal to number
function serialize<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

// Get items for home feed
export const getItems = createServerFn({ method: "GET" })
  .inputValidator((data: { filters?: ItemFilters; cursor?: string; limit?: number }) => data)
  .handler(async ({ data }) => {
    const { filters = {}, cursor, limit = 20 } = data;

    const where: Record<string, unknown> = {
      status: ItemStatus.AVAILABLE,
    };

    if (filters.category) {
      where.category = filters.category;
    }

    if (filters.condition) {
      where.condition = filters.condition;
    }

    if (filters.city) {
      where.city = filters.city;
    }

    if (filters.minPrice || filters.maxPrice) {
      where.price = {};
      if (filters.minPrice) {
        (where.price as Record<string, number>).gte = filters.minPrice;
      }
      if (filters.maxPrice) {
        (where.price as Record<string, number>).lte = filters.maxPrice;
      }
    }

    if (filters.search) {
      where.OR = [
        { title: { contains: filters.search, mode: "insensitive" } },
        { description: { contains: filters.search, mode: "insensitive" } },
        { brand: { contains: filters.search, mode: "insensitive" } },
      ];
    }

    const orderBy: Record<string, string> = (() => {
      switch (filters.sortBy) {
        case "oldest":
          return { createdAt: "asc" };
        case "price_low":
          return { price: "asc" };
        case "price_high":
          return { price: "desc" };
        case "popular":
          return { likeCount: "desc" };
        default:
          return { createdAt: "desc" };
      }
    })();

    const items = await prisma.item.findMany({
      where,
      orderBy,
      take: limit + 1,
      cursor: cursor ? { id: cursor } : undefined,
      include: {
        seller: {
          select: {
            id: true,
            username: true,
            displayName: true,
            avatarUrl: true,
            city: true,
            rating: true,
            isVerified: true,
          },
        },
      },
    });

    const hasMore = items.length > limit;
    const nextCursor = hasMore ? items[limit - 1].id : undefined;

    return {
      items: serialize(items.slice(0, limit)),
      nextCursor,
      hasMore,
    };
  });

// Get single item by ID
export const getItem = createServerFn({ method: "GET" })
  .inputValidator((data: { id: string; userId?: string }) => data)
  .handler(async ({ data }) => {
    const { id, userId } = data;

    const item = await prisma.item.findUnique({
      where: { id },
      include: {
        seller: {
          select: {
            id: true,
            username: true,
            displayName: true,
            avatarUrl: true,
            city: true,
            rating: true,
            ratingCount: true,
            isVerified: true,
            bio: true,
          },
        },
        likes: userId
          ? {
              where: { userId },
              select: { id: true },
            }
          : false,
      },
    });

    if (!item) {
      throw new Error("Item not found");
    }

    // Increment view count
    await prisma.item.update({
      where: { id },
      data: { viewCount: { increment: 1 } },
    });

    return serialize({
      ...item,
      isLiked: userId ? item.likes && item.likes.length > 0 : false,
    });
  });

// Create new listing
export const createListing = createServerFn({ method: "POST" })
  .inputValidator((data: CreateListingInput & { sellerId: string }) => data)
  .handler(async ({ data }) => {
    const { sellerId, ...listingData } = data;

    const item = await prisma.item.create({
      data: {
        sellerId,
        title: listingData.title,
        description: listingData.description,
        price: listingData.price,
        images: listingData.images,
        category: listingData.category as never,
        condition: listingData.condition as never,
        brand: listingData.brand,
        size: listingData.size,
        color: listingData.color,
        material: listingData.material,
        city: listingData.city as never,
      },
    });

    return item;
  });

// Toggle like on item
export const toggleLike = createServerFn({ method: "POST" })
  .inputValidator((data: { itemId: string; userId: string }) => data)
  .handler(async ({ data }) => {
    const { itemId, userId } = data;

    const existingLike = await prisma.like.findUnique({
      where: {
        userId_itemId: { userId, itemId },
      },
    });

    if (existingLike) {
      // Unlike
      await prisma.$transaction([
        prisma.like.delete({
          where: { id: existingLike.id },
        }),
        prisma.item.update({
          where: { id: itemId },
          data: { likeCount: { decrement: 1 } },
        }),
      ]);

      return { liked: false };
    } else {
      // Like
      await prisma.$transaction([
        prisma.like.create({
          data: { userId, itemId },
        }),
        prisma.item.update({
          where: { id: itemId },
          data: { likeCount: { increment: 1 } },
        }),
      ]);

      return { liked: true };
    }
  });

// Get user's listings
export const getUserListings = createServerFn({ method: "GET" })
  .inputValidator((data: { userId: string; status?: string }) => data)
  .handler(async ({ data }) => {
    const { userId, status } = data;

    const where: Record<string, unknown> = { sellerId: userId };
    if (status) {
      where.status = status;
    }

    const items = await prisma.item.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    return items;
  });

// Get user's liked items
export const getLikedItems = createServerFn({ method: "GET" })
  .inputValidator((data: { userId: string }) => data)
  .handler(async ({ data }) => {
    const { userId } = data;

    const likes = await prisma.like.findMany({
      where: { userId },
      include: {
        item: {
          include: {
            seller: {
              select: {
                id: true,
                username: true,
                displayName: true,
                avatarUrl: true,
                city: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return likes.map((like) => ({
      ...like.item,
      isLiked: true,
    }));
  });

// Update listing
export const updateListing = createServerFn({ method: "POST" })
  .inputValidator(
    (data: {
      id: string;
      sellerId: string;
      title?: string;
      description?: string;
      price?: number;
      images?: string[];
      category?: string;
      condition?: string;
      brand?: string;
      size?: string;
      color?: string;
      material?: string;
      city?: string;
      status?: string;
    }) => data
  )
  .handler(async ({ data }) => {
    const { id, sellerId, ...updateData } = data;

    // Verify ownership
    const existingItem = await prisma.item.findUnique({
      where: { id },
      select: { sellerId: true },
    });

    if (!existingItem) {
      throw new Error("Item not found");
    }

    if (existingItem.sellerId !== sellerId) {
      throw new Error("You don't have permission to edit this item");
    }

    // Filter out undefined values
    const cleanData: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(updateData)) {
      if (value !== undefined) {
        cleanData[key] = value;
      }
    }

    const item = await prisma.item.update({
      where: { id },
      data: cleanData,
    });

    return item;
  });

// Delete listing
export const deleteListing = createServerFn({ method: "POST" })
  .inputValidator((data: { id: string; sellerId: string }) => data)
  .handler(async ({ data }) => {
    const { id, sellerId } = data;

    // Verify ownership
    const existingItem = await prisma.item.findUnique({
      where: { id },
      select: { sellerId: true, status: true },
    });

    if (!existingItem) {
      throw new Error("Item not found");
    }

    if (existingItem.sellerId !== sellerId) {
      throw new Error("You don't have permission to delete this item");
    }

    // Can't delete items that are pending or sold
    if (existingItem.status === ItemStatus.PENDING || existingItem.status === ItemStatus.SOLD) {
      throw new Error("Cannot delete items that are pending or sold");
    }

    // Archive instead of hard delete (soft delete)
    const item = await prisma.item.update({
      where: { id },
      data: { status: ItemStatus.ARCHIVED },
    });

    return item;
  });

// Publish draft
export const publishListing = createServerFn({ method: "POST" })
  .inputValidator((data: { id: string; sellerId: string }) => data)
  .handler(async ({ data }) => {
    const { id, sellerId } = data;

    // Verify ownership
    const existingItem = await prisma.item.findUnique({
      where: { id },
      select: { sellerId: true, status: true },
    });

    if (!existingItem) {
      throw new Error("Item not found");
    }

    if (existingItem.sellerId !== sellerId) {
      throw new Error("You don't have permission to publish this item");
    }

    if (existingItem.status !== ItemStatus.DRAFT) {
      throw new Error("Only draft items can be published");
    }

    const item = await prisma.item.update({
      where: { id },
      data: {
        status: ItemStatus.AVAILABLE,
        publishedAt: new Date(),
      },
    });

    return item;
  });

// Get seller statistics
export const getSellerStats = createServerFn({ method: "GET" })
  .inputValidator((data: { sellerId: string }) => data)
  .handler(async ({ data }) => {
    const { sellerId } = data;

    const [
      totalListings,
      activeListings,
      soldItems,
      totalViews,
      totalLikes,
    ] = await Promise.all([
      prisma.item.count({
        where: { sellerId, status: { not: ItemStatus.ARCHIVED } },
      }),
      prisma.item.count({
        where: { sellerId, status: ItemStatus.AVAILABLE },
      }),
      prisma.item.count({
        where: { sellerId, status: ItemStatus.SOLD },
      }),
      prisma.item.aggregate({
        where: { sellerId },
        _sum: { viewCount: true },
      }),
      prisma.item.aggregate({
        where: { sellerId },
        _sum: { likeCount: true },
      }),
    ]);

    return {
      totalListings,
      activeListings,
      soldItems,
      totalViews: totalViews._sum.viewCount || 0,
      totalLikes: totalLikes._sum.likeCount || 0,
    };
  });
