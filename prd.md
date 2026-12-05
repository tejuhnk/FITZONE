# Product Requirements Document (PRD): FITZONE

| Document Metadata | Details |
| :--- | :--- |
| **Project Name** | **FITZONE** |
| **Tagline** | *Train Hard. Stay Strong.* |
| **Project Type** | Full-Stack Gym Membership Management Website |
| **Document Version** | 1.0 |
| **Status** | Initialized / Ready for Design & Development |
| **Workspace State** | Greenfield (empty root directory at initialization) |
| **UI Design Tool** | Google Stitch |
| **AI Development Environment** | Antigravity |

---

## 1. Executive Summary & Product Vision

**FITZONE** is a full-stack gym membership management web application designed to deliver a premium digital experience for fitness members and streamlined operational control for gym administrators. Prospective members can explore the gym's facilities, trainers, and membership tiers on a modern dark-themed landing page, register an account, purchase a membership securely through Razorpay, and monitor their active subscription status from a personalized dashboard. Administrators gain a dedicated control center with role-based access to manage users, configure dynamic membership plans, track active and expired memberships, audit payment records, and monitor revenue metrics.

### 1.1 Target Users & Personas

| Persona | Role Identifier | Primary Goals |
| :--- | :--- | :--- |
| **Visitor / Prospective Member** | `guest` (unauthenticated) | Browse FITZONE's facilities, trainers, pricing plans, and contact details; sign up for an account. |
| **Registered Member** | `member` (authenticated user) | Log in securely, purchase or renew a membership via Razorpay, view active plan dates, remaining days, and payment receipts/history. |
| **Gym Administrator** | `admin` (privileged authenticated user) | Authenticate into the Admin Dashboard, monitor KPIs (users, active/expired memberships, revenue), manage plans and dynamic pricing, inspect/manage member subscriptions, and audit payment logs. |

---

## 2. Technology Stack & Architecture Overview

| Layer | Technology | Role & Responsibility |
| :--- | :--- | :--- |
| **Frontend** | **React.js** | Single-Page Application (SPA) handling public landing views, authentication flows, protected member/admin dashboards, and Razorpay Checkout modal integration. |
| **Backend Runtime** | **Node.js** | Server-side JavaScript runtime executing API logic, authentication, payment verification, and database operations. |
| **Backend Framework** | **Express.js** | RESTful API routing, middleware pipeline (auth, RBAC, validation, error handling), and webhook endpoint processing. |
| **Database** | **MongoDB Atlas** | Cloud-hosted NoSQL document database storing Users, Plans, Orders/Payments, and Memberships collections. |
| **Payment Gateway** | **Razorpay** | Order creation, Checkout modal processing, cryptographic signature verification, and asynchronous webhook confirmation. |
| **UI Design** | **Google Stitch** | UI/UX wireframing, visual design system prototyping, and responsive layout design prior to frontend implementation. |
| **AI Development Environment** | **Antigravity** | AI-assisted planning, documentation, implementation workflow, and verification environment. |

### 2.1 High-Level Architectural Principles

1. **Server-Authoritative Pricing & Activation:** Membership prices are always fetched from the `Plans` collection on the backend when creating a Razorpay order; client-submitted prices are never trusted. Memberships are activated strictly after verified payment confirmation (via backend signature verification or confirmed webhook).
2. **Idempotent Payment Processing:** Duplicate callbacks or repeated webhook deliveries for the same Razorpay payment/order must not create duplicate memberships or double-process transactions.
3. **Stateless Token Authentication with Role-Based Access Control (RBAC):** All protected endpoints validate signed JSON Web Tokens (JWT) and enforce `member` vs. `admin` permissions.

---

## 3. Design System & Brand Guidelines

The visual identity of FITZONE reflects strength, focus, and modern athletic professionalism using a high-contrast dark palette.

| Token / Attribute | Specification | Usage Guidelines |
| :--- | :--- | :--- |
| **Brand Name** | **FITZONE** | Header wordmark, footer branding, page titles, receipts, and dashboard headers. |
| **Tagline** | *Train Hard. Stay Strong.* | Hero banner subtitle, auth screen motif, and marketing callouts. |
| **Primary Background** | `#101010` | Main page canvas, global body background, primary section containers. |
| **Secondary Background** | `#1C1C1C` | Elevated cards (pricing plans, trainer cards, dashboard KPI tiles, forms, modals, navigation bars). |
| **Accent Color** | `#FF6B35` | Primary CTA buttons ("Join Now", "Purchase Plan"), active navigation indicators, highlights, badges, progress indicators, hover states. |
| **Text Color** | `#FFFFFF` (White) | Primary headings, body copy, and high-contrast labels. Secondary muted grays (e.g., `#A0A0A0`–`#B3B3B3`) may support metadata while preserving WCAG AA contrast. |
| **Visual Style** | Premium, modern, responsive | Clean grid layouts, bold athletic typography, subtle borders/shadows on `#1C1C1C` surfaces, mobile-first responsiveness across desktop, tablet, and mobile viewports. |

---

## 4. Scope Separation: MVP vs. Future Enhancements

### 4.1 Minimum Viable Product (MVP Scope)

The MVP encompasses all core capabilities required to launch FITZONE as a fully functional gym membership website:

