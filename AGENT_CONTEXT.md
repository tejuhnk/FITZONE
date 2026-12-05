# AGENT_CONTEXT.md — FITZONE Persistent AI Handoff Context

> **For Future AI Agents:** Read this entire file before making any changes. You do **not** have access to previous chat history. Also inspect relevant sections of [prd.md](./prd.md), [implementation-plan.md](./implementation-plan.md), and [design-preferences/google-stitch/](./design-preferences/google-stitch/).

| Metadata | Value |
| :--- | :--- |
| **Project Name** | **FITZONE** |
| **Tagline** | *Train Hard. Stay Strong.* |
| **Project Type** | Full-Stack Gym Membership Management Platform |
| **Workspace Root** | `c:\Users\Admin\OneDrive\Desktop\vibe coding` |
| **Current Phase** | Phase 9 Completed — Ready for Phase 10 (Deployment) |
| **Last Updated** | 2026-12-05 |

---

## 1. Project Overview & Purpose

**FITZONE** is a full-stack gym membership management web platform. Prospective members can explore gym facilities, certified trainers, and membership tiers on a high-contrast dark landing page, register an account, purchase a membership securely via Razorpay, and track active membership dates, remaining days, and payment history from a Member Portal. Administrators have a role-protected Admin Console to monitor KPIs (total users, active/expired memberships, revenue), manage users, dynamically update membership plan pricing, manage membership records, and audit Razorpay transactions.

---

## 2. Project Features & Requirements

### 2.1 MVP Features (from `prd.md`)

1. **User Authentication (`FR-AUTH`):** Registration (`name`, `email`, `phone`, `password`), login (with `Remember me` extended session), logout, `bcrypt` password hashing, JWT authentication via HTTP-only cookies, and protected Member/Admin routes.
2. **Homepage (`FR-HOME`):** Sticky Navbar, Hero (*Train Hard. Stay Strong.*), About section, Facilities showcase, Trainers section (`FR-HOME-04`), Dynamic Membership Plans preview (`1 Month`, `6 Months`, `12 Months`), Why Choose FITZONE, Testimonials, and Contact Footer.
3. **Membership Management (`FR-MEM`):** Monthly (`1 Month / 30 days`), Half-Yearly (`6 Months / 180 days`), and Annual (`12 Months / 365 days`) plans; dynamic pricing from MongoDB; payment-gated activation; UTC expiry tracking; sequential non-overlapping renewals; full membership history.
4. **Razorpay Payment Integration (`FR-PAY`):** Backend order creation from DB-authoritative pricing, frontend Razorpay Checkout modal, backend HMAC-SHA256 signature verification, failure/dismissal handling, raw-body webhook verification (`/api/payments/webhook`), strict idempotency, and payment-gated activation.
5. **User Dashboard (`FR-USER`):** Welcome header (`Member ID • FZ-XXXX`, initials avatar), user profile view/edit (`name`, `phone`), current membership card (`planName`, `startDate`, `endDate`, `remainingDays`, cycle progress bar), upcoming scheduled renewal visibility, membership history, and payment history.
6. **Admin Dashboard (`FR-ADMIN`):** Admin RBAC, KPI cards (total registered users, active memberships, expired memberships, total revenue), 6-month analytics & status distribution, user management, dynamic membership plan CRUD, membership record management, and payment audit logs.

### 2.2 Deferred Post-MVP Features (Do NOT Build in MVP)

- **Forgot Password / Email Reset Flow** (explicitly deferred outside initial MVP).
- Automated renewal reminders (Email/SMS/WhatsApp) and PDF receipts.
- Recurring auto-pay subscriptions, class/trainer slot booking, QR/biometric check-in, promo/referral codes, workout/nutrition logs, multi-branch support, and automated refunds.

---

## 3. Technology Stack & Versions

All packages are **JavaScript / JSX** (TypeScript is strictly prohibited).

### 3.1 Runtime

- **Node.js:** `v24.18.0` (uses native `node --watch` for backend dev script)
- **npm:** `12.0.1`

### 3.2 Frontend (`client/package.json`)

| Package | Version | Purpose |
| :--- | :--- | :--- |
| `react` | `^18.3.1` | UI library |
| `react-dom` | `^18.3.1` | DOM renderer |
| `react-router-dom` | `^7.1.1` | Client-side routing |
| `axios` | `^1.7.9` | HTTP client (`withCredentials: true`) |
| `lucide-react` | `^0.469.0` | UI icon library |
| `vite` | `^6.0.5` (installed `6.4.6`) | Build tool & dev server |
| `@vitejs/plugin-react` | `^4.3.4` | Vite React plugin |
| `tailwindcss` | `^3.4.17` | Utility CSS framework |
| `postcss` | `^8.4.49` | CSS processing |
| `autoprefixer` | `^10.4.20` | Vendor prefixing |

