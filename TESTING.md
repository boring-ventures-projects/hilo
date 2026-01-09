# Hilo Marketplace - Testing Guide

## 🚀 Getting Started

The application is now running at: **http://localhost:3000**

## ✅ What's Been Implemented

### Phase 1: Foundation & Authentication
- ✅ Supabase integration with PostgreSQL database
- ✅ User authentication (login/register)
- ✅ Protected routes
- ✅ Responsive header with user menu

### Phase 2: Item Discovery
- ✅ Home feed with item grid
- ✅ Search functionality
- ✅ Advanced filters (category, city, price)
- ✅ Item detail pages
- ✅ Infinite scroll

## 🧪 Testing Checklist

### 1. Database Setup
First, add sample data using Prisma Studio:
```bash
npx prisma studio
```

Or run this SQL in your Supabase SQL Editor:

```sql
-- Create a test user (replace with your Supabase auth user ID)
INSERT INTO users (id, email, username, "displayName", city, bio, rating, "ratingCount", "isVerified", "createdAt", "updatedAt")
VALUES
  ('00000000-0000-0000-0000-000000000001', 'test@example.com', 'testuser', 'Test User', 'LA_PAZ', 'Test account', 4.5, 10, true, NOW(), NOW());

-- Create sample items
INSERT INTO items (id, "sellerId", title, description, price, images, category, condition, status, brand, size, city, "viewCount", "likeCount", "createdAt", "updatedAt")
VALUES
  ('item-001', '00000000-0000-0000-0000-000000000001', 'Nike Air Max 90', 'Classic sneakers in great condition', 450.00, ARRAY['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500'], 'SHOES', 'LIKE_NEW', 'AVAILABLE', 'Nike', '38', 'LA_PAZ', 25, 5, NOW(), NOW()),
  ('item-002', '00000000-0000-0000-0000-000000000001', 'Zara Leather Jacket', 'Black leather jacket, size M', 380.00, ARRAY['https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500'], 'OUTERWEAR', 'LIKE_NEW', 'AVAILABLE', 'Zara', 'M', 'LA_PAZ', 42, 8, NOW(), NOW());
```

### 2. Authentication Flow

#### Test Registration
1. Navigate to http://localhost:3000
2. Click "Sign up" in the header
3. Fill in the registration form:
   - Email: your-email@example.com
   - Username: yourusername (alphanumeric only)
   - Display Name: Your Name (optional)
   - Password: minimum 6 characters
   - Confirm Password: same as password
4. Click "Create account"
5. ✅ Should redirect to home page with user logged in

#### Test Login
1. Click "Sign in" in header
2. Enter your credentials
3. Click "Sign in"
4. ✅ Should see your profile icon in header

#### Test Logout
1. Click your profile icon in header
2. Click "Log out"
3. ✅ Should return to logged-out state

### 3. Home Feed

#### View Items
1. Navigate to http://localhost:3000
2. ✅ Should see:
   - Hero section with "Welcome to Hilo"
   - Search bar
   - Filter controls
   - Grid of items (if data exists)

#### Test Search
1. Type "nike" in search bar
2. Click "Search" or press Enter
3. ✅ Should filter items matching "nike"

#### Test Filters
1. Click "Filters" button
2. Select a category (e.g., "Shoes")
3. ✅ Items should filter by category
4. Select a city
5. ✅ Items should filter by city
6. Try price range filters
7. ✅ Items should filter by price

#### Test Sorting
1. Use the "Sort by" dropdown
2. Try different options:
   - Newest First (default)
   - Price: Low to High
   - Price: High to Low
   - Most Popular
3. ✅ Items should reorder accordingly

### 4. Item Detail Page

#### View Item Details
1. Click any item card from the home feed
2. ✅ Should see:
   - Large item images
   - Title and price
   - Condition badge
   - Full description
   - Item details (brand, size, color, etc.)
   - Seller information card
   - "Buy Now" button

#### Test Image Gallery
1. If item has multiple images
2. Click thumbnail images
3. ✅ Main image should change

#### Test Buy Now (Logged In)
1. Make sure you're logged in
2. Click "Buy Now" button
3. ✅ Should redirect to checkout (not yet implemented)

#### Test Buy Now (Logged Out)
1. Log out if logged in
2. Click "Buy Now" button
3. ✅ Should redirect to login page

### 5. Navigation

#### Test Header Links
1. Click "Hilo" logo
2. ✅ Should return to home
3. Click "Browse"
4. ✅ Should go to search/home
5. Click "Sell" (when logged in)
6. ✅ Should go to sell page (not yet implemented)

#### Test User Menu (Logged In)
1. Click profile icon
2. ✅ Should show dropdown with:
   - Profile
   - Orders
   - Settings
   - Log out

#### Test Mobile Navigation
1. Resize browser to mobile width
2. ✅ Should see:
   - Hamburger menu icon
   - Mobile-friendly layout
   - Bottom sheet menu when clicked

### 6. Responsive Design

Test at different breakpoints:
- **Mobile**: 375px
- **Tablet**: 768px
- **Desktop**: 1280px
- **Large Desktop**: 1920px

✅ Layout should adapt appropriately at each size

## 🐛 Known Issues

1. **Database Seeding**: Prisma 7 seed script has configuration issues. Use Prisma Studio or SQL directly.
2. **Build Process**: Some Vite warnings about server-side code (expected, won't affect dev mode).
3. **Empty State**: If no items in database, feed will show "No items found".

## 🔄 What's NOT Yet Implemented

- ❌ Multi-step listing form (Phase 3)
- ❌ Image upload to Supabase Storage (Phase 3)
- ❌ Seller dashboard (Phase 3)
- ❌ Checkout flow (Phase 4)
- ❌ Payment proof submission (Phase 4)
- ❌ Order management (Phase 5)
- ❌ User profile pages (Phase 6)
- ❌ Wallet functionality (Phase 6)

## 📊 Database Schema

View your database schema:
```bash
npx prisma studio
```

This opens a GUI at http://localhost:5555 where you can:
- View all tables
- Add/edit/delete records
- Test data relationships

## 🔍 Debugging

### Check Server Logs
Look at the terminal where `pnpm dev` is running for:
- API errors
- Database query logs
- Server function calls

### Check Browser Console
Open DevTools (F12) and check:
- Network tab for API calls
- Console for JavaScript errors
- React DevTools for component state

### Check Database
```bash
# View database in GUI
npx prisma studio

# Generate fresh Prisma client
npx prisma generate

# Reset database (⚠️ deletes all data)
npx prisma db push --force-reset
```

## 🎯 Quick Test Scenario

1. **Sign up** → Create account
2. **Browse** → View items on home
3. **Filter** → Select "Shoes" category
4. **Search** → Type "nike"
5. **View Item** → Click an item card
6. **Like** → Click heart icon (when implemented)
7. **Buy** → Click "Buy Now" (should redirect)
8. **Log out** → Use profile menu

## ✨ Next Steps

Ready to continue? The next phase will implement:
- Multi-step listing form for sellers
- Image upload to Supabase Storage
- Seller dashboard to manage items

Let me know if you encounter any issues!