- **Authentication & Access Control:** User registration, login, logout, password hashing, JWT authentication, and protected frontend/backend routes for members and admins.
- **Public Landing Homepage:** Hero section with branding/tagline, About section, Gym Facilities showcase, Trainers showcase, Dynamic Membership Plans display, and Contact Information section.
- **Membership Plans & Lifecycle:** Support for Monthly (1 Month), Half-Yearly (6 Months), and Annual (12 Months) plans with admin-configurable dynamic pricing, purchase flow, backend-verified activation, expiry tracking, and user membership history.
- **Razorpay Payment Integration:** Backend order creation, frontend Razorpay Checkout modal, backend HMAC signature verification, failed/cancelled payment handling, Razorpay webhook verification, duplicate payment prevention (idempotency), and payment-gated membership activation.
- **User Dashboard:** Personalized welcome header, user profile view/edit basics, active membership summary (plan name, start date, expiry date, remaining days), membership history, and payment history.
- **Admin Dashboard:** Admin login/authorization, summary statistics (total registered users, active memberships, expired memberships, total revenue), user management, membership plan management (CRUD + pricing updates), membership management (view/status updates), and payment records inspection.

### 4.2 Future Enhancements (Post-MVP Roadmap)

Features explicitly deferred beyond MVP to keep initial delivery focused and reliable:

- **Automated Renewal Reminders & Notifications:** Email, SMS, or WhatsApp reminders before membership expiry and automated payment receipt PDFs.
- **Recurring Auto-Pay Subscriptions:** Razorpay Subscriptions API for automatic monthly/annual billing cycles.
- **Class Scheduling & Trainer Booking:** Slot reservations for group classes (HIIT, Yoga, CrossFit) and 1-on-1 personal training sessions.
- **QR Code / Biometric Check-In:** Digital member pass with QR scanning at the gym reception for attendance tracking.
- **Promo Codes & Referral Discounts:** Coupon engine and referral reward credits during checkout.
- **Workout & Nutrition Tracking:** Member fitness logs, BMI/body-composition tracking, and trainer-assigned workout plans.
- **Multi-Branch Support:** Location-specific plans, capacity limits, and branch-scoped admin analytics.
- **Refund Automation:** Self-service or admin-triggered Razorpay refunds directly from the Admin Dashboard.

---

## 5. Functional Requirements

### 5.1 User Authentication (`FR-AUTH`)

| ID | Requirement | Details |
| :--- | :--- | :--- |
| `FR-AUTH-01` | **User Registration** | New users can register using full name, email address, phone number, and password. Email must be unique. |
| `FR-AUTH-02` | **Secure Password Hashing** | Passwords must be hashed using a strong adaptive hashing algorithm (e.g., `bcrypt` with cost factor >= 10) before storage; plaintext passwords are never logged or stored. |
| `FR-AUTH-03` | **User Login** | Registered users and admins authenticate with email and password to receive a signed JWT and basic user profile metadata. |
| `FR-AUTH-04` | **User Logout** | Users can log out cleanly from the UI, clearing client-side authentication state/tokens (and invalidating HTTP-only cookies if cookie transport is used). |
| `FR-AUTH-05` | **JWT Authentication** | Protected API requests must include a valid, non-expired JWT. Expired or tampered tokens must be rejected with `401 Unauthorized`. |
| `FR-AUTH-06` | **Protected Routes** | Frontend routes for `/dashboard` and `/admin` must block unauthenticated access and redirect to login; `/admin` routes must additionally verify `role === 'admin'`. |

### 5.2 Homepage (`FR-HOME`)

| ID | Requirement | Details |
| :--- | :--- | :--- |
| `FR-HOME-01` | **Premium Landing Experience** | Display FITZONE hero section featuring the brand name, tagline (*Train Hard. Stay Strong.*), high-impact visuals, and primary CTAs linking to Membership Plans and Registration. |
| `FR-HOME-02` | **About Section** | Present FITZONE's mission, training philosophy, and value proposition. |
| `FR-HOME-03` | **Gym Facilities** | Showcase core gym zones and amenities (e.g., Strength Zone, Cardio Studio, Functional Training Area, Locker & Shower Suites). |
| `FR-HOME-04` | **Trainers Section** | Display certified trainer profiles with photo, name, specialization, and experience summary. |
| `FR-HOME-05` | **Dynamic Membership Plans** | Fetch active plans dynamically from the backend API (Monthly, Half-Yearly, Annual) displaying current pricing, duration, feature list, and a purchase CTA. |
| `FR-HOME-06` | **Contact Information** | Provide gym address, operating hours, phone number, email address, and location/social links. |

### 5.3 Membership Management (`FR-MEM`)

