# Hilo MVP Implementation Plan

## Phase Overview

| Phase | Focus | Status |
|-------|-------|--------|
| **Phase 1** | Foundation & Auth | Not Started |
| **Phase 2** | Item Discovery (Home Feed) | Not Started |
| **Phase 3** | Selling Flow | Not Started |
| **Phase 4** | Buying & Checkout | Not Started |
| **Phase 5** | Order Management | Not Started |
| **Phase 6** | User Profile & Wallet | Not Started |
| **Phase 7** | Polish & Launch Prep | Not Started |

---

## Phase 1: Foundation & Auth

### 1.1 Supabase Setup
- [ ] Create Supabase project
- [ ] Configure authentication providers (Email/Password, Google)
- [ ] Set up Row Level Security (RLS) policies
- [ ] Create storage buckets for images (items, avatars, payment proofs)
- [ ] Configure storage policies

### 1.2 Database Setup
- [ ] Run Prisma migrations against Supabase
- [ ] Seed initial data (categories, conditions, cities)
- [ ] Generate Supabase types from schema

### 1.3 Auth Implementation
- [ ] Create auth context/provider
- [ ] Build login page (`/login`)
- [ ] Build registration page (`/register`)
- [ ] Implement email verification flow
- [ ] Add protected route middleware
- [ ] Create auth server functions

### 1.4 Core Layout
- [ ] Create root layout with header/footer
- [ ] Build responsive navigation component
- [ ] Implement mobile bottom navigation
- [ ] Add theme support (light/dark)

**Deliverables:**
- Working authentication flow
- Protected routes
- Basic app shell

---

## Phase 2: Item Discovery (Home Feed)

### 2.1 Home Page Components
- [ ] Build `Header` component with search, nav, cart icon
- [ ] Create category filter chips (horizontal scroll)
- [ ] Build featured collection banner
- [ ] Create `ItemCard` component with like button
- [ ] Implement item grid layout (responsive 2-4 columns)
- [ ] Add floating "Vender" (Sell) FAB button

### 2.2 Item Grid & Filtering
- [ ] Implement infinite scroll with TanStack Query
- [ ] Add category filtering
- [ ] Add city/location filtering
- [ ] Implement price range filter
- [ ] Add sort options (newest, price, popular)
- [ ] Create search functionality

### 2.3 Item Detail Page
- [ ] Build image gallery with thumbnails
- [ ] Create item info section (title, price, specs)
- [ ] Add seller profile preview card
- [ ] Build "You might also like" recommendations
- [ ] Implement like/favorite functionality
- [ ] Add share button

### 2.4 Real-time Features
- [ ] Subscribe to like count updates
- [ ] Show new items notification

**Deliverables:**
- Fully functional home feed
- Item detail pages
- Working search and filters

---

## Phase 3: Selling Flow

### 3.1 Multi-step Listing Form
- [ ] **Step 1: Photos**
  - [ ] Drag & drop image upload
  - [ ] Image preview grid
  - [ ] Cover image selection
  - [ ] Image reordering
  - [ ] Photo tips sidebar
- [ ] **Step 2: Details**
  - [ ] Title input with character count
  - [ ] Price input (Bs.)
  - [ ] Category selector
  - [ ] Brand search/autocomplete
  - [ ] Size selector
  - [ ] Condition selector
- [ ] **Step 3: Description**
  - [ ] Rich text description
  - [ ] Material input
  - [ ] Color selector
- [ ] **Step 4: Review & Publish**
  - [ ] Listing preview
  - [ ] Edit capability
  - [ ] Publish button

### 3.2 Image Upload
- [ ] Implement Supabase Storage upload
- [ ] Image compression/optimization
- [ ] Progress indicators
- [ ] Error handling

### 3.3 Seller Dashboard
- [ ] List of user's items
- [ ] Item status indicators
- [ ] Edit/delete actions
- [ ] Draft management

**Deliverables:**
- Complete listing creation flow
- Image upload to Supabase Storage
- Seller item management

---

## Phase 4: Buying & Checkout Flow

### 4.1 Checkout Page
- [ ] Order summary sidebar
- [ ] Saved address selection
- [ ] New address form (Bolivia-specific)
  - [ ] Department/City dropdown
  - [ ] Neighborhood/Zone input
  - [ ] Delivery reference textarea
  - [ ] WhatsApp phone input
- [ ] Payment method selection
- [ ] Fee breakdown display
- [ ] Terms acceptance

### 4.2 Payment Flow
- [ ] Display Hilo QR code
- [ ] Show bank account details
- [ ] Payment proof upload
- [ ] Order confirmation screen
- [ ] Email notifications