### 3.3 Backend (`server/package.json`)

| Package | Version | Purpose |
| :--- | :--- | :--- |
| `express` | `^4.21.2` | REST API framework |
| `mongoose` | `^8.9.5` | MongoDB Atlas ODM |
| `dotenv` | `^16.4.7` | Environment variable loading |
| `cors` | `^2.8.5` | CORS middleware (`credentials: true`) |
| `cookie-parser` | `^1.4.7` | HTTP-only cookie parsing |
| `bcrypt` | `^6.0.0` | Password hashing (verified native binding loads cleanly) |
| `jsonwebtoken` | `^9.0.2` | JWT signing & verification |
| `razorpay` | `^2.9.x` (installed in `server/`) | Razorpay Orders API SDK (Test Mode) |

---

## 4. Frontend & Backend Architecture

- **Frontend (`client/`):** React SPA using Vite (`http://localhost:5173`), organized into `api/`, `components/` (`common`, `home`, `plans`, `dashboard`, `admin`, `routing`), `context/`, `hooks/`, `layouts/`, `pages/` (`public`, `auth`, `checkout`, `member`, `admin`), and `utils/`.
  - `axiosClient.js` is configured with `withCredentials: true` and `VITE_API_BASE_URL` (`http://localhost:5000/api` fallback).
  - Planned auth state: `AuthContext` hydrates session via `GET /api/auth/me` on mount using HTTP-only cookies (never `localStorage`).
- **Backend (`server/`):** ESM (`"type": "module"`) Node.js + Express REST API (`http://localhost:5000`), structured as `config/`, `models/`, `controllers/`, `services/`, `routes/`, `middlewares/`, `validators/`, `utils/`, `scripts/`.
  - Currently implements: `env.js`, `db.js`, `AppError.js`, `asyncHandler.js`, `errorMiddleware.js`, `app.js` (CORS + JSON + cookie-parser + `GET /api/health`), and `server.js` (graceful shutdown).

---

## 5. Database Architecture & Planned Collections

**Status:** *Models & connection module implemented in Phase 3; live MongoDB Atlas connection VERIFIED* (`db: fitzone` via `server/.env`).

Implemented Mongoose models (`server/src/models/`):

1. **`users`:** `_id`, `memberCode` (required, unique `FZ-XXXX`), `name`, `email` (unique, lowercase), `phone`, `passwordHash` (`select: false`), `role` (`'member' | 'admin'`, default `'member'`), `isActive` (default `true`), `timestamps`.
2. **`plans`:** `_id`, `name` (unique), `slug` (unique), `durationMonths`, `durationDays`, `price`, `currency` (`'INR'`), `description`, `features` (`[String]`), `isPopular`, `isActive`, `timestamps`.
3. **`orders_payments`:** `_id`, `userId` (ref `User`), `planId` (ref `Plan`), `planSnapshot` (`{ name, slug, durationMonths, durationDays, basePrice, taxRatePercent, taxAmount, totalAmount }`), `razorpayOrderId` (unique), `razorpayPaymentId` (partial unique), `razorpaySignature`, `amount` (paise), `currency` (`'INR'`), `status` (`'created' | 'paid' | 'failed'`), `verifiedVia` (`'verify_api' | 'webhook' | null`), `failureReason`, `paidAt`, `timestamps`.
4. **`memberships`:** `_id`, `userId` (ref `User`), `planId` (ref `Plan`), `orderId` (ref `OrderPayment`, unique 1-to-1), `planName`, `durationDays`, `startDate`, `endDate`, `status` (`'scheduled' | 'active' | 'expired' | 'cancelled'`), `notes`, `timestamps`.

---

## 6. Authentication & Security Decisions

- **JWT + HTTP-Only Cookies:** JWTs are stored exclusively in `HttpOnly` cookies (never `localStorage` or `sessionStorage`).
- **Password Hashing:** `bcrypt` (cost factor 12); `passwordHash` is excluded from queries/responses.
- **Remember Me:** Supported securely on login — short-lived session/cookie (`JWT_EXPIRES_IN`, e.g., `1d`) by default; extended JWT & cookie lifetime (`JWT_REMEMBER_EXPIRES_IN`, e.g., `30d`) when `rememberMe: true`.
- **RBAC:** Backend middleware `requireAuth` + `requireAdmin` enforces `member` vs `admin` permissions on `/api/admin/*`.
- **Cookie, CORS & HTTPS Matrix:**
  - **Local Dev:** `httpOnly: true`, `secure: false`, `sameSite: 'lax'`, `cors({ origin: 'http://localhost:5173', credentials: true })`.
  - **Production (Same-Domain Proxy — Recommended):** `httpOnly: true`, `secure: true`, `sameSite: 'lax'`, `app.set('trust proxy', 1)`, explicit `CLIENT_URL` CORS allowlist.
  - **Production (Cross-Domain HTTPS):** `httpOnly: true`, `secure: true`, `sameSite: 'none'`, `app.set('trust proxy', 1)`, strict `CLIENT_URL` CORS allowlist + CSRF origin/header guard.