| ID | Requirement | Details |
| :--- | :--- | :--- |
| `FR-MEM-01` | **Standard Plan Tiers** | System must support three core plan durations: **Monthly (1 Month / 30 days)**, **Half-Yearly (6 Months / 180 days)**, and **Annual (12 Months / 365 days)** (or calendar-month equivalents consistently enforced on the backend). |
| `FR-MEM-02` | **Dynamic Pricing** | Plan prices, descriptions, benefits, and active/inactive availability are stored in MongoDB and reflected immediately on the Homepage and Checkout without code redeployment. |
| `FR-MEM-03` | **Membership Purchase** | Authenticated users can select an active plan and initiate checkout. Unauthenticated users clicking a plan CTA are prompted to log in or register first, then returned to checkout. |
| `FR-MEM-04` | **Payment-Gated Activation** | A membership record transitions to `active` **only** after backend payment confirmation. Start date is set upon activation (or chained cleanly if extending an existing active plan per business policy), and expiry date is calculated server-side from plan duration. |
| `FR-MEM-05` | **Expiry Tracking** | The system accurately tracks `startDate` and `endDate` (expiry date) and identifies memberships as `expired` once the current UTC timestamp exceeds `endDate`. |
| `FR-MEM-06` | **Membership History** | Every purchased membership (active, expired, or cancelled) is retained in the `Memberships` collection so users and admins can view complete subscription history. |

### 5.4 Razorpay Payment Integration (`FR-PAY`)

| ID | Requirement | Details |
| :--- | :--- | :--- |
| `FR-PAY-01` | **Backend Order Creation** | Backend validates the selected `planId`, reads the authoritative price from MongoDB, creates an order via Razorpay Orders API (amount in paise for INR), persists a `created`/`pending` record in `Orders / Payments`, and returns `orderId`, `amount`, `currency`, and public Razorpay `keyId` to the frontend. |
| `FR-PAY-02` | **Frontend Checkout Launch** | Frontend loads Razorpay Checkout script and opens the payment modal pre-populated with `orderId`, FITZONE branding (`#FF6B35` theme color), and user contact details. |
| `FR-PAY-03` | **Backend Signature Verification** | Upon checkout success callback, frontend submits `razorpay_order_id`, `razorpay_payment_id`, and `razorpay_signature` to the backend. Backend computes `HMAC-SHA256(razorpay_order_id + "|" + razorpay_payment_id, RAZORPAY_KEY_SECRET)` using timing-safe comparison. |
| `FR-PAY-04` | **Success & Failure Handling** | Successful verification updates the order status to `paid`, records `razorpay_payment_id`, activates the membership, and displays confirmation. Failed or dismissed payments update order status to `failed` (when failure event is received) without activating any membership and surface a clear retry option. |
| `FR-PAY-05` | **Webhook Verification** | Backend exposes a dedicated Razorpay webhook endpoint verifying `X-Razorpay-Signature` against the raw request body using `RAZORPAY_WEBHOOK_SECRET`. Handles asynchronous events such as `payment.captured` and `payment.failed`, ensuring membership activation even if the user closes their browser after paying. |
| `FR-PAY-06` | **Duplicate Payment Prevention** | Order verification and webhook handlers must be strictly idempotent: if an order is already marked `paid` (or a `razorpay_payment_id` has already been processed), subsequent verification or webhook calls must return success/acknowledged without creating a second membership or double-crediting. |
| `FR-PAY-07` | **Strict Activation Rule** | No membership may ever be created or marked `active` from frontend input alone or while an order remains in `created` or `failed` state. |

### 5.5 User Dashboard (`FR-USER`)

| ID | Requirement | Details |
| :--- | :--- | :--- |
| `FR-USER-01` | **Welcome Message** | Display a personalized greeting featuring the logged-in member's name and current account status. |
| `FR-USER-02` | **User Profile** | Display member details (name, email, phone, account creation date) and allow updating editable profile fields (e.g., name, phone). |
| `FR-USER-03` | **Current Membership Overview** | Display the member's active plan name, status badge (`Active`, `Expired`, or `No Active Plan`), and quick CTA to purchase/renew when inactive or near expiry. |
| `FR-USER-04` | **Start Date, Expiry Date & Remaining Days** | Clearly display formatted `startDate`, `endDate`, and dynamically calculated `remainingDays` (`max(0, ceil((endDate - now) / 1 day))`). |
| `FR-USER-05` | **Membership & Payment History** | Display a chronological table/list of past and current memberships and payment transactions (Order ID, Payment ID, Plan, Amount, Status, Date). |

### 5.6 Admin Dashboard (`FR-ADMIN`)

| ID | Requirement | Details |
| :--- | :--- | :--- |
| `FR-ADMIN-01` | **Admin Authentication & Authorization** | Only users with `role: 'admin'` can access Admin UI routes and `/api/admin/*` endpoints. Non-admin authenticated requests receive `403 Forbidden`. |
| `FR-ADMIN-02` | **KPI & Revenue Statistics** | Display real-time summary metrics: Total Registered Users, Active Memberships count, Expired Memberships count, and Total Revenue (aggregated from confirmed `paid` orders, with optional monthly/period breakdown). |
| `FR-ADMIN-03` | **Manage Users** | View paginated/searchable list of registered users, inspect user details and membership status, and toggle account status (`active`/`suspended`) or role where authorized. |
| `FR-ADMIN-04` | **Manage Membership Plans** | Create, view, edit (including dynamic pricing, duration, features), and enable/disable (`isActive`) membership plans. Disabling a plan hides it from new purchases without breaking historical memberships/orders. |
| `FR-ADMIN-05` | **Manage Memberships** | View all user memberships filtered by status (`active`, `expired`, `cancelled`), inspect start/expiry dates, and perform administrative adjustments (e.g., manual status update or extension with audit notes). |
| `FR-ADMIN-06` | **View Payment Records** | View full payment audit logs with Razorpay Order ID, Payment ID, user email, plan purchased, amount, currency, payment status (`created`, `paid`, `failed`), verification source (`verify_api` / `webhook`), and timestamps. |

