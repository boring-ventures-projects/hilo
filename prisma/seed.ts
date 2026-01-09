import "dotenv/config";
import { PrismaClient, Category, Condition, City, ItemStatus } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const pool = new Pool({
  connectionString: process.env.DIRECT_URL,
});

const adapter = new PrismaPg(pool);

const prisma = new PrismaClient({
  adapter,
  log: ["error", "warn"],
});

async function main() {
  console.log("🌱 Starting database seed...");

  // Create sample users
  const users = await Promise.all([
    prisma.user.create({
      data: {
        id: "user-1-demo",
        email: "maria@example.com",
        username: "maria_fashion",
        displayName: "María García",
        city: City.LA_PAZ,
        bio: "Fashion lover from La Paz. Selling my pre-loved items!",
        rating: 4.8,
        ratingCount: 24,
        isVerified: true,
      },
    }),
    prisma.user.create({
      data: {
        id: "user-2-demo",
        email: "carlos@example.com",
        username: "carlos_style",
        displayName: "Carlos Rodriguez",
        city: City.SANTA_CRUZ,
        bio: "Streetwear enthusiast. All items in excellent condition.",
        rating: 4.9,
        ratingCount: 18,
        isVerified: true,
      },
    }),
    prisma.user.create({
      data: {
        id: "user-3-demo",
        email: "ana@example.com",
        username: "ana_vintage",
        displayName: "Ana Silva",
        city: City.COCHABAMBA,
        bio: "Vintage collector. Unique pieces from the 80s and 90s.",
        rating: 5.0,
        ratingCount: 12,
        isVerified: true,
      },
    }),
  ]);

  console.log(`✅ Created ${users.length} users`);

  // Create sample items
  const items = [
    {
      sellerId: users[0].id,
      title: "Nike Air Max 90 White",
      description: "Classic Nike Air Max 90 in white. Worn a few times, in excellent condition. Size 38. Perfect for casual wear.",
      price: 450,
      images: ["https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500"],
      category: Category.SHOES,
      condition: Condition.LIKE_NEW,
      brand: "Nike",
      size: "38",
      color: "White",
      city: City.LA_PAZ,
      status: ItemStatus.AVAILABLE,
    },
    {
      sellerId: users[0].id,
      title: "Zara Black Leather Jacket",
      description: "Stylish black leather jacket from Zara. Size M. Only worn twice. Perfect for winter.",
      price: 380,
      images: ["https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500"],
      category: Category.OUTERWEAR,
      condition: Condition.LIKE_NEW,
      brand: "Zara",
      size: "M",
      color: "Black",
      material: "Leather",
      city: City.LA_PAZ,
      status: ItemStatus.AVAILABLE,
    },
    {
      sellerId: users[1].id,
      title: "Adidas Originals Hoodie",
      description: "Classic Adidas hoodie in grey. Size L. Very comfortable, worn but in good condition.",
      price: 180,
      images: ["https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=500"],
      category: Category.TOPS,
      condition: Condition.GOOD,
      brand: "Adidas",
      size: "L",
      color: "Grey",
      city: City.SANTA_CRUZ,
      status: ItemStatus.AVAILABLE,
    },
    {
      sellerId: users[1].id,
      title: "Levi's 501 Jeans",
      description: "Authentic Levi's 501 jeans. Size 32. Classic fit, perfect condition. Never worn.",
      price: 320,
      images: ["https://images.unsplash.com/photo-1542272604-787c3835535d?w=500"],
      category: Category.BOTTOMS,
      condition: Condition.NEW_WITH_TAGS,
      brand: "Levi's",
      size: "32",
      color: "Blue",
      city: City.SANTA_CRUZ,
      status: ItemStatus.AVAILABLE,
    },
    {
      sellerId: users[2].id,
      title: "Vintage Floral Dress",
      description: "Beautiful vintage floral dress from the 90s. Size S. Perfect for summer. Unique piece!",
      price: 250,
      images: ["https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=500"],
      category: Category.DRESSES,
      condition: Condition.GOOD,
      size: "S",
      color: "Floral",
      city: City.COCHABAMBA,
      status: ItemStatus.AVAILABLE,
    },
    {
      sellerId: users[2].id,
      title: "Vintage Leather Backpack",
      description: "Genuine leather backpack from the 80s. Shows character with age. Very durable.",
      price: 420,
      images: ["https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500"],
      category: Category.BAGS,
      condition: Condition.FAIR,
      color: "Brown",
      material: "Leather",
      city: City.COCHABAMBA,
      status: ItemStatus.AVAILABLE,
    },
    {
      sellerId: users[0].id,
      title: "H&M Summer Dress",
      description: "Light and breezy summer dress. Size M. Worn a few times. Perfect for hot days.",
      price: 120,
      images: ["https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=500"],
      category: Category.DRESSES,
      condition: Condition.GOOD,
      brand: "H&M",
      size: "M",
      color: "White",
      city: City.LA_PAZ,
      status: ItemStatus.AVAILABLE,
    },
    {
      sellerId: users[1].id,
      title: "Supreme Box Logo Tee",
      description: "Rare Supreme box logo t-shirt. Size L. Authentic, with tags. Never worn. Collector's item.",
      price: 850,
      images: ["https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=500"],
      category: Category.STREETWEAR,
      condition: Condition.NEW_WITH_TAGS,
      brand: "Supreme",
      size: "L",
      color: "Red",
      city: City.SANTA_CRUZ,
      status: ItemStatus.AVAILABLE,
      isFeatured: true,
      featuredAt: new Date(),
    },
  ];

  const createdItems = [];
  for (const itemData of items) {
    const item = await prisma.item.create({
      data: itemData,
    });
    createdItems.push(item);
  }

  console.log(`✅ Created ${createdItems.length} items`);

  // Create some sample likes
  await Promise.all([
    prisma.like.create({
      data: {
        userId: users[1].id,
        itemId: createdItems[0].id,
      },
    }),
    prisma.like.create({
      data: {
        userId: users[2].id,
        itemId: createdItems[0].id,
      },
    }),
    prisma.like.create({
      data: {
        userId: users[0].id,
        itemId: createdItems[2].id,
      },
    }),
  ]);

  // Update like counts
  await Promise.all([
    prisma.item.update({
      where: { id: createdItems[0].id },
      data: { likeCount: 2, viewCount: 45 },
    }),
    prisma.item.update({
      where: { id: createdItems[2].id },
      data: { likeCount: 1, viewCount: 23 },
    }),
    prisma.item.update({
      where: { id: createdItems[7].id },
      data: { viewCount: 67 },
    }),
  ]);

  console.log("✅ Created sample likes");

  console.log("🎉 Database seeding completed!");
}

main()
  .catch((e) => {
    console.error("❌ Error seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
