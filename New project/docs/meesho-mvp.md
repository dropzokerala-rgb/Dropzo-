# Meesho-Style MVP Plan

## Product Goal

Build a social commerce platform where suppliers list products, resellers promote them through social channels, and customers buy through reseller-specific product links.

## Core Business Flow

1. Supplier registers and uploads products
2. Admin approves supplier and product listings
3. Reseller signs up and browses approved catalog
4. Reseller adds a margin and shares products on WhatsApp, Instagram, Telegram, or their own storefront
5. Customer opens reseller link and places order
6. Platform records supplier price, reseller margin, shipping cost, and payment status
7. Supplier fulfills the order
8. Platform credits reseller earnings after delivery or after return window closes

## MVP Modules

### 1. Authentication and Profiles

- Phone OTP login
- Role-based access control
- KYC details for suppliers and resellers
- Bank account or UPI details for payouts

### 2. Catalog Management

- Product categories
- Product variants
- Images
- Stock quantities
- Supplier pricing
- Reseller margin rules

### 3. Reseller Commerce

- Save/share product
- Personalized margin
- Shareable product links
- Basic storefront page per reseller

### 4. Checkout and Orders

- Customer cart
- Address management
- COD and prepaid orders
- Order status tracking
- Return or cancellation states

### 5. Earnings and Payouts

- Margin ledger
- Pending earnings
- Released earnings
- Payout requests
- Payout history

### 6. Admin Operations

- User approvals
- Product moderation
- Order issue resolution
- Commission overrides
- Platform analytics

## Suggested Architecture

```text
Frontend (Next.js)
  |- Admin dashboard
  |- Supplier dashboard
  |- Reseller dashboard
  |- Customer storefront/checkout

Backend API (Node.js)
  |- Auth service
  |- Catalog service
  |- Order service
  |- Payment service
  |- Payout service
  |- Notification service

Infrastructure
  |- PostgreSQL
  |- Redis
  |- S3 storage
  |- Queue workers
  |- SMS/WhatsApp provider
  |- Payment gateway
  |- Shipping aggregator
```

## Data Model Overview

### Main Entities

- users
- supplier_profiles
- reseller_profiles
- customers
- products
- product_variants
- inventory
- reseller_product_links
- carts
- orders
- order_items
- payments
- payout_ledgers
- payouts
- shipments
- notifications

## API Boundaries

### Auth

- register/login with phone OTP
- refresh token
- role lookup

### Supplier

- create/update product
- update stock
- view order queue

### Reseller

- browse products
- set margin
- create share link
- view earnings

### Customer

- view reseller storefront
- add to cart
- checkout
- track order

### Admin

- approve users
- approve products
- manage disputes
- trigger payouts

## Revenue Model Options

- Take a platform fee per order
- Take a percentage from reseller margin
- Charge suppliers for premium listing placement
- Offer SaaS subscription tiers for suppliers

## MVP Non-Functional Requirements

- Secure OTP authentication
- Audit trails for payouts and status changes
- Idempotent payment and order APIs
- Inventory consistency
- Retry-safe webhook processing
- Mobile-first frontend performance

## Phased Roadmap

### Phase 1

- Roles and authentication
- Supplier onboarding
- Product catalog
- Reseller share links
- Checkout
- Order dashboard

### Phase 2

- COD reconciliation
- Automated payout workflow
- Shipping integration
- Notification engine

### Phase 3

- Recommendation engine
- Referral system
- Advanced analytics
- Multi-language support
- Mobile apps

## What To Avoid Early

- Complex recommendation engine
- Live chat marketplace
- Too many supplier categories
- Fully custom logistics stack
- Heavy discount engine

## Best First Niche

Pick one category first, such as:

- fashion accessories
- women’s wear
- beauty products
- home utility items

Narrowing the catalog makes supplier ops, catalog quality, and delivery workflows much easier.