---

## 6. Non-Functional Requirements

| Category | ID | Requirement |
| :--- | :--- | :--- |
| **Performance** | `NFR-PERF-01` | Public homepage and API reads (e.g., `/api/plans`) should respond in < 300ms under normal load; frontend initial First Contentful Paint (FCP) targeted under 2.0 seconds. |
| **Performance** | `NFR-PERF-02` | Database queries for user lookups, active memberships, payment deduplication, and admin aggregations must be backed by appropriate MongoDB indexes. |
| **Responsiveness** | `NFR-UI-01` | Fully responsive layout supporting mobile (`>= 360px`), tablet (`>= 768px`), and desktop (`>= 1024px`) screens with zero horizontal overflow. |
| **Reliability** | `NFR-REL-01` | Webhook + synchronous verification dual-path guarantees zero lost paid memberships even if client connectivity drops immediately after Razorpay Checkout. |
| **Availability** | `NFR-REL-02` | Backend statelessness enables horizontal scaling; MongoDB Atlas provides automated backups and replica-set high availability. |
| **Maintainability** | `NFR-MNT-01` | Modular folder separation on both frontend (components, pages, services, context/hooks) and backend (routes, controllers, services, models, middlewares). |
| **Observability** | `NFR-OBS-01` | Structured server logging for auth events, order creation, signature failures, webhook deliveries, and unhandled errors (excluding secrets and passwords). |
| **Data Integrity** | `NFR-DAT-01` | All monetary amounts stored as integer minor units (paise) or strictly validated numeric INR values with currency code (`INR`), avoiding floating-point drift during revenue aggregation. |

---

## 7. Security Requirements

