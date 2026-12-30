# Atelier Brume — Specialty Coffee Roastery & Slow Bar

A full-stack, localhost-only luxury specialty coffee web application built with **Next.js (App Router)**, **React**, **TypeScript**, **Tailwind CSS**, **GSAP + ScrollTrigger**, **Lenis Smooth Scroll**, **Swiper.js**, **React Hook Form + Zod**, and **MongoDB Community Server + Mongoose**.

> **100% Localhost Architecture:** Designed to run exclusively on `http://localhost:3000` with local MongoDB at `mongodb://127.0.0.1:27017/coffee_shop`. Payments are simulated locally via a mock payment gateway and all storefront locations are clearly labeled demo data.

---

## Local Development Setup

### Prerequisites
- Node.js 20+
- npm 10+
- MongoDB Community Server running locally on `127.0.0.1:27017`

### 1. Environment Configuration
Copy `.env.example` to `.env.local` (already prepared for local development):
```env
MONGODB_URI=mongodb://127.0.0.1:27017/coffee_shop
AUTH_SECRET=atelier_brume_local_dev_secret_key_change_in_production_2026
NEXT_PUBLIC_APP_URL=http://localhost:3000
SEED_ADMIN_EMAIL=admin@atelierbrume.local
SEED_ADMIN_PASSWORD=BrumeAdmin!2026
```

### 2. Install Dependencies & Seed Database
```bash
npm install
npm run seed
```

### 3. Run Locally
```bash
npm run dev
```
Open **http://localhost:3000** in your browser.

---

## Local Seed Credentials (Development Only)

- **Admin Portal (`/admin/login`)**
  - Email: `admin@atelierbrume.local`
  - Password: `BrumeAdmin!2026`
- **Sample Customer Account (`/login`)**
  - Email: `claire.moreau@example.local`
  - Password: `Customer!2026`
- **Sample Promo Codes**
  - `BRUME10` (10% off)
  - `RITUAL5` ($5 off orders $15+)
  - `MORNING20` (20% off orders $22+, up to $10 off)

---

## Available Scripts
- `npm run dev` — Start Next.js development server on port 3000
- `npm run build` — Verify production build
- `npm run start` — Start built Next.js server on port 3000
- `npm run seed` — Populate local MongoDB `coffee_shop` with sample data
- `npm run lint` — Run ESLint checks
- `npm run typecheck` — Run TypeScript compiler checks

---

## Project Architecture
- `src/app/` — 26 public pages + 16 separate admin dashboard routes + REST API routes
- `src/components/` — Layout chrome, GSAP/Lenis providers, editorial homepage, menu, cart, checkout, reservations, and admin shell
- `src/models/` — 14 Mongoose schemas (`User`, `Product`, `Category`, `Inventory`, `Location`, `Order`, `Reservation`, `Review`, `Coupon`, `LoyaltyTransaction`, `BlogPost`, `NewsletterSubscriber`, `SiteSettings`, `ContactInquiry`)
- `src/lib/` — Auth (`bcryptjs` + `jose`), server-side pricing/tax/coupon validation, Zod schemas, rate limiter, GSAP helpers
- `src/db/` — Reusable Mongoose connection cache and seed script