### 4.3 Order Creation
- [ ] Lock item on checkout initiation
- [ ] Create order with PENDING_VERIFICATION status
- [ ] Handle concurrent purchase attempts
- [ ] Timeout for abandoned checkouts

**Deliverables:**
- Complete checkout flow
- Payment proof submission
- Order confirmation

---

## Phase 5: Order Management

### 5.1 Buyer Order View
- [ ] Order list with status badges
- [ ] Order detail page
- [ ] Track shipment link
- [ ] "Confirm Receipt" action
- [ ] Leave review functionality
- [ ] Dispute/support request

### 5.2 Seller Order View
- [ ] Pending orders list
- [ ] Order detail with buyer address
- [ ] "Mark as Shipped" dialog
  - [ ] Tracking code input
  - [ ] Carrier selection
  - [ ] Tracking URL input
- [ ] Order history

### 5.3 Real-time Order Updates
- [ ] Subscribe to order status changes
- [ ] In-app notifications
- [ ] Email notifications (via Supabase Edge Functions)

### 5.4 Admin Verification (Manual MVP)
- [ ] Payment verification interface
- [ ] Approve/reject payments
- [ ] Update order status

**Deliverables:**
- Complete order lifecycle management
- Real-time status updates
- Buyer/seller dashboards

---

## Phase 6: User Profile & Wallet

### 6.1 Profile Page
- [ ] Avatar upload
- [ ] Edit profile form
- [ ] User's listings grid
- [ ] Reviews section
- [ ] Seller rating display

### 6.2 Wallet & Earnings
- [ ] Wallet balance display
- [ ] Transaction history
- [ ] Withdrawal request form
- [ ] Payout status tracking

### 6.3 Settings
- [ ] Account settings
- [ ] Notification preferences
- [ ] Address book management
- [ ] Logout

**Deliverables:**
- User profile management
- Wallet and transaction history
- Settings page

---

## Phase 7: Polish & Launch Prep

### 7.1 UX Improvements
- [ ] Loading skeletons
- [ ] Error boundaries
- [ ] Empty states
- [ ] Toast notifications
- [ ] Optimistic updates

### 7.2 Performance
- [ ] Image optimization
- [ ] Route prefetching
- [ ] Bundle analysis
- [ ] Lighthouse audit

### 7.3 Testing
- [ ] Unit tests for server functions
- [ ] Integration tests for critical flows
- [ ] E2E tests for checkout flow

### 7.4 Launch Prep
- [ ] Environment configuration
- [ ] Domain setup
- [ ] Analytics integration
- [ ] Error tracking (Sentry)
- [ ] SEO meta tags

**Deliverables:**
- Production-ready application
- Deployed to Vercel/Railway

---

## Route Structure

```
/                           # Home feed
/item/$id                   # Item detail
/item/$id/buy               # Checkout
/payment/$orderId           # Payment submission

/sell                       # Create listing (multi-step)
/sell/draft/$id             # Edit draft listing

/orders                     # Order list (buyer/seller tabs)
/orders/$id                 # Order detail

/profile                    # Current user profile
/profile/edit               # Edit profile
/profile/wallet             # Wallet & transactions
/profile/addresses          # Address book
/profile/settings           # Settings

/user/$username             # Public user profile

/login                      # Login
/register                   # Registration
/forgot-password            # Password reset

/search                     # Search results
/category/$category         # Category browse
```

---

## Tech Decisions Summary

| Decision | Choice | Rationale |
|----------|--------|-----------|
| State Management | TanStack Query + URL State | Server state caching, minimal client state |
| Form Handling | React Hook Form + Zod | Type-safe validation |
| Image Upload | Supabase Storage | Integrated with auth, CDN |
| Payments | Manual QR/Bank Transfer | Bolivia market reality, no card processors |
| Notifications | Supabase Realtime + Email | Real-time + reliable fallback |
| Deployment | Vercel | Easy TanStack Start deployment |

---

## Risk Mitigation

| Risk | Mitigation |
|------|------------|
| Payment fraud | Manual verification, escrow model |
| Image abuse | Moderation queue, report functionality |
| Concurrent purchases | Database transactions, item locking |
| Abandoned checkouts | 30-min timeout, release item |

---

## MVP Scope Constraints

**In Scope:**
- Single-item purchases only
- Manual payment verification
- Basic search/filter
- Essential order lifecycle

**Out of Scope (Post-MVP):**
- Cart/multi-item orders
- Automated payment verification
- Chat between users
- Push notifications
- Advanced analytics
- Promotions/discounts