| ID | Security Control | Implementation Requirement |
| :--- | :--- | :--- |
| `SEC-01` | **Password Security** | Hash passwords with `bcrypt` (minimum 10–12 salt rounds). Enforce minimum password complexity (e.g., >= 8 characters) and never return `passwordHash` in any API response. |
| `SEC-02` | **JWT Security** | Sign JWTs using a strong `JWT_SECRET` from environment variables with explicit expiration (e.g., `7d` or short-lived access token). Reject `none` algorithm and malformed tokens. |
| `SEC-03` | **Role-Based Access Control (RBAC)** | Enforce `requireAuth` and `requireAdmin` middleware on all privileged endpoints; never rely solely on frontend route hiding. |
| `SEC-04` | **Payment Signature & Webhook Verification** | Validate Razorpay Checkout signatures and webhook payloads using `crypto.createHmac('sha256', ...)` and `crypto.timingSafeEqual`. Webhook route must read raw unparsed request body for accurate HMAC computation. |
| `SEC-05` | **Server-Side Price Authority & Idempotency** | Ignore any price/duration fields sent from client during checkout; compute from DB plan. Enforce unique index on `razorpayOrderId` and `razorpayPaymentId` (sparse/partial) and atomic status transition (`created -> paid`) to block replay/duplicate attacks. |
| `SEC-06` | **Input Validation & Sanitization** | Validate all request bodies, query params, and MongoDB ObjectIds; reject unexpected fields and sanitize inputs to prevent NoSQL injection (`$gt`, `$ne` operator injection) and XSS. |
| `SEC-07` | **HTTP Security Headers & CORS** | Apply `helmet` security headers and configure strict `CORS` allowlist restricted to the deployed FITZONE frontend origin(s). |
| `SEC-08` | **Rate Limiting** | Apply rate limiting to authentication endpoints (`/api/auth/login`, `/api/auth/register`) and payment order creation endpoints to mitigate brute-force and abuse. |
| `SEC-09` | **Secrets Management** | Store `MONGODB_URI`, `JWT_SECRET`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET` exclusively in server environment variables; never expose secrets in frontend bundles or version control. |

---

## 8. Database Schema Descriptions (MongoDB Atlas)

The database comprises four core collections designed for relational integrity, fast dashboard queries, and payment auditability.

### 8.1 `users` Collection

Stores registered members and administrators.

| Field | Type | Constraints / Default | Description |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Primary Key | Unique user identifier. |
| `name` | `String` | Required, trimmed, 2–100 chars | Full name of the user. |
| `email` | `String` | Required, Unique, Lowercase | Login email address. |
| `phone` | `String` | Required, trimmed | Contact phone number (used for Razorpay prefill and communication). |
| `passwordHash` | `String` | Required, `select: false` | Bcrypt-hashed password. |
| `role` | `String` | Enum: `['member', 'admin']`, Default: `'member'` | Authorization role. |
| `isActive` | `Boolean` | Default: `true` | Enables soft suspension of an account by admin without deleting history. |
| `createdAt` | `Date` | Auto-managed | Account registration timestamp. |
| `updatedAt` | `Date` | Auto-managed | Last profile update timestamp. |

**Recommended Indexes:** Unique index on `{ email: 1 }`; index on `{ role: 1, createdAt: -1 }`.

---

### 8.2 `plans` Collection

Stores gym membership tiers and supports dynamic pricing and feature updates.

| Field | Type | Constraints / Default | Description |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Primary Key | Unique plan identifier. |
| `name` | `String` | Required, Unique | Plan display name (e.g., `"Monthly"`, `"Half-Yearly"`, `"Annual"`). |
| `slug` | `String` | Required, Unique, Lowercase | URL/code identifier (`"monthly"`, `"half-yearly"`, `"annual"`). |
| `durationMonths` | `Number` | Required (`1`, `6`, `12`) | Nominal duration in months. |
| `durationDays` | `Number` | Required (e.g., `30`, `180`, `365`) | Exact number of days added upon activation for deterministic expiry calculation. |
| `price` | `Number` | Required, min `1` | Plan price in INR (e.g., `1499`). |
| `currency` | `String` | Default: `'INR'` | ISO currency code. |
| `description` | `String` | Required | Short summary shown on plan card. |
| `features` | `Array<String>` | Default: `[]` | Bullet list of included benefits (e.g., `"Full Gym Access"`, `"Locker Facility"`). |
| `isPopular` | `Boolean` | Default: `false` | Optional highlight badge on pricing section. |
| `isActive` | `Boolean` | Default: `true` | Controls visibility for new purchases. |
| `createdAt` | `Date` | Auto-managed | Creation timestamp. |
| `updatedAt` | `Date` | Auto-managed | Last pricing/detail modification timestamp. |

**Recommended Indexes:** Unique index on `{ slug: 1 }`; index on `{ isActive: 1, durationMonths: 1 }`.

---

### 8.3 `orders_payments` Collection (Orders / Payments)

Tracks every Razorpay order lifecycle, payment verification attempt, and webhook reconciliation.

| Field | Type | Constraints / Default | Description |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Primary Key | Internal order/payment record ID. |
| `userId` | `ObjectId` | Ref: `users`, Required | Purchasing user. |
| `planId` | `ObjectId` | Ref: `plans`, Required | Selected membership plan at time of order. |
| `planSnapshot` | `Object` | Required (`{ name, durationDays, price }`) | Immutable snapshot of plan name/price at purchase time so future price changes do not alter historical receipts. |
| `razorpayOrderId` | `String` | Required, Unique | Order ID returned by Razorpay Orders API. |
| `razorpayPaymentId` | `String` | Nullable, Unique (sparse) | Payment ID returned by Razorpay upon payment attempt/capture. |
| `razorpaySignature` | `String` | Nullable | Signature received from Razorpay Checkout callback. |
| `amount` | `Number` | Required | Authoritative amount in minor units (paise, e.g., `149900`) or INR with clear convention (recommended: integer paise matching Razorpay API). |
| `currency` | `String` | Default: `'INR'` | Currency code. |
| `status` | `String` | Enum: `['created', 'paid', 'failed']`, Default: `'created'` | Payment lifecycle status. |
| `verifiedVia` | `String` | Enum: `['verify_api', 'webhook', null]`, Default: `null` | Audit trail showing which mechanism confirmed payment first. |
| `failureReason` | `String` | Nullable | Error description if payment failed. |
| `paidAt` | `Date` | Nullable | Timestamp when payment was confirmed. |
| `createdAt` | `Date` | Auto-managed | Order creation timestamp. |
| `updatedAt` | `Date` | Auto-managed | Last update timestamp. |

**Recommended Indexes:** Unique index on `{ razorpayOrderId: 1 }`; sparse unique index on `{ razorpayPaymentId: 1 }`; compound index on `{ userId: 1, createdAt: -1 }`; index on `{ status: 1, paidAt: -1 }`.

---

### 8.4 `memberships` Collection

Tracks activated, expired, and historical user memberships linked to confirmed payments.

| Field | Type | Constraints / Default | Description |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Primary Key | Unique membership record ID. |
| `userId` | `ObjectId` | Ref: `users`, Required | Member owning the subscription. |
| `planId` | `ObjectId` | Ref: `plans`, Required | Referenced plan. |
| `orderId` | `ObjectId` | Ref: `orders_payments`, Required, Unique | Confirmed payment order that created this membership (enforces 1-to-1 idempotency per paid order). |
| `planName` | `String` | Required | Snapshot of plan name (e.g., `"Annual"`). |
| `startDate` | `Date` | Required | Membership activation timestamp (UTC). |
| `endDate` | `Date` | Required | Membership expiration timestamp (UTC). |
| `status` | `String` | Enum: `['active', 'expired', 'cancelled']`, Default: `'active'` | Subscription state. Note: runtime queries also evaluate `endDate > now` so expired memberships are never treated as active even before a sweep runs. |
| `notes` | `String` | Nullable | Optional admin notes for manual adjustments. |
| `createdAt` | `Date` | Auto-managed | Creation timestamp. |
| `updatedAt` | `Date` | Auto-managed | Last update timestamp. |

**Recommended Indexes:** Unique index on `{ orderId: 1 }`; compound index on `{ userId: 1, status: 1, endDate: -1 }`; index on `{ status: 1, endDate: 1 }`.

### 8.5 Entity Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ ORDERS_PAYMENTS : places
    USERS ||--o{ MEMBERSHIPS : owns
    PLANS ||--o{ ORDERS_PAYMENTS : referenced_in
    PLANS ||--o{ MEMBERSHIPS : defines
    ORDERS_PAYMENTS ||--o| MEMBERSHIPS : activates
```

---

## 9. Backend API Endpoint Specifications