- **Member ID (`FZ-XXXX`) & Avatar:** Every registered user receives a unique `FZ-XXXX` `memberCode`; default profile avatar uses user initials in a `bg-primary-container text-primary` circular badge.

---

## 7. Razorpay Payment Flow & Verification Requirements

Planned for **Phase 6** (not yet implemented):

1. User selects plan -> frontend navigates to `/checkout/:planId`.
2. `POST /api/payments/create-order` accepts **only** `{ planId }`. Backend fetches authoritative price & configurable tax from MongoDB, creates Razorpay order, and saves `OrderPayment` (`status: 'created'`).
3. Frontend opens Razorpay Checkout (`window.Razorpay`) using public `VITE_RAZORPAY_KEY_ID`. **Razorpay secrets never leave the backend.**
4. On success callback, frontend calls `POST /api/payments/verify` with `{ razorpay_order_id, razorpay_payment_id, razorpay_signature }`.
5. Backend verifies HMAC-SHA256 signature via `crypto.timingSafeEqual` and confirms captured status.
6. Backend atomically transitions `OrderPayment` (`status: 'created' -> 'paid'`) and activates/schedules the `Membership`.
7. **Webhook Safety Net (`POST /api/payments/webhook`):** Mounted with `express.raw({ type: 'application/json' })` *before* `express.json()`; verifies `X-Razorpay-Signature` using `RAZORPAY_WEBHOOK_SECRET` and idempotently reconciles `payment.captured` / `payment.failed`.
8. **Idempotency & Zero Frontend Trust:** Unique indexes on `razorpayOrderId`, `razorpayPaymentId` (partial), and `memberships.orderId` prevent duplicate transactions; frontend payment status is never trusted.

---

## 8. Membership Lifecycle & Renewal Rules

- **Sequential Non-Overlapping Renewals:** If a user purchases another membership while an existing membership is active (`endDate > now`), the new membership is queued with `status: 'scheduled'` and `startDate = latestActiveOrScheduled.endDate`, `endDate = startDate + durationDays`. Never overwrite existing memberships or grant overlapping periods.
- **Runtime Expiry Evaluation:** Queries and KPI aggregations always evaluate `startDate <= now && endDate > now` for active access (preventing stale status flags if no cron sweep has run).

---

## 9. Tax Configuration Decisions

- **Configurable GST:** Do **not** hardcode `18%` or any tax rate into payment math.
- Tax calculation is driven by backend environment/config (`TAX_ENABLED`, `GST_RATE_PERCENT`, `TAX_INCLUSIVE` in `server/.env.example`).
- Checkout displays the server-returned breakdown (`Plan Price`, `Tax/GST`, `Activation Fee ₹0`, `Total Amount`), and `orders_payments.planSnapshot` stores an immutable snapshot.
- **Pre-Live Requirement:** Confirm applicable tax configuration before switching Razorpay to live keys.

---

## 10. Google Stitch Design System, Colors, Typography & Assets

Source of truth: [design-preferences/google-stitch/fitzone_design_system.md](./design-preferences/google-stitch/fitzone_design_system.md) and the 7 screen exports (`fitzone_homepage`, `fitzone_membership_plans`, `fitzone_registration`, `fitzone_login`, `fitzone_payment_checkout`, `fitzone_user_dashboard`, `fitzone_admin_dashboard`).

- **Colors (`client/tailwind.config.js`):**
  - Primary Background (`surface`): `#101010`
  - Secondary Surface (`surface-container` / `surface-container-high`): `#1C1C1C` / `#262525`
  - Accent (`primary` / `primary-hover` / `primary-container`): `#FF6B35` / `#F3632D` / `#390C00`
  - Text (`on-surface` / `on-surface-variant`): `#FFFFFF` / `#A1A1AA`
  - Borders (`outline`): `#333333`
  - Semantic: `success` (`#22C55E`), `warning` (`#F59E0B`), `error` (`#EF4444`)
- **Typography (`client/index.html`):** `Poppins` (display/headlines), `Inter` (body/labels), `Source Code Pro` (transaction IDs/tabular mono).
- **Local Assets (`client/public/images/`):** All 6 image files are now valid, verified JPEGs (`FF D8 FF E0`, decoded via `System.Drawing.Image`):
  - `hero-gym.jpg` (`1376x768`, 813,917 B — generated local asset)
  - `facility-strength.jpg` (`1200x1800`, 207,207 B — Unsplash public photo)
  - `facility-cardio.jpg` (`1200x896`, 815,575 B — generated local asset)
  - `facility-pt.jpg` (`1200x896`, 723,683 B — generated local asset)
  - `facility-functional.jpg` (`1200x800`, 233,414 B — Unsplash public photo)
  - `auth-visual.jpg` (`896x1200`, 735,223 B — generated local asset)

