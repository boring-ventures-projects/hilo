-- Hilo Marketplace - Test Data
-- Run this in Supabase SQL Editor to populate your database with sample data

-- Note: Replace the user IDs with actual user IDs from your Supabase Auth users table
-- You can find your user ID by signing up through the app first, then running:
-- SELECT id, email FROM auth.users;

-- Create sample users (using the same IDs as your Supabase Auth users)
-- First, sign up through the app, then update these IDs
INSERT INTO users (id, email, username, "displayName", city, bio, rating, "ratingCount", "isVerified", "createdAt", "updatedAt")
VALUES
  -- Replace these IDs with actual user IDs from auth.users after signing up
  ('REPLACE-WITH-YOUR-USER-ID-1', 'maria@example.com', 'maria_fashion', 'María García', 'LA_PAZ', 'Fashion lover from La Paz. Selling my pre-loved items!', 4.8, 24, true, NOW(), NOW())
ON CONFLICT (id) DO UPDATE SET
  username = EXCLUDED.username,
  "displayName" = EXCLUDED."displayName",
  city = EXCLUDED.city,
  bio = EXCLUDED.bio;

-- Create sample items
INSERT INTO items (id, "sellerId", title, description, price, images, category, condition, status, brand, size, color, city, "viewCount", "likeCount", "createdAt", "updatedAt")
VALUES
  ('item-001', 'REPLACE-WITH-YOUR-USER-ID-1', 'Nike Air Max 90 White', 'Classic Nike Air Max 90 in white. Worn a few times, in excellent condition. Size 38. Perfect for casual wear.', 450.00, ARRAY['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500'], 'SHOES', 'LIKE_NEW', 'AVAILABLE', 'Nike', '38', 'White', 'LA_PAZ', 25, 5, NOW(), NOW()),

  ('item-002', 'REPLACE-WITH-YOUR-USER-ID-1', 'Zara Black Leather Jacket', 'Stylish black leather jacket from Zara. Size M. Only worn twice. Perfect for winter.', 380.00, ARRAY['https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500'], 'OUTERWEAR', 'LIKE_NEW', 'AVAILABLE', 'Zara', 'M', 'Black', 'LA_PAZ', 42, 8, NOW(), NOW()),

  ('item-003', 'REPLACE-WITH-YOUR-USER-ID-1', 'Adidas Originals Hoodie', 'Classic Adidas hoodie in grey. Size L. Very comfortable, worn but in good condition.', 180.00, ARRAY['https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=500'], 'TOPS', 'GOOD', 'AVAILABLE', 'Adidas', 'L', 'Grey', 'LA_PAZ', 18, 3, NOW(), NOW()),

  ('item-004', 'REPLACE-WITH-YOUR-USER-ID-1', 'Levis 501 Jeans', 'Authentic Levis 501 jeans. Size 32. Classic fit, perfect condition. Never worn.', 320.00, ARRAY['https://images.unsplash.com/photo-1542272604-787c3835535d?w=500'], 'BOTTOMS', 'NEW_WITH_TAGS', 'AVAILABLE', 'Levis', '32', 'Blue', 'LA_PAZ', 31, 6, NOW(), NOW()),

  ('item-005', 'REPLACE-WITH-YOUR-USER-ID-1', 'Vintage Floral Dress', 'Beautiful vintage floral dress from the 90s. Size S. Perfect for summer. Unique piece!', 250.00, ARRAY['https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=500'], 'DRESSES', 'GOOD', 'AVAILABLE', NULL, 'S', 'Floral', 'LA_PAZ', 22, 4, NOW(), NOW()),

  ('item-006', 'REPLACE-WITH-YOUR-USER-ID-1', 'Vintage Leather Backpack', 'Genuine leather backpack from the 80s. Shows character with age. Very durable.', 420.00, ARRAY['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500'], 'BAGS', 'FAIR', 'AVAILABLE', NULL, NULL, 'Brown', 'LA_PAZ', 15, 2, NOW(), NOW()),

  ('item-007', 'REPLACE-WITH-YOUR-USER-ID-1', 'H&M Summer Dress', 'Light and breezy summer dress. Size M. Worn a few times. Perfect for hot days.', 120.00, ARRAY['https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=500'], 'DRESSES', 'GOOD', 'AVAILABLE', 'H&M', 'M', 'White', 'LA_PAZ', 28, 7, NOW(), NOW()),

  ('item-008', 'REPLACE-WITH-YOUR-USER-ID-1', 'Supreme Box Logo Tee', 'Rare Supreme box logo t-shirt. Size L. Authentic, with tags. Never worn. Collectors item.', 850.00, ARRAY['https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=500'], 'STREETWEAR', 'NEW_WITH_TAGS', 'AVAILABLE', 'Supreme', 'L', 'Red', 'LA_PAZ', 67, 15, NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

-- Mark one item as featured
UPDATE items SET "isFeatured" = true, "featuredAt" = NOW() WHERE id = 'item-008';

SELECT 'Test data inserted successfully!' as status;
SELECT COUNT(*) as item_count FROM items;