All API endpoints live under `/api` and return JSON responses using a consistent envelope format (e.g., `{ success: boolean, message: string, data?: object, error?: object }`).

### 9.1 Authentication APIs (`/api/auth`)

| Method | Endpoint | Access | Request Body / Headers | Response & Status Codes |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | `{ name, email, phone, password }` | `201 Created`: User profile (excluding `passwordHash`) + JWT token.<br>`400`: Validation error.<br>`409`: Email already exists. |
| `POST` | `/api/auth/login` | Public | `{ email, password }` | `200 OK`: User profile (`id, name, email, phone, role`) + JWT token.<br>`401`: Invalid credentials.<br>`403`: Account suspended. |
| `POST` | `/api/auth/logout` | Authenticated | `Authorization: Bearer <token>` | `200 OK`: Confirmation message (clears auth cookie if applicable). |
| `GET` | `/api/auth/me` | Authenticated | `Authorization: Bearer <token>` | `200 OK`: Current user profile.<br>`401`: Missing/invalid/expired token. |
| `PATCH` | `/api/auth/me` | Authenticated | `{ name?, phone? }` | `200 OK`: Updated user profile.<br>`400`: Validation error. |

### 9.2 Membership Plan APIs (`/api/plans`)

| Method | Endpoint | Access | Request Body / Params | Response & Status Codes |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/plans` | Public | Optional query `?includeInactive=false` | `200 OK`: Array of active membership plans sorted by duration (`Monthly`, `Half-Yearly`, `Annual`). |
| `GET` | `/api/plans/:id` | Public | URL param `id` (ObjectId or slug) | `200 OK`: Single plan object.<br>`404`: Plan not found. |

*(Admin plan creation, updates, and activation toggling are specified under Admin APIs in Section 9.5.)*

### 9.3 Payment APIs (`/api/payments`)

| Method | Endpoint | Access | Request Body / Headers | Response & Status Codes |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/payments/create-order` | Authenticated (`member` / `admin`) | `{ planId }` | `201 Created`: `{ orderId, razorpayOrderId, amount, currency, keyId, plan, userPrefill }`.<br>`400`/`404`: Invalid or inactive plan. |
| `POST` | `/api/payments/verify` | Authenticated | `{ razorpay_order_id, razorpay_payment_id, razorpay_signature }` | `200 OK`: `{ paymentStatus: 'paid', membership, alreadyProcessed }`.<br>`400`: Invalid signature or malformed payload.<br>`404`: Order not found or does not belong to user. |
| `POST` | `/api/payments/failure` | Authenticated | `{ razorpay_order_id, reason? }` | `200 OK`: Marks `created` order as `failed` (does not downgrade an already `paid` order). |
| `POST` | `/api/payments/webhook` | Public (Razorpay Signed) | Raw JSON body + Header `X-Razorpay-Signature` | `200 OK`: `{ received: true }` after HMAC verification & idempotent processing.<br>`400`: Invalid webhook signature. |
| `GET` | `/api/payments/my-history` | Authenticated | Query `?page=1&limit=10` | `200 OK`: Paginated list of current user's orders/payments. |

### 9.4 Membership APIs (`/api/memberships`)

| Method | Endpoint | Access | Request Body / Params | Response & Status Codes |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/memberships/current` | Authenticated | `Authorization: Bearer <token>` | `200 OK`: Active membership object including computed `remainingDays` and `isExpired`, or `null` if no active membership exists. |
| `GET` | `/api/memberships/history` | Authenticated | Query `?page=1&limit=10` | `200 OK`: Chronological list of all user memberships (active, expired, cancelled). |

### 9.5 Admin APIs (`/api/admin`)

All endpoints require `Authorization: Bearer <token>` and `role === 'admin'` (`401` if unauthenticated, `403` if non-admin).

| Method | Endpoint | Access | Request Body / Query | Response & Status Codes |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/stats` | Admin | Optional date range params | `200 OK`: `{ totalUsers, activeMemberships, expiredMemberships, totalRevenue, monthlyRevenue }`. |
| `GET` | `/api/admin/users` | Admin | `?search=&page=1&limit=20` | `200 OK`: Paginated users list with summary membership status. |
| `PATCH` | `/api/admin/users/:id` | Admin | `{ isActive?, role? }` | `200 OK`: Updated user record (guards against admin self-demotion/self-lockout). |
| `GET` | `/api/admin/plans` | Admin | None | `200 OK`: All plans (including inactive plans). |
| `POST` | `/api/admin/plans` | Admin | `{ name, slug, durationMonths, durationDays, price, description, features, isPopular, isActive }` | `201 Created`: Newly created plan.<br>`409`: Duplicate name/slug. |
| `PUT` | `/api/admin/plans/:id` | Admin | Updatable plan fields (including dynamic `price`, `features`, `isActive`) | `200 OK`: Updated plan.<br>`404`: Plan not found. |
| `DELETE` | `/api/admin/plans/:id` | Admin | URL param `id` | `200 OK`: Soft-deactivates plan (`isActive: false`) if referenced by historical orders/memberships, preserving referential integrity. |
| `GET` | `/api/admin/memberships` | Admin | `?status=active\|expired\|cancelled&search=&page=1&limit=20` | `200 OK`: Paginated memberships populated with user & plan info. |
| `PATCH` | `/api/admin/memberships/:id` | Admin | `{ status?, endDate?, notes? }` | `200 OK`: Updated membership record. |
| `GET` | `/api/admin/payments` | Admin | `?status=created\|paid\|failed&page=1&limit=20` | `200 OK`: Paginated payment audit records populated with user & plan details. |