---

## 11. Complete Current Folder Structure

```text
vibe coding/
├── .gitignore
├── AGENT_CONTEXT.md
├── implementation-plan.md
├── prd.md
├── design-preferences/
│   └── google-stitch/
│       ├── fitzone_design_system.md
│       ├── fitzone_admin_dashboard/code.html
│       ├── fitzone_homepage/code.html
│       ├── fitzone_login/code.html
│       ├── fitzone_membership_plans/code.html
│       ├── fitzone_payment_checkout/code.html
│       ├── fitzone_registration/code.html
│       └── fitzone_user_dashboard/code.html
├── client/
│   ├── .env.example                    (no .env file yet)
│   ├── index.html
│   ├── package.json & package-lock.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   ├── vite.config.js
│   ├── public/images/                  (6 .jpg files — currently invalid HTML content, see §17)
│   └── src/
│       ├── App.jsx
│       ├── index.css
│       ├── main.jsx
│       ├── api/axiosClient.js
│       ├── components/
│       │   ├── common/                 (BrandLogo, Button, Card, ErrorBanner, Footer, InputField, LoadingSpinner, Navbar, SectionHeading, StatusBadge)
│       │   ├── home/                   (HeroSection, AboutSection, FacilitiesSection, TrainersSection, MembershipPreviewSection, WhyChooseSection, TestimonialsSection)
│       │   ├── plans/                  (PlanCard.jsx)
│       │   ├── admin/, dashboard/, routing/ (empty directories for future phases)
│       ├── layouts/                    (MarketingLayout.jsx)
│       ├── pages/
│       │   ├── public/                 (HomePage, NotFoundPage, PlaceholderPage)
│       │   ├── auth/, checkout/, member/, admin/ (empty directories for future phases)
│       ├── context/, hooks/, utils/    (empty directories for future phases)
└── server/
    ├── .env.example                    (no .env file yet)
    ├── package.json & package-lock.json
    └── src/
        ├── app.js
        ├── server.js
        ├── config/                     (db.js, env.js)
        ├── middlewares/                (errorMiddleware.js)
        ├── utils/                      (AppError.js, asyncHandler.js)
        └── controllers/, models/, routes/, scripts/, services/, validators/ (empty directories for future phases)
```

---

## 12. Development Conventions & Coding Rules

- Functional React components with readable, modular filenames (`.jsx` for components/pages, `.js` for utilities/API/backend).
- No TypeScript.
- Keep frontend and backend strictly independent.
- Avoid unnecessary abstractions or third-party dependencies.
- Add comments only where non-obvious logic warrants explanation.
- Maintain standardized backend JSON envelopes:
  - Success: `{ success: true, message, data, meta? }`
  - Error: `{ success: false, message, error: { code, details? } }`

---

## 13. Original Project Requirements & Restrictions

