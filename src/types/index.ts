// Note: We define enums as constants here for client-side compatibility
// Prisma client can only be used on the server

// Item Status enum values
export const ItemStatus = {
  DRAFT: "DRAFT",
  AVAILABLE: "AVAILABLE",
  PENDING: "PENDING",
  SOLD: "SOLD",
  ARCHIVED: "ARCHIVED",
  REPORTED: "REPORTED",
} as const;
export type ItemStatus = (typeof ItemStatus)[keyof typeof ItemStatus];

// Order Status enum values
export const OrderStatus = {
  PENDING_VERIFICATION: "PENDING_VERIFICATION",
  PAYMENT_VERIFIED: "PAYMENT_VERIFIED",
  PROCESSING: "PROCESSING",
  SHIPPED: "SHIPPED",
  DELIVERED: "DELIVERED",
  COMPLETED: "COMPLETED",
  CANCELLED: "CANCELLED",
  REFUNDED: "REFUNDED",
} as const;
export type OrderStatus = (typeof OrderStatus)[keyof typeof OrderStatus];

// Category enum values
export const Category = {
  TOPS: "TOPS",
  BOTTOMS: "BOTTOMS",
  DRESSES: "DRESSES",
  OUTERWEAR: "OUTERWEAR",
  SHOES: "SHOES",
  ACCESSORIES: "ACCESSORIES",
  BAGS: "BAGS",
  VINTAGE: "VINTAGE",
  STREETWEAR: "STREETWEAR",
  OTHER: "OTHER",
} as const;
export type Category = (typeof Category)[keyof typeof Category];

// Condition enum values
export const Condition = {
  NEW_WITH_TAGS: "NEW_WITH_TAGS",
  NEW_WITHOUT_TAGS: "NEW_WITHOUT_TAGS",
  LIKE_NEW: "LIKE_NEW",
  GOOD: "GOOD",
  FAIR: "FAIR",
} as const;
export type Condition = (typeof Condition)[keyof typeof Condition];

// City enum values
export const City = {
  LA_PAZ: "LA_PAZ",
  SANTA_CRUZ: "SANTA_CRUZ",
  COCHABAMBA: "COCHABAMBA",
  SUCRE: "SUCRE",
  ORURO: "ORURO",
  POTOSI: "POTOSI",
  TARIJA: "TARIJA",
  BENI: "BENI",
  PANDO: "PANDO",
} as const;
export type City = (typeof City)[keyof typeof City];

// Extended types for frontend use
export interface ItemWithSeller {
  id: string;
  title: string;
  description: string | null;
  price: number;
  images: string[];
  category: string;
  condition: string;
  status: string;
  brand: string | null;
  size: string | null;
  city: string | null;
  viewCount: number;
  likeCount: number;
  createdAt: Date;
  seller: {
    id: string;
    username: string;
    displayName: string | null;
    avatarUrl: string | null;
    city: string | null;
    rating: number | null;
    isVerified: boolean;
  };
  isLiked?: boolean;
}

export interface OrderWithDetails {
  id: string;
  orderNumber: string;
  status: string;
  itemPrice: number;
  platformFee: number;
  shippingCost: number;
  totalAmount: number;
  trackingCode: string | null;
  trackingUrl: string | null;
  carrier: string | null;
  paymentMethod: string;
  paymentProofUrl: string | null;
  createdAt: Date;
  shippedAt: Date | null;
  completedAt: Date | null;
  item: {
    id: string;
    title: string;
    images: string[];
    size: string | null;
    condition: string;
  };
  buyer: {
    id: string;
    username: string;
    displayName: string | null;
    avatarUrl: string | null;
  };
  seller: {
    id: string;
    username: string;
    displayName: string | null;
    avatarUrl: string | null;
  };
  shippingAddress: {
    firstName: string;
    lastName: string;
    streetAddress: string;
    apartment: string | null;
    city: string;
    neighborhood: string | null;
    phone: string;
  };
}

export interface UserProfile {
  id: string;
  email: string;
  username: string;
  displayName: string | null;
  avatarUrl: string | null;
  bio: string | null;
  city: string | null;
  walletBalance: number;
  isVerified: boolean;
  rating: number | null;
  ratingCount: number;
  itemCount?: number;
  soldCount?: number;
}

// Filter types
export interface ItemFilters {
  category?: string;
  condition?: string;
  city?: string;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
  sortBy?: "newest" | "oldest" | "price_low" | "price_high" | "popular";
}

// Form types
export interface CreateListingInput {
  title: string;
  description?: string;
  price: number;
  images: string[];
  category: string;
  condition: string;
  brand?: string;
  size?: string;
  color?: string;
  material?: string;
  city?: string;
}

export interface CreateOrderInput {
  itemId: string;
  shippingAddressId: string;
  paymentMethod: string;
}

export interface CreateAddressInput {
  label?: string;
  firstName: string;
  lastName: string;
  phone: string;
  streetAddress: string;
  apartment?: string;
  city: string;
  neighborhood?: string;
  deliveryRef?: string;
  isDefault?: boolean;
}