---

## 10. User Workflows & Payment Workflows

### 10.1 End-to-End Member Onboarding & Dashboard Flow

1. **Discovery:** Visitor lands on `/` (`FITZONE` homepage), views Hero, About, Facilities, Trainers, Dynamic Membership Plans (`1 Month`, `6 Months`, `12 Months`), and Contact Information.
2. **Plan Selection:** Visitor clicks **"Join Now"** on a plan card.
   - If unauthenticated: Redirected to `/register` or `/login` (preserving intended `planId` in navigation state/query).
   - If authenticated: Proceeds directly to Checkout confirmation.
3. **Registration / Login:** User submits registration form -> Backend hashes password, creates user with `role: 'member'`, returns JWT -> Frontend stores auth state and navigates to checkout or `/dashboard`.
4. **Dashboard Monitoring:** Member visits `/dashboard` -> Sees personalized welcome message, profile details, current active plan, start date, expiry date, remaining days countdown, and full payment/membership history.

### 10.2 Razorpay Payment & Membership Activation Workflow

```mermaid
sequenceDiagram
    actor User
    participant FE as React Frontend
    participant API as Express Backend
    participant DB as MongoDB Atlas
    participant RZP as Razorpay Gateway

    User->>FE: Clicks "Purchase Plan" (planId)
    FE->>API: POST /api/payments/create-order { planId }
    API->>DB: Fetch active Plan (authoritative price & durationDays)
    API->>RZP: Create Order (amount in paise, receipt, currency INR)
    RZP-->>API: Returns razorpayOrderId
    API->>DB: Save Orders_Payments { status: "created", planSnapshot }
    API-->>FE: Return { razorpayOrderId, amount, keyId }

    FE->>RZP: Open Razorpay Checkout Modal
    User->>RZP: Completes payment
    RZP-->>FE: Callback { razorpay_order_id, razorpay_payment_id, razorpay_signature }

    FE->>API: POST /api/payments/verify (payment payload)
    API->>API: Verify HMAC-SHA256 signature
    API->>DB: Atomic check/update Order ("created" -> "paid")
    alt Order not yet paid (first confirmation)
        API->>DB: Create Membership (startDate, endDate = start + durationDays, status: "active")
    else Order already paid (idempotent)
        API->>DB: Fetch existing Membership for orderId
    end
    API-->>FE: 200 OK { paymentStatus: "paid", membership }
    FE->>User: Show confirmation & redirect to /dashboard

    Note over RZP,API: Asynchronous Safety Net
    RZP->>API: POST /api/payments/webhook (payment.captured / payment.failed)
    API->>API: Verify X-Razorpay-Signature against raw body
    API->>DB: Idempotently reconcile Order & Membership
    API-->>RZP: 200 OK { received: true }
```

### 10.3 Payment Edge Cases & Business Rules

- **Membership Renewal / Extension Rule:** If a user purchases a new plan while already having an `active` membership (`endDate > now`), the new membership's `startDate` begins at the current active membership's `endDate` (stacking duration cleanly) or starts immediately if no active membership exists. *(This rule must be applied consistently in the shared backend activation service.)*
- **Checkout Modal Dismissed / Payment Failed:** If the user closes the modal before paying, the order remains in `created` state (no membership created). If Razorpay fires `payment.failed`, frontend calls `/api/payments/failure` (or webhook updates status to `failed`) and displays a retry prompt.
- **Browser Closed After Payment:** If the user's browser crashes before calling `/api/payments/verify`, Razorpay's `payment.captured` webhook hits `/api/payments/webhook`, verifies the signature, transitions the order to `paid`, and activates the membership automatically.
- **Duplicate Requests / Race Condition:** If both `/api/payments/verify` and `/api/payments/webhook` arrive simultaneously, an atomic `findOneAndUpdate` transitioning `status: 'created'` to `'paid'` combined with a unique index on `memberships.orderId` guarantees that only one membership is ever created.

### 10.4 Admin Management Workflow

1. Admin navigates to `/admin/login` (or standard `/login` with an admin account) and authenticates.
2. Backend verifies credentials and issues JWT containing `role: 'admin'`.
3. Admin lands on `/admin` Dashboard displaying KPI cards: Total Users, Active Memberships, Expired Memberships, and Total Revenue.
4. Admin can switch tabs/views to:
   - **Plans:** Adjust Monthly/Half-Yearly/Annual pricing dynamically or toggle plan availability.
   - **Users:** Search members, inspect accounts, or suspend/reactivate accounts.
   - **Memberships:** Filter active vs. expired memberships and inspect/adjust dates if needed.
   - **Payments:** Audit every Razorpay transaction (`created`, `paid`, `failed`) with Order/Payment IDs.

---

## 11. Acceptance Criteria

Each module is considered complete when all corresponding criteria pass verification:

### 11.1 Authentication & Routing
- [ ] User can register with valid details; duplicate email returns `409 Conflict` with clear feedback.
- [ ] Passwords in MongoDB `users` collection are stored strictly as bcrypt hashes.
- [ ] Valid login issues a signed JWT; invalid credentials return `401`.
- [ ] Logging out clears client session and blocks subsequent access to `/dashboard` and `/admin`.
- [ ] Accessing `/admin` or `/api/admin/*` as a `member` returns `403 Forbidden`.

### 11.2 Homepage & Design System
- [ ] Homepage renders all 6 required sections: Hero, About, Facilities, Trainers, Dynamic Membership Plans, and Contact Information.
- [ ] UI strictly adheres to `#101010` primary background, `#1C1C1C` secondary cards/surfaces, `#FF6B35` accent CTAs/highlights, and crisp white text.
- [ ] Pricing cards reflect live values from MongoDB `plans` collection; changing a plan price in Admin Dashboard updates the Homepage on next fetch.
- [ ] Layout adapts cleanly across mobile, tablet, and desktop breakpoints.

### 11.3 Razorpay Payment & Membership Activation
- [ ] Tampering with price or plan metadata on the client cannot alter the Razorpay order amount (server reads price from DB).
- [ ] Completing a Razorpay test-mode payment triggers backend signature verification and activates the exact purchased plan (`1`, `6`, or `12` months).
- [ ] Submitting an invalid or forged `razorpay_signature` fails with `400` and does **not** create/activate a membership.
- [ ] Failed or cancelled payments do **not** activate any membership.
- [ ] Replaying `/api/payments/verify` or receiving both `verify` and `webhook` for the same order activates only **one** membership and records only **one** paid order.
- [ ] Valid `payment.captured` webhook activates a paid membership even if `/api/payments/verify` was never called by the browser.

### 11.4 User Dashboard
- [ ] Displays personalized welcome message and user profile information.
- [ ] Accurately displays active plan name, start date, expiry date, and remaining days.
- [ ] Displays "Expired" or "No Active Plan" state when the user has no active subscription, along with a renewal CTA.
- [ ] Lists complete membership history and payment transaction history.

### 11.5 Admin Dashboard
- [ ] Accurately computes and displays Total Registered Users, Active Memberships, Expired Memberships, and Total Revenue from confirmed `paid` orders.
- [ ] Admin can list/search users and update user status.
- [ ] Admin can create, edit, dynamically re-price, and enable/disable membership plans.
- [ ] Admin can view and filter all memberships (active/expired) and inspect full Razorpay payment logs.

---

## 12. Development Phases

The project will be executed across 10 structured phases:

| Phase | Title | Key Deliverables & Activities |
| :--- | :--- | :--- |
| **Phase 1** | **Project Planning & UI Design (Google Stitch)** | Finalize PRD requirements, design system tokens (`#101010`, `#1C1C1C`, `#FF6B35`, White), and craft responsive wireframes/mockups for Homepage, Auth, User Dashboard, and Admin Dashboard in Google Stitch. |
| **Phase 2** | **React & Express Project Setup** | Initialize frontend (`client/`) React.js app and backend (`server/`) Node.js/Express.js structure, environment variable templates, linting, and base routing. |
| **Phase 3** | **MongoDB Atlas Connection** | Provision MongoDB Atlas cluster, configure connection pooling/error handling, and define schemas and indexes for `users`, `plans`, `orders_payments`, and `memberships`. |
| **Phase 4** | **Frontend Development** | Implement FITZONE theme/design system, responsive Homepage (Hero, About, Facilities, Trainers, Plans, Contact), Auth views, User Dashboard, and protected route wrappers. |
| **Phase 5** | **Backend Development** | Build Express middleware pipeline, error handler, validation layer, and modular REST API routers for auth, plans, payments, memberships, and admin. |
| **Phase 6** | **Authentication Integration** | Connect React auth context/forms to `/api/auth/*`, enforce JWT issuance/verification, bcrypt hashing, logout flow, and role-based route protection. |
| **Phase 7** | **Membership Management** | Seed/manage Monthly (1M), Half-Yearly (6M), and Annual (12M) plans; implement dynamic plan fetching, active/expiry date calculation, remaining days logic, and membership history views. |
| **Phase 8** | **Razorpay Payment Integration** | Integrate backend order creation, frontend Razorpay Checkout modal, backend HMAC signature verification, failure handling, raw-body webhook endpoint, idempotency guards, and payment-gated activation. |
| **Phase 9** | **Admin Dashboard** | Build Admin UI and wire `/api/admin/*` endpoints for KPI stats, revenue totals, user management, dynamic plan management, membership management, and payment record auditing. |
| **Phase 10** | **Testing & Deployment** | End-to-end verification (auth flows, Razorpay test cards, webhook replay/idempotency, expiry edge cases, responsive UI checks), security hardening, and production deployment of frontend, backend, and MongoDB Atlas. |

---

## 13. Environment Configuration Checklist (Reference Only)

Before Phase 2/3 implementation begins, the following environment variables will be required on the backend (and public-only equivalents on the frontend):

- **Backend:** `PORT`, `NODE_ENV`, `CLIENT_URL`, `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`
- **Frontend:** `VITE_API_BASE_URL` (or `REACT_APP_API_BASE_URL`), `VITE_RAZORPAY_KEY_ID` (or `REACT_APP_RAZORPAY_KEY_ID`)

*(Note: Never place `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `JWT_SECRET`, or `MONGODB_URI` in frontend environment variables.)*