- Preserve `prd.md`, `implementation-plan.md`, and `design-preferences/google-stitch/` unmodified.
- Never commit `.env` files or expose secrets (`JWT_SECRET`, `MONGODB_URI`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`).
- Keep `client/.env.example` and `server/.env.example` free of real credentials.
- Never redesign the Stitch UI or invent unrequested features.

---

## 14. Ten-Phase Implementation Roadmap

| Phase | Title | Status |
| :--- | :--- | :--- |
| **Phase 1** | Project Initialization & Configuration | **COMPLETED** |
| **Phase 2** | Frontend Foundation & Shared Components | **COMPLETED** |
| **Phase 3** | Backend Foundation & MongoDB Integration | **COMPLETED (Atlas live connection verified)** |
| **Phase 4** | User Authentication | **COMPLETED** |
| **Phase 5** | Membership Plans | **COMPLETED** |
| **Phase 6** | Razorpay Payment Integration | **COMPLETED (Test Mode keys pending in `server/.env`)** |
| **Phase 7** | User Dashboard | **COMPLETED** |
| **Phase 8** | Admin Dashboard | **COMPLETED** |
| **Phase 9** | Testing, Security & Error Handling | **COMPLETED** |
| **Phase 10** | Deployment | **Next** |

---

## 15. Completed Work & Verification Results

### Phase 1 — COMPLETED
- Initialized `client/` (React 18 + Vite 6 + React Router 7 + Tailwind 3.4 + Axios + Lucide React) and `server/` (Express 4 + Mongoose 8 + dotenv + cors + cookie-parser + bcrypt 6 + jsonwebtoken 9).
- Configured `client/tailwind.config.js` with exact Stitch tokens and `.gitignore`, `client/.env.example`, `server/.env.example`.
- Verified `bcrypt` native binding loads (`hashSync: function`).
- Verified `GET http://127.0.0.1:5000/api/health` -> HTTP `200` `{"success":true,"message":"FITZONE API is running"}` and unknown route -> HTTP `404` JSON error envelope.
- MongoDB connection helper (`server/src/config/db.js`) is prepared, but actual MongoDB Atlas connection is **Not configured** (`server/.env` does not exist yet).

### Phase 2 — IMPLEMENTED, IMAGES RECOVERED (BROWSER VISUAL CHECK PENDING)
- Implemented reusable components (`BrandLogo`, `Button`, `Card`, `InputField`, `SectionHeading`, `StatusBadge`, `LoadingSpinner`, `ErrorBanner`, `Navbar`, `Footer`, `PlanCard`), `MarketingLayout`, and all 7 modular Homepage sections (`HeroSection`, `AboutSection`, `FacilitiesSection`, `TrainersSection`, `MembershipPreviewSection`, `WhyChooseSection`, `TestimonialsSection`).
- Configured React Router in `client/src/App.jsx` with `/` (`HomePage`), placeholder routes for `/plans`, `/login`, `/register`, `/checkout/:planId`, `/dashboard/*`, `/admin/*`, and `*` (`NotFoundPage`).
- Replaced all 6 invalid HTML-disguised `.jpg` files in `client/public/images/` with valid, decoded JPEGs (`FF D8 FF E0`).
- Verified `npm --prefix client run build` passed (`✓ built in 13.97s`, `1608` modules).

### Phase 3 — COMPLETED (Live Atlas Connection Verified)
- Updated `server/src/config/db.js` to target database `fitzone`, expose `getDBStatus()`, and handle missing `MONGODB_URI` or connection errors gracefully without exposing credentials.
- Updated `GET /api/health` in `server/src/app.js` to include `database` connectivity state (`connected` / `disconnected`).
- Created all 4 Mongoose models in `server/src/models/`: `User.js` (with `FZ-XXXX` `memberCode` pre-validate generator), `Plan.js`, `OrderPayment.js` (with `planSnapshot` & partial unique `razorpayPaymentId` index), `Membership.js` (with unique 1-to-1 `orderId` index), and `index.js`.
- Verified all 4 Mongoose models register cleanly and `Plan` schema validation rejects invalid values.
- Verified live MongoDB Atlas connection (`[DB] Connected to MongoDB Atlas (db: fitzone)`) using `server/.env`.
- Verified `GET /api/health` -> HTTP `200` `{"success":true,"message":"FITZONE API is running","database":"connected"}` and `404` centralized error handling.
- Verified `npm --prefix client run build` still passes (`✓ built in 7.53s`).

### Phase 4 — COMPLETED
- **Backend Auth:**
  - Updated `server/src/config/env.js` (`jwtSecret`, `jwtExpiresIn`, `jwtRememberExpiresIn`) and mounted `/api/auth` in `server/src/app.js`.
  - Created `server/src/utils/cookieHelper.js` (`AUTH_COOKIE_NAME = 'fitzone_token'`, `httpOnly: true`, `sameSite: 'lax'`, `secure` in production, `1d` default / `30d` when `rememberMe: true`).
  - Created `server/src/middlewares/authMiddleware.js` (`requireAuth`, `requireAdmin`).
  - Created `server/src/controllers/authController.js` & `server/src/routes/authRoutes.js` (`POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `PATCH /api/auth/me`).
- **Frontend Auth:**
  - Created `client/src/api/authApi.js`, `client/src/context/AuthContext.jsx` (cookie session hydration via `/api/auth/me`), `client/src/hooks/useAuth.js`, and updated `client/src/api/axiosClient.js` (`auth:unauthorized` event on `401`).
  - Created `client/src/layouts/AuthLayout.jsx`, `client/src/pages/auth/LoginPage.jsx`, `client/src/pages/auth/RegisterPage.jsx`, `client/src/components/routing/{ProtectedRoute,AdminRoute,GuestOnlyRoute}.jsx`.
  - Updated `client/src/components/common/Navbar.jsx` (role-aware `Dashboard`/`Admin` + `Logout`) and `client/src/App.jsx` (`AuthProvider` + guarded routes).
- **Verified:**
  - End-to-end backend auth API tests against MongoDB Atlas exited with **code 0** (`201` register with `FZ-XXXX`, `HttpOnly`, `SameSite=Lax`, ignoring `role: 'admin'`; `409` duplicate email; `200` `/me` with cookie; `401` `/me` without cookie; `200` profile update ignoring `role`; `200` logout clearing cookie; `401` bad login; `200` login with `Max-Age=86400` (`1d`) and `rememberMe: true` `Max-Age=2592000` (`30d`); test user cleaned up `CLEANUP_DELETED: 1`).
  - `requireAdmin` middleware verified (`403 FORBIDDEN` for `member`, passes for `admin`).
  - `npm --prefix client run build` passed (`✓ built in 9.28s`, `1680` modules).

### Phase 5 — COMPLETED
- **Backend Plan APIs & Seed:**
  - Created `server/src/controllers/planController.js` & `server/src/routes/planRoutes.js` mounted at `/api/plans` in `server/src/app.js`:
    - Public: `GET /api/plans` (active plans sorted by `durationMonths`), `GET /api/plans/:id` (by ObjectId or slug; `404` if inactive/missing).
    - Admin (`requireAuth` + `requireAdmin`): `GET /api/plans/admin/all`, `POST /api/plans`, `PATCH /api/plans/:id`, `PATCH /api/plans/:id/status`, `DELETE /api/plans/:id` (soft-deactivates if referenced by `OrderPayment` or `Membership`).
  - Created idempotent `server/src/scripts/seedPlans.js` seeding `Monthly` (1M / 30d), `Half-Yearly` (6M / 180d), and `Annual` (12M / 365d) with configurable env prices (`SEED_*_PRICE`, placeholder defaults `1999`, `9999`, `16999` — **admin pricing configuration required before launch**).
- **Frontend Integration:**
  - Created `client/src/api/planApi.js` and `client/src/utils/formatCurrency.js`.
  - Updated `client/src/components/plans/PlanCard.jsx`, `client/src/components/home/MembershipPreviewSection.jsx` (live `GET /api/plans` fetch, loading/error states, `Choose Plan` -> `/checkout/:planId`), `client/src/pages/public/PlansPage.jsx`, `client/src/pages/admin/AdminPlansPage.jsx` (full admin plan CRUD + status toggle), and `client/src/App.jsx`.
- **Verified:**
  - Seed script ran twice idempotently against MongoDB Atlas (`COUNT: 3`, `monthly,half-yearly,annual`).
  - End-to-end Plan API tests passed (`200` public list/single, `403` member rejected, `201` admin create, `409` duplicate rejected, `200` update & deactivate, `404` inactive plan on public endpoint, `200` delete + test user cleanup).
  - `npm --prefix client run build` passed (`✓ built in 8.57s`, `1684` modules).

### Phase 6 — COMPLETED (Test Mode Credentials Pending in `server/.env`)
- **Backend Payment & Membership Services:**
  - Installed `razorpay` in `server/package.json`.
  - Updated `server/src/config/env.js` with `razorpayKeyId`, `razorpayKeySecret`, `razorpayWebhookSecret`, `taxEnabled`, `gstRatePercent`, `taxInclusive`.
  - Created `server/src/config/razorpay.js`, `server/src/utils/taxHelper.js`, `server/src/utils/cryptoHelper.js` (`crypto.timingSafeEqual` for checkout & raw-body webhook HMAC-SHA256), `server/src/services/membershipService.js` (`activateFromOrder` with 1-to-1 `orderId` idempotency and sequential non-overlapping `scheduled` renewals), `server/src/services/paymentService.js`, `server/src/controllers/paymentController.js`, and `server/src/routes/paymentRoutes.js`.
  - Mounted `POST /api/payments/webhook` with `express.raw({ type: 'application/json' })` *before* `express.json()` in `server/src/app.js`, and mounted `/api/payments` (`create-order`, `verify`, `failure`).
- **Frontend Checkout:**
  - Created `client/src/api/paymentApi.js`, `client/src/hooks/useRazorpayCheckout.js`, `client/src/layouts/CheckoutLayout.jsx`, and `client/src/pages/checkout/CheckoutPage.jsx`, wired at `/checkout/:planId` inside `ProtectedRoute` in `client/src/App.jsx`.
- **Verified (Mocked Razorpay SDK + Live MongoDB Atlas):**
  - `1_UNAUTH_CREATE_ORDER: 401`, `2_INVALID_AND_INACTIVE_PLAN: REJECTED`, `3_SERVER_AUTHORITATIVE_ORDER: 199900 paise`, `4_CROSS_USER_VERIFY_BLOCKED: 403`, `5_INVALID_SIGNATURE_REJECTED: 400`, `6_VALID_VERIFY_ACTIVATED`, `7_REPEAT_VERIFY_IDEMPOTENT`, `8_DUPLICATE_WEBHOOK_IDEMPOTENT`, `9_FAILED_PAYMENT_NO_MEMBERSHIP`, `10_SEQUENTIAL_RENEWAL_NO_OVERLAP`, `CLEANUP: OK`.
- **Not Configured:** `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` in `server/.env` (and `VITE_RAZORPAY_KEY_ID` in `client/.env`).

### Phase 7 — COMPLETED
- **Backend Membership & Payment History APIs:**
  - Created `server/src/controllers/membershipController.js` & `server/src/routes/membershipRoutes.js`, mounted at `/api/memberships` in `server/src/app.js` (`GET /api/memberships/current` with live `remainingDays`, `progressPercent`, & `upcoming` scheduled renewals; `GET /api/memberships/history` paginated).
  - Added `getMyPaymentHistory` (`GET /api/payments/my-history`) to `server/src/controllers/paymentController.js` & `server/src/routes/paymentRoutes.js` (excludes `razorpaySignature` and internal secrets).
- **Frontend Member Portal:**
  - Created `client/src/api/membershipApi.js`, `client/src/utils/formatDate.js` (`formatDate`, `getInitials`), and updated `client/src/api/paymentApi.js` (`getMyHistory`).
  - Created `client/src/layouts/DashboardLayout.jsx` (responsive Member Portal sidebar + mobile top bar + logout) and all 4 member views: `MemberOverviewPage.jsx`, `MemberMembershipPage.jsx`, `MemberPaymentsPage.jsx`, and `MemberProfilePage.jsx` wired in `client/src/App.jsx`.
- **Verified:**
  - Automated backend dashboard API tests (live Atlas, port `5150`): `401` on unauthenticated `/memberships/current`, `/memberships/history`, `/payments/my-history`; empty states; `active` membership + `remainingDays` + `my-history` without `razorpaySignature`; cross-user data isolation; `PATCH /api/auth/me` profile update ignoring `role: 'admin'`; `CLEANUP: OK`.
  - `npm --prefix client run build` passed (`✓ built in 5.69s`, `1695` modules).

### Phase 8 — COMPLETED
- **Backend Admin APIs (`/api/admin/*`, protected by `requireAuth` + `requireAdmin`):**
  - Created `server/src/controllers/adminController.js` & `server/src/routes/adminRoutes.js`, mounted at `/api/admin` in `server/src/app.js`:
    - `GET /api/admin/stats` (total members, active/scheduled/expired memberships, paid-only revenue aggregation, recent registrations & transactions).
    - `GET /api/admin/users` (paginated, searchable by name/email/memberCode, omits `passwordHash`) & `PATCH /api/admin/users/:id` (activate/suspend, blocks self-modification).
    - `GET /api/admin/memberships` (paginated, status filter, member/plan search).
    - `GET /api/admin/payments` (paginated, status filter, order/payment ID & member search, omits `razorpaySignature`).
  - Reused existing `/api/plans/*` for plan management.
- **Frontend Admin Console:**
  - Created `client/src/api/adminApi.js`, `client/src/layouts/AdminLayout.jsx`, `AdminDashboardPage.jsx`, `AdminUsersPage.jsx`, `AdminMembershipsPage.jsx`, `AdminPaymentsPage.jsx`, and integrated `AdminPlansPage.jsx` inside `AdminLayout` in `client/src/App.jsx`.
- **Verified:**
  - Automated backend admin API tests (live Atlas, port `5155`): `401` unauthenticated, `403` non-admin member, `200` stats/revenue excluding failed orders, `200` user search omitting `passwordHash`, `200` membership status filter, `200` payment filter omitting `razorpaySignature`; `CLEANUP: OK`.
  - `npm --prefix client run build` passed (`✓ built in 5.27s`, `1701` modules).

### Phase 9 — COMPLETED
- **Security Hardening:**
  - Installed `helmet` and `express-rate-limit` in `server/package.json`.
  - Added `server/src/middlewares/rateLimitMiddleware.js` (`authLimiter` on `/api/auth/login` & `/register`; `paymentLimiter` on `/api/payments/create-order` & `/verify`, returning `429 RATE_LIMIT_EXCEEDED`).
  - Added `server/src/middlewares/sanitizeMiddleware.js` (`sanitizeRequest` stripping `$`-prefixed and `.`-containing keys from `req.body` and `req.query` to block NoSQL operator injection).
  - Mounted `helmet()` and `sanitizeRequest` in `server/src/app.js` (preserving raw-body `/api/payments/webhook` before `express.json()`).
  - Created `client/src/components/common/ErrorBoundary.jsx` and wrapped `<App />` in `client/src/main.jsx`.
- **Verified:**
  - `GET /api/health` -> `200` (`database: "connected"`, `x-content-type-options: nosniff`).
  - `sanitizeRequest` unit check stripped `$gt` and `a.b` keys.
  - `npm --prefix server audit --omit=dev` and `npm --prefix client audit --omit=dev` -> `0 vulnerabilities`.
  - `npm --prefix client run build` passed (`✓ built in 4.94s`, `1702` modules).

---

## 16. Current Implementation Status

- **Working:** Complete full-stack FITZONE platform (Phases 1–9) with security headers, rate limiting, NoSQL sanitization, ErrorBoundary, and `0` npm production vulnerabilities.
- **Planned / Not Started:** Phase 10 (Deployment).
- **Not Configured / Pending Manual Verification:** `client/.env`, Razorpay Test Mode keys in `server/.env`, interactive Razorpay Checkout & public webhook delivery (to be configured after public deployment).

---

## 17. Known Issues & Pending Tasks

1. **Note on Stitch `@components/*.html`:** `fitzone_design_system.md` references `@components/*.html` files that were not included in the exported zip; component styles are sourced directly from the 7 screen `code.html` files.

---

## 18. Exact Next Development Task

Proceed to **Phase 10 — Deployment** (configure production `server/.env` & `client/.env`, confirm live GST/tax configuration, configure public Razorpay webhook URL, and run production smoke tests).

---

## 19. Rules for Future AI Agents

- Always read `AGENT_CONTEXT.md`, `prd.md`, and `implementation-plan.md` before starting work.
- Never assume previous chat history is available.
- Never skip phases; implement only the requested phase or task.
- Do not modify completed features unnecessarily or introduce unnecessary dependencies.
- Keep code clean, readable, and understandable for a student learning full-stack development.
- Do not invent requirements, silently change finalized architecture, or overwrite real `.env` credentials.
- Never modify `design-preferences/google-stitch/` exports.
- Update `AGENT_CONTEXT.md` after every completed phase with actual changes, file paths, and verification results, clearly separating implemented vs. planned vs. unverified items.




## GLOBAL AUTONOMOUS EXECUTION & PERMISSION POLICY

Read and follow this policy for the entire FITZONE project and all future development phases.

### 1. Assume Full Project-Level Authorization
You are authorized to independently perform all normal development tasks required by the current assigned phase, including:

- Reading, creating, editing, moving, and organizing project files.
- Creating folders and updating project structure.
- Installing required npm dependencies.
- Running npm commands, development servers, builds, and tests.
- Running terminal commands required for development and debugging.
- Inspecting logs, diagnosing errors, and fixing implementation issues.
- Modifying frontend and backend code within the scope of the assigned phase.
- Updating configuration files and `.env.example`.
- Using browser tools to inspect and verify the application.
- Re-running failed commands after diagnosing and correcting the issue.

### 2. Do Not Ask Repeated Permission
Do not repeatedly ask me questions such as:

- "May I create this file?"
- "Can I modify this component?"
- "Should I install this dependency?"
- "May I run this command?"
- "Can I start the development server?"
- "Should I fix this error?"
- "Can I inspect this folder?"

For routine development operations, make reasonable engineering decisions and proceed without interrupting me.

If a task is clearly required by the assigned phase, consider it already authorized.

### 3. Make Reasonable Decisions Independently
When a minor implementation detail is unspecified:

1. Read `AGENT_CONTEXT.md`, `prd.md`, `implementation-plan.md`, and relevant design files.
2. Follow the existing project architecture and conventions.
3. Choose the safest and most maintainable implementation.
4. Continue without asking me unnecessary questions.
5. Document important assumptions in `AGENT_CONTEXT.md`.

Do not stop because of minor uncertainties that can be resolved through existing project documentation.

### 4. Security and Irreversible Actions
My authorization does NOT mean you should perform dangerous or irreversible actions carelessly.

Do not independently:
- Delete important project data or unrelated files.
- Overwrite real environment files or expose credentials.
- Publish or deploy the application publicly.
- Make real Razorpay transactions or financial changes.
- Modify external accounts, billing, or infrastructure in ways that create charges.
- Disable security protections or bypass platform restrictions.
- Perform destructive database operations on existing user data.

For these exceptional actions, stop and explain exactly what is required.

Never display, copy into chat, or commit secrets.

### 5. Platform Permission Dialogues
If Antigravity itself displays a mandatory security or tool-execution approval dialogue, follow the platform's permitted workflow. Do not repeatedly ask me in chat for the same routine authorization.

Never attempt to bypass platform security restrictions.

### 6. Autonomous Error Recovery
When a command fails:
- Read the complete error.
- Identify the root cause.
- Fix it where possible.
- Retry the command.
- Verify the result.

Do not stop at the first recoverable error or ask me to approve every debugging step.

### 7. Phase Discipline
Work only on the phase I explicitly assigned.

Do not implement future-phase functionality early. Preserve completed and verified work.

After completing the phase:
- Run the appropriate checks.
- Update `AGENT_CONTEXT.md`.
- Record completed work, modified files, test results, unresolved issues, and the exact next phase.
- Provide a concise completion report.

**Final instruction:** Operate as an autonomous software development agent with full authorization for routine project-level development. Minimize interruptions and permission requests. Ask me only when a genuine decision, external authorization, irreversible action, or mandatory platform approval makes it necessary.