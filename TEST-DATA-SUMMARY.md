# Test Data Summary

## Database Status
✅ **Successfully seeded** with sample data on December 11, 2024

## Test Users (3)

1. **María García** (@maria_fashion)
   - Email: maria@example.com
   - City: La Paz
   - Rating: 4.8/5 (24 reviews)
   - Verified seller
   - Bio: "Fashion lover from La Paz. Selling my pre-loved items!"

2. **Carlos Rodriguez** (@carlos_style)
   - Email: carlos@example.com
   - City: Santa Cruz
   - Rating: 4.9/5 (18 reviews)
   - Verified seller
   - Bio: "Streetwear enthusiast. All items in excellent condition."

3. **Ana Silva** (@ana_vintage)
   - Email: ana@example.com
   - City: Cochabamba
   - Rating: 5.0/5 (12 reviews)
   - Verified seller
   - Bio: "Vintage collector. Unique pieces from the 80s and 90s."

## Test Items (8)

### Seller: María García (La Paz)
1. **Nike Air Max 90 White** - 450 Bs
   - Category: Shoes
   - Condition: Like New
   - Size: 38, Color: White

2. **Zara Black Leather Jacket** - 380 Bs
   - Category: Outerwear
   - Condition: Like New
   - Size: M, Color: Black

3. **H&M Summer Dress** - 120 Bs
   - Category: Dresses
   - Condition: Good
   - Size: M, Color: White

### Seller: Carlos Rodriguez (Santa Cruz)
4. **Adidas Originals Hoodie** - 180 Bs
   - Category: Tops
   - Condition: Good
   - Size: L, Color: Grey

5. **Levi's 501 Jeans** - 320 Bs
   - Category: Bottoms
   - Condition: New with Tags
   - Size: 32, Color: Blue

6. **Supreme Box Logo Tee** ⭐ FEATURED - 850 Bs
   - Category: Streetwear
   - Condition: New with Tags
   - Size: L, Color: Red
   - **Most expensive and popular item**

### Seller: Ana Silva (Cochabamba)
7. **Vintage Floral Dress** - 250 Bs
   - Category: Dresses
   - Condition: Good
   - Size: S, Color: Floral

8. **Vintage Leather Backpack** - 420 Bs
   - Category: Bags
   - Condition: Fair
   - Color: Brown

## Test Scenarios

### 🔍 Search Tests
- Search "Nike" → Should show Nike Air Max 90
- Search "Supreme" → Should show Supreme Box Logo Tee
- Search "vintage" → Should show Vintage Dress & Backpack
- Search "dress" → Should show H&M and Vintage dresses

### 🏷️ Category Filter Tests
- Shoes → 1 item (Nike Air Max)
- Dresses → 2 items (H&M, Vintage)
- Streetwear → 1 item (Supreme)
- Bags → 1 item (Leather Backpack)

### 📍 City Filter Tests
- La Paz → 3 items (María's listings)
- Santa Cruz → 3 items (Carlos's listings)
- Cochabamba → 2 items (Ana's listings)

### 💰 Price Range Tests
- Under 200 Bs → 2 items (Hoodie, H&M Dress)
- 200-500 Bs → 5 items
- Over 500 Bs → 1 item (Supreme Tee)

### 🔢 Sort Tests
- **Newest First** → Default order
- **Price: Low to High** → H&M Dress (120) → Supreme Tee (850)
- **Price: High to Low** → Supreme Tee (850) → H&M Dress (120)
- **Most Popular** → Supreme Tee has most views (67)

## Item Statistics

| Item | Views | Likes |
|------|-------|-------|
| Supreme Box Logo Tee | 67 | 0 |
| Nike Air Max 90 | 45 | 2 |
| Levi's 501 Jeans | 0 | 0 |
| Adidas Hoodie | 23 | 1 |
| Other items | Various | Various |

## Quick Access URLs

- Home Feed: http://localhost:3000/
- Search: http://localhost:3000/ (use search bar)
- Register: http://localhost:3000/register
- Login: http://localhost:3000/login

## Notes
- All item images are from Unsplash (stock photos)
- User passwords are not set (these are display-only test users)
- To actually test authentication, create your own account at `/register`
- Like functionality is UI-ready but requires authentication
