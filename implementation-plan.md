# Technical Implementation Plan: FITZONE

| Document Metadata | Details |
| :--- | :--- |
| **Project Name** | **FITZONE** (*Train Hard. Stay Strong.*) |
| **Document Purpose** | Senior Full-Stack Architecture & Technical Implementation Plan |
| **Source References** | [prd.md](./prd.md), [design-preferences/google-stitch/](./design-preferences/google-stitch/) |
| **Document Status** | Finalized & Ready for Phase 1 Execution |
| **Fixed Tech Stack** | React.js, React Router, Tailwind CSS, Axios, Node.js, Express.js, MongoDB Atlas, Mongoose, JWT + bcrypt + HTTP-only Cookies, Razorpay, Antigravity |

---

## 1. Project Requirements Analysis

Cross-referencing [prd.md](./prd.md) establishes the functional baseline, non-functional quality targets, access boundaries, and core operational workflows for FITZONE.

### 1.1 Functional Requirements Summary

| Module | Requirement IDs | Core Capabilities |
| :--- | :--- | :--- |
| **Authentication** | `FR-AUTH-01` – `06` | Registration (name, email, phone, password), `bcrypt` password hashing, login, logout, stateless JWT session via HTTP-only cookies, and protected Member/Admin routes. |
| **Homepage** | `FR-HOME-01` – `06` | Dark-themed gym landing page with Hero (*Train Hard. Stay Strong.*), About, Facilities, Trainers, Dynamic Membership Plans fetched from MongoDB, and Contact Information. |
| **Membership Management** | `FR-MEM-01` – `06` | Support for Monthly (`1 Month / 30 days`), Half-Yearly (`6 Months / 180 days`), and Annual (`12 Months / 365 days`) tiers; dynamic pricing from DB; payment-gated activation; UTC expiry tracking; full subscription history. |
| **Razorpay Payments** | `FR-PAY-01` – `07` | Backend order creation using DB-authoritative pricing; frontend Razorpay Checkout modal; backend HMAC-SHA256 signature verification; failure handling; raw-body webhook verification; strict idempotency; zero frontend-only activation. |
| **User Dashboard** | `FR-USER-01` – `05` | Personalized greeting, member profile view/update, current active membership card (`planName`, `startDate`, `endDate`, `remainingDays`, progress), membership history, and payment transaction history. |
| **Admin Dashboard** | `FR-ADMIN-01` – `06` | Admin-only RBAC, KPI & revenue analytics (total users, active memberships, expired memberships, revenue), user management, dynamic membership plan CRUD, membership record management, and payment audit logs. |

### 1.2 Non-Functional Requirements Summary

- **Performance (`NFR-PERF-01`, `02`):** Public API reads under 300ms; FCP < 2.0s; all frequent lookups (`email`, `userId`, `razorpayOrderId`, `status + endDate`) indexed in MongoDB Atlas.
- **Responsiveness (`NFR-UI-01`):** Mobile-first compatibility from `360px` through desktop (`1280px+`) with zero horizontal overflow.
- **Reliability & Data Integrity (`NFR-REL-01`, `02`, `NFR-DAT-01`):** Dual confirmation path (synchronous `/verify` + asynchronous `/webhook`); monetary totals persisted in integer paise (or strictly validated minor units) to avoid floating-point drift; stateless Express API backed by MongoDB Atlas replica sets.
- **Maintainability & Observability (`NFR-MNT-01`, `NFR-OBS-01`):** Clean layered separation (`routes -> controllers -> services -> models`) and structured, secret-free server logging for auth, orders, signatures, and webhooks.

### 1.3 User Roles & Permissions Matrix

| Capability / Resource | `guest` (Unauthenticated) | `member` (`role: 'member'`) | `admin` (`role: 'admin'`) |
| :--- | :---: | :---: | :---: |
| View Homepage, Plans & Contact Info | Yes | Yes | Yes |
| Register / Login | Yes | Redirected to Dashboard | Redirected to Admin |
| Logout & View/Edit Own Profile | No | Yes | Yes |
| Create Razorpay Order & Purchase Plan | No (Prompted to Login) | Yes | Yes (if testing/personal) |
| View Own Active Membership & Payment History | No | Yes | Yes |
| Access `/admin` UI & `/api/admin/*` | No (`401`) | No (`403 Forbidden`) | Yes |
| Manage Users (Search, Activate/Suspend) | No | No | Yes |
| Manage Plans (Create, Edit Price, Disable) | No | No | Yes |
| Manage Membership Records & Audit All Payments | No | No | Yes |

### 1.4 Main Application Modules & Workflows

1. **Public Discovery & Plan Selection Workflow:** Visitor browses `/` or `/plans` -> inspects live plan pricing -> clicks `Choose Plan` -> unauthenticated users are routed to `/login` or `/register` (preserving target `planId` in router state/query) -> authenticated users land on `/checkout/:planId`.
2. **Payment & Activation Workflow:** User reviews order summary -> clicks `Pay Now` -> backend creates Razorpay order -> Razorpay Checkout completes -> backend verifies signature (or receives webhook) -> order transitions atomically `created -> paid` -> membership activates -> user redirected to `/dashboard`.
3. **Member Self-Service Workflow:** Member logs in -> accesses `/dashboard` -> inspects remaining days, cycle progress, and payment receipts -> updates contact info on `/dashboard/profile` or renews plan.
4. **Admin Operations Workflow:** Admin logs in -> accesses `/admin` -> reviews KPIs, 6-month analytics, status distribution, and recent activity -> navigates sidebar tabs (`/admin/users`, `/admin/plans`, `/admin/memberships`, `/admin/payments`) to update pricing dynamically, suspend/activate accounts, adjust memberships, or audit Razorpay IDs.

---

## 2. UI/UX Reference Analysis (`design-preferences/google-stitch/`)

Inspecting all files in [design-preferences/google-stitch/](./design-preferences/google-stitch/) reveals [fitzone_design_system.md](./design-preferences/google-stitch/fitzone_design_system.md) and **7 complete HTML screen specifications**. The Stitch designs will be implemented faithfully as the primary visual source of truth with zero unsolicited redesigns.

### 2.1 Inventory of Exported Screens

| Stitch Directory / File | Target Screen | Key Visual Sections & Elements Observed |
| :--- | :--- | :--- |
| [fitzone_design_system.md](./design-preferences/google-stitch/fitzone_design_system.md) | Design System Spec | Exact color palette, typography scale (`Poppins`, `Inter`, `Source Code Pro`), `8px` spacing grid, border radii, motion durations, and component inventory notes. |
| [fitzone_homepage/code.html](./design-preferences/google-stitch/fitzone_homepage/code.html) | Public Landing Page | Sticky Navbar (brand mark, `Home`, `About`, `Membership`, `Contact`, `Login`, `Join Now`, mobile drawer), Hero (*BUILD YOUR STRONGEST SELF*, 3 value highlights), About (*MORE THAN JUST A GYM*, 3 cards), Facilities (4-column zone cards), Membership Preview (3 dynamic plan cards with `Annual` highlighted), Why Choose FITZONE (split 4-card grid), Testimonials (3 member cards), 4-column Footer. |
| [fitzone_membership_plans/code.html](./design-preferences/google-stitch/fitzone_membership_plans/code.html) | Dedicated Plans Page | Shared marketing Navbar & Footer, `CHOOSE YOUR MEMBERSHIP` header, 3-column equal-height pricing cards (`MONTHLY`, `HALF-YEARLY`, `ANNUAL` with `Best Value` badge), Razorpay trust/instant-activation banner. |
| [fitzone_registration/code.html](./design-preferences/google-stitch/fitzone_registration/code.html) | User Registration | 12-column split layout (`5` cols left hero visual with FITZONE branding & *START YOUR JOURNEY.* / `7` cols right `#1C1C1C` card): Full Name, Email, Phone, Password & Confirm Password (visibility toggles), Terms & Conditions checkbox, `Create Account` primary button, Login link. |
| [fitzone_login/code.html](./design-preferences/google-stitch/fitzone_login/code.html) | User / Admin Login | 12-column split layout (`6` cols left hero visual with *WELCOME BACK.* / `6` cols right `#1C1C1C` card): Icon-prefixed Email, Icon-prefixed Password with toggle, `Remember me` checkbox, `Forgot password?` link, `Login` button, Register link. |
| [fitzone_payment_checkout/code.html](./design-preferences/google-stitch/fitzone_payment_checkout/code.html) | Checkout Confirmation | Minimal Checkout Header (`Back to Plans`, FITZONE logo, `Secure Checkout` SSL badge), `COMPLETE YOUR MEMBERSHIP` heading, 2-column layout (`7` cols Selected Membership details, features, Price Breakdown / `5` cols Payment Summary, Member name, `Pay Now` CTA, Razorpay methods & PCI-DSS trust strip). |
| [fitzone_user_dashboard/code.html](./design-preferences/google-stitch/fitzone_user_dashboard/code.html) | Member Portal | Collapsible `256px` (`lg:w-64`) sidebar (`Overview`, `My Membership`, `Payment History`, `My Profile`, `Logout`) + Mobile Top Bar. Main panel: Welcome Header (`Member ID`, avatar, greeting, `Explore Membership Plans` CTA), 3 KPI cards (`Current Membership`, `Membership Status`, `Days Remaining`), `Membership Overview` card with `Cycle Progress` bar, `Recent Payments` table. |
| [fitzone_admin_dashboard/code.html](./design-preferences/google-stitch/fitzone_admin_dashboard/code.html) | Admin Console | Collapsible `288px` (`lg:w-72`) sidebar (`Dashboard`, `Users`, `Membership Plans`, `Membership Records`, `Payments`, `Logout`) + Mobile Top Bar. Main panel: Header (`Last synced`), 4 KPI cards (`Total Users`, `Active Memberships`, `Expired Memberships`, `Total Revenue`), 6-month `Membership Analytics` bar chart + `Status Distribution` progress bars, `Recent Registrations` & `Recent Transactions` tables. |

*(Note: `fitzone_design_system.md` references `@components/*.html` sticker-sheet files that were not bundled in the zip export; instead, all canonical component variants—such as `card-elevated`, `card-action`, `button-primary`, `button-secondary`, `button-icon`, `input-field-text`, `input-field-icon`, `input-field-password`, `badge-success`, and `table-standard`—are present directly in the 7 HTML screen files via `data-component-id` attributes.)*

### 2.2 Extracted Design System Tokens (Tailwind CSS Mapping)

All Stitch screens embed an identical `tailwind.config` theme extension that will be ported verbatim into the React app's `tailwind.config.js`:

- **Colors:** `primary` (`#FF6B35`), `on-primary` (`#101010`), `primary-hover` (`#F3632D`), `primary-container` (`#390C00`), `on-primary-container` (`#FFDBD0`), `surface` (`#101010`), `surface-container` (`#1C1C1C`), `surface-container-high` (`#262525`), `on-surface` (`#FFFFFF`), `on-surface-variant` (`#A1A1AA`), `outline` (`#333333`), `outline-variant` (`#262525`), plus semantic `success` (`#22C55E` / `#003915` / `#6BFF8F`), `warning` (`#F59E0B` / `#472A00` / `#FFDDB8`), and `error` (`#EF4444` / `#68000A` / `#FFDAD7`).
- **Typography & Icons:**
  - Display / Headlines: `Poppins` (`600`, `700`, `800`) with exact token sizes (`display-lg: 56px`, `display-md: 40px`, `headline-lg: 32px`, `headline-md: 24px`, `headline-sm: 20px` + `-mobile` scales).
  - UI / Body / Labels: `Inter` (`400`, `500`, `600`, `700`) with `tabular-nums` for metrics and currency (`₹`).
  - Monospace IDs: `Source Code Pro` (`500`, `mono-md: 13px`) for Razorpay transaction/order IDs.
  - Icons: `Material Symbols Outlined` loaded cleanly in `index.html` with fixed `1em` box sizing.
- **Elevation, Shape & Motion:** Flat tonal surfaces (`#101010` -> `#1C1C1C` -> `#262525`) with crisp `1px` `#333333` borders (accent `#FF6B35` border for highlighted Annual tier / checkout summary), radii (`4px` sm, `8px` inputs/buttons, `12px` cards, `9999px` badges), and `150ms`–`250ms` transitions respecting `prefers-reduced-motion`.

### 2.3 Reusable UI Components & Navigation Structure

- **Navigation Shells:**
  1. `MarketingNavbar` + `MarketingFooter` + `MobileDrawer` (used on `/` and `/plans`; dynamically swaps `Login`/`Join Now` buttons for `Dashboard`/`Admin` + `Logout` when authenticated).
  2. `SplitAuthLayout` (used on `/login` and `/register` with left visual hero panel and right centered `#1C1C1C` form card).
  3. `CheckoutHeader` (minimal distraction-free header on `/checkout/:planId`).
  4. `PortalSidebarLayout` (shared responsive sidebar + mobile top-bar pattern configured via nav items for Member Portal `w-64` and Admin Console `w-72`).
- **Reusable Components Identified:** `BrandLogo`, `Button` (`primary`, `secondary`, `icon`), `InputField` (`text`, `with-icon`, `password` with toggle), `PlanCard` (action card with `Best Value` highlight support), `StatCard` (elevated KPI card), `StatusBadge` (`active`, `expired`, `paid`, `failed`, `created`, `pending`), `DataTable` (responsive horizontal-scroll table with `Source Code Pro` IDs and pagination), `ProgressBar`, and `ConfirmModal` / `ToastAlert`.

### 2.4 Required Frontend Routes

| Route Path | Access | Screen / View | Stitch Reference |
| :--- | :--- | :--- | :--- |
| `/` | Public | FITZONE Homepage | `fitzone_homepage/code.html` |
| `/plans` | Public | Dedicated Membership Plans | `fitzone_membership_plans/code.html` |
| `/login` | Guest-only (redirects if logged in) | Member / Admin Sign In | `fitzone_login/code.html` |
| `/register` | Guest-only (redirects if logged in) | Create Member Account | `fitzone_registration/code.html` |
| `/checkout/:planId` | Protected (`member` / `admin`) | Order Summary & Razorpay Launch | `fitzone_payment_checkout/code.html` |
| `/dashboard` | Protected (`member` / `admin`) | Member Overview (KPIs, Active Plan, Recent Payments) | `fitzone_user_dashboard/code.html` |
| `/dashboard/membership` | Protected (`member` / `admin`) | Current Plan Details & Full Membership History | `fitzone_user_dashboard/code.html` |
| `/dashboard/payments` | Protected (`member` / `admin`) | Full Payment History & Transaction Details | `fitzone_user_dashboard/code.html` |
| `/dashboard/profile` | Protected (`member` / `admin`) | Profile View & Editable Details (`name`, `phone`) | `fitzone_user_dashboard/code.html` |
| `/admin` | Admin-only (`role === 'admin'`) | Admin Overview (4 KPIs, Analytics Chart, Status Dist., Recent Lists) | `fitzone_admin_dashboard/code.html` |
| `/admin/users` | Admin-only | User Directory, Search & Status Management | `fitzone_admin_dashboard/code.html` |
| `/admin/plans` | Admin-only | Dynamic Membership Plans CRUD & Pricing Editor | `fitzone_admin_dashboard/code.html` |
| `/admin/memberships` | Admin-only | All Membership Records Filter & Adjustment | `fitzone_admin_dashboard/code.html` |
| `/admin/payments` | Admin-only | Full Razorpay Payment Audit Log | `fitzone_admin_dashboard/code.html` |
| `*` | Public | 404 Not Found (styled in FITZONE dark theme) | — |

### 2.5 Visual Reference vs. PRD Alignment Decisions

1. **Trainers Section Included:** To fulfill `prd.md` (`FR-HOME-04`), a **Trainers section** will be included on the Homepage using the exact Google Stitch card styling (`#1C1C1C` surface, `1px` `#333333` border, `4/3` portrait container, `Poppins` heading, coach specialization & experience) consistent with the `Facilities` grid.
2. **Configurable Checkout Tax Breakdown:** `fitzone_payment_checkout/code.html` displays a tax breakdown (`Plan Price`, `GST`, `Activation Fee ₹0`, `Total Amount`). Tax calculation will be **server-configurable** (no hardcoded tax rate assumptions in payment math), displaying the backend-computed breakdown at checkout. Applicable tax settings must be confirmed prior to enabling live payments.
3. **Member ID & Initials Avatar:** Every registered user is assigned a unique `memberCode` (`FZ-XXXX`) displayed in the User Dashboard header, with user initials rendered inside a styled circular badge (`bg-primary-container text-primary`, matching Stitch Testimonials) as the default profile avatar.
4. **Local Stitch Assets:** Static visual assets referenced in the Stitch HTML exports (which use external `lh3.googleusercontent.com/aida/...` URLs) will be preserved locally inside `client/public/images/` or `client/src/assets/` wherever possible so assets never break in production.

---

## 3. Recommended Application Architecture

### 3.1 Fixed Technology Stack

| Layer | Fixed Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend** | **React.js**, **React Router**, **Tailwind CSS**, **Axios** | Component-driven SPA with declarative routing, Stitch-exact utility styling, and cookie-enabled HTTP client (`withCredentials: true`). |
| **Backend** | **Node.js**, **Express.js**, **REST APIs** | Layered REST service (`routes -> controllers -> services -> models`) with raw-body webhook support and strict middleware guards. |
| **Database** | **MongoDB Atlas**, **Mongoose** | Managed cloud document store with strict Mongoose schemas, schema-level validation, indexes, and atomic updates. |
| **Authentication** | **JWT**, **bcrypt**, **HTTP-only cookies** | Stateless signed JWTs transported exclusively via `HttpOnly` cookies (never `localStorage`), paired with `bcrypt`-hashed passwords. |
| **Payments** | **Razorpay** | Official Node SDK for order creation + browser Checkout.js + HMAC-SHA256 verification + webhook reconciliation. |
| **Environment** | **Antigravity** | AI-assisted architecture, implementation, and verification workflow. |

### 3.2 High-Level System Architecture

```mermaid
flowchart LR
    subgraph Client ["React.js SPA (Tailwind CSS + React Router + Axios)"]
        UI[Public & Portal Views]
        AUTH_CTX[AuthContext - Cookie Session]
        AX[Axios Client withCredentials=true]
    end

    subgraph Server ["Node.js + Express.js REST API"]
        MW[Security, CORS, Cookie Parser, Auth & RBAC Middleware]
        CTRL[Module Controllers]
        SVC[Domain Services: Auth, Plan, Payment, Membership, Admin]
        RAW[Raw-Body Parser for /api/payments/webhook]
    end

    subgraph External ["External Managed Services"]
        ATLAS[(MongoDB Atlas via Mongoose)]
        RZP[Razorpay Orders API, Checkout & Webhooks]
    end

    UI --> AUTH_CTX --> AX
    AX -->|HTTPS + HttpOnly Cookie| MW
    MW --> CTRL --> SVC
    SVC --> ATLAS
    SVC <-->|Order Create / Verify| RZP
    RZP -->|POST /api/payments/webhook| RAW --> SVC
```

### 3.3 Cookie, CORS & HTTPS Configuration (Local vs. Production)

Because authentication uses **JWTs inside HTTP-only cookies**, Axios must always send `withCredentials: true` and Express must configure `cors` with an explicit `origin` allowlist (never `*`) and `credentials: true`:

| Environment | Topology | Cookie Flags | CORS & Proxy Settings |
| :--- | :--- | :--- | :--- |
| **Local Development** | Frontend (`http://localhost:5173`) + Backend (`http://localhost:5000`) | `httpOnly: true`, `secure: false`, `sameSite: 'lax'`, `path: '/'` | `cors({ origin: 'http://localhost:5173', credentials: true })` |
| **Production (Same-Domain / Reverse Proxy — Recommended)** | Single domain serving SPA + `/api/*` proxy over HTTPS | `httpOnly: true`, `secure: true`, `sameSite: 'lax'`, `path: '/'` | `app.set('trust proxy', 1)`; explicit `CLIENT_URL` CORS allowlist + `credentials: true` |
| **Production (Cross-Domain)** | Separate frontend & backend HTTPS domains | `httpOnly: true`, `secure: true`, `sameSite: 'none'`, `path: '/'` | `app.set('trust proxy', 1)`; strict `CLIENT_URL` CORS allowlist + `credentials: true` + CSRF origin/header guard |

---

## 4. Frontend Implementation Plan

### 4.1 Frontend Folder Structure (`client/`)

- `client/index.html` — Loads Google Fonts (`Poppins`, `Inter`, `Source Code Pro`), `Material Symbols Outlined`, and Razorpay `checkout.js` (or dynamically loads `checkout.js` on checkout route).
- `client/tailwind.config.js` — Exact Stitch design tokens (`colors`, `fontFamily`, `fontSize`, `spacing`, `borderRadius`, `transitionDuration`).
- `client/src/`
  - `main.jsx` — App bootstrap, `BrowserRouter`, `AuthProvider`.
  - `App.jsx` — Top-level route definitions wrapping layouts and route guards.
  - `index.css` — Tailwind directives, `@layer base` `#101010` body defaults, `.material-symbols-outlined` sizing rule, `tabular-nums` utilities.
  - `api/`
    - `axiosClient.js` — Configured Axios instance (`baseURL`, `withCredentials: true`, global `401` session-expiry handler).
    - `authApi.js` — `register`, `login`, `logout`, `getMe`, `updateProfile`.
    - `planApi.js` — `getPublicPlans`, `getPlanById`.
    - `paymentApi.js` — `createOrder`, `verifyPayment`, `reportFailure`, `getMyPaymentHistory`.
    - `membershipApi.js` — `getCurrentMembership`, `getMembershipHistory`.
    - `adminApi.js` — `getStats`, `getUsers`, `updateUser`, `getAllPlans`, `createPlan`, `updatePlan`, `deletePlan`, `getMemberships`, `updateMembership`, `getPayments`.
  - `context/`
    - `AuthContext.jsx` — Holds `user`, `isAuthenticated`, `isLoading`, `login`, `register`, `logout`, `refreshUser`.
  - `hooks/`
    - `useAuth.js`, `useRazorpayCheckout.js` (encapsulates script loading, modal options, success/dismiss/failure callbacks).
  - `layouts/`
    - `MarketingLayout.jsx` (Navbar + `<Outlet />` + Footer)
    - `AuthLayout.jsx` (Split visual + form container)
    - `CheckoutLayout.jsx` (Minimal secure checkout header + `<Outlet />`)
    - `DashboardLayout.jsx` (Collapsible sidebar + mobile top bar parameterized for Member vs. Admin nav items)
  - `components/`
    - `common/` — `BrandLogo.jsx`, `Button.jsx`, `InputField.jsx`, `StatCard.jsx`, `StatusBadge.jsx`, `DataTable.jsx`, `Pagination.jsx`, `LoadingSpinner.jsx`, `EmptyState.jsx`, `AlertBanner.jsx`, `ConfirmModal.jsx`.
    - `home/` — `HeroSection.jsx`, `AboutSection.jsx`, `FacilitiesSection.jsx`, `TrainersSection.jsx`, `MembershipPreviewSection.jsx`, `WhyChooseSection.jsx`, `TestimonialsSection.jsx`.
    - `plans/` — `PlanCard.jsx`, `PlanComparisonGrid.jsx`.
    - `dashboard/` — `MembershipOverviewCard.jsx`, `CycleProgressBar.jsx`, `RecentPaymentsTable.jsx`.
    - `admin/` — `AnalyticsBarChart.jsx`, `StatusDistributionCard.jsx`, `PlanFormModal.jsx`, `MembershipEditModal.jsx`.
    - `routing/` — `ProtectedRoute.jsx`, `AdminRoute.jsx`, `GuestOnlyRoute.jsx`.
  - `pages/`
    - `public/` — `HomePage.jsx`, `PlansPage.jsx`, `NotFoundPage.jsx`.
    - `auth/` — `LoginPage.jsx`, `RegisterPage.jsx`.
    - `checkout/` — `CheckoutPage.jsx`.
    - `member/` — `MemberOverviewPage.jsx`, `MemberMembershipPage.jsx`, `MemberPaymentsPage.jsx`, `MemberProfilePage.jsx`.
    - `admin/` — `AdminDashboardPage.jsx`, `AdminUsersPage.jsx`, `AdminPlansPage.jsx`, `AdminMembershipsPage.jsx`, `AdminPaymentsPage.jsx`.
  - `utils/` — `formatCurrency.js` (`₹` INR formatting), `formatDate.js`, `validators.js`.

### 4.2 Routing, Protection & Auth State Management

- **Session Hydration on Boot:** Because JWT lives in an `HttpOnly` cookie inaccessible to JavaScript, `AuthContext` calls `GET /api/auth/me` once on application mount. While `isLoading === true`, route guards render a dark-themed loading skeleton (`#101010`) so protected routes do not flash or prematurely redirect.
- **Route Guards:**
  - `GuestOnlyRoute`: Redirects authenticated users away from `/login` and `/register` to `/admin` (if `role === 'admin'`) or `/dashboard` (if `role === 'member'`), unless a `redirectTo` checkout target exists.
  - `ProtectedRoute`: Requires `isAuthenticated === true`; otherwise redirects to `/login` passing `state={{ from: location.pathname }}`.
  - `AdminRoute`: Requires `isAuthenticated === true` AND `user.role === 'admin'`; authenticated non-admins are redirected to `/dashboard` with an authorization warning.
- **401 Interceptor:** Axios response interceptor detects `401` on non-`/auth/me` requests, clears `AuthContext` user state, and triggers clean navigation to `/login`.

### 4.3 Form Validation Strategy

- **Client-Side Validation:** Declarative per-field validators before submission matching Stitch form fields:
  - Registration: `name` (2–100 chars), `email` (RFC format), `phone` (valid 10-digit Indian mobile / E.164 pattern), `password` (>= 8 chars, complexity check), `confirmPassword` (must match `password`), `acceptedTerms` (required boolean).
  - Login: `email` (valid format), `password` (non-empty), optional `rememberMe` boolean. (`Forgot password?` is deferred outside MVP as a future enhancement; UI may either omit or display a support notice without password-reset APIs.)
  - Profile Edit & Admin Plan Editor: Required fields, numeric bounds (`price >= 1`, `durationDays >= 1`).
- **Inline Feedback:** Errors render directly below inputs using `error` (`#EF4444`) border & `#FFDAD7` text tokens; backend `400`/`409`/`422` validation payloads map cleanly to field-level or form-banner alerts.

---

## 5. Backend Implementation Plan

### 5.1 Backend Folder Structure (`server/`)

- `server/src/`
  - `server.js` — Environment validation, MongoDB Atlas connection bootstrap, HTTP server start, graceful shutdown (`SIGINT`/`SIGTERM`).
  - `app.js` — Express app setup: `helmet`, `cors` (allowlist + `credentials: true`), raw-body middleware mounted *before* `express.json()` specifically for `/api/payments/webhook`, `cookieParser`, `express-mongo-sanitize`, route mounting, 404 handler, global `errorHandler`.
  - `config/`
    - `env.js` — Centralized env loader & startup assertion for required secrets.
    - `db.js` — Mongoose connection manager with retry/event logging.
    - `razorpay.js` — Initialized Razorpay SDK client (`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`).
  - `models/` — `User.js`, `Plan.js`, `OrderPayment.js`, `Membership.js`.
  - `controllers/` — `authController.js`, `planController.js`, `paymentController.js`, `membershipController.js`, `adminController.js`.
  - `services/` — `authService.js`, `planService.js`, `paymentService.js`, `membershipService.js`, `adminService.js`.
  - `routes/` — `authRoutes.js`, `planRoutes.js`, `paymentRoutes.js`, `membershipRoutes.js`, `adminRoutes.js`.
  - `middlewares/` — `authMiddleware.js`, `roleMiddleware.js`, `validateMiddleware.js`, `rateLimitMiddleware.js`, `errorMiddleware.js`.
  - `validators/` — Request schemas for auth, profile, checkout order creation, verification, and admin CRUD.
  - `utils/` — `AppError.js`, `asyncHandler.js`, `cookieHelper.js`, `cryptoHelper.js` (HMAC-SHA256 + `timingSafeEqual`), `dateHelper.js`, `logger.js`.
  - `scripts/` — `seedPlans.js` (idempotent Monthly/Half-Yearly/Annual seed), `seedAdmin.js` (CLI-only initial admin setup).

### 5.2 Authentication & RBAC Architecture

- **Password Hashing:** `bcrypt` with cost factor `12` in Mongoose pre-save hook / `authService`. `passwordHash` carries `select: false` so queries omit it by default.
- **JWT & HTTP-Only Cookie Issuance:**
  - On `/api/auth/register` or `/api/auth/login`, backend signs a JWT containing minimal claims (`sub: user._id`, `role: user.role`) with `JWT_SECRET`. Standard sessions use a short expiration (e.g., `1d`); when `rememberMe: true` is selected on login, backend issues a longer session securely (e.g., `7d`–`30d` configurable via `JWT_REMEMBER_EXPIRES_IN`).
  - Cookie flags follow Section 3.3 (`httpOnly: true`, `secure: NODE_ENV === 'production'`, `sameSite: 'lax'` or `'none'` when cross-domain HTTPS, `path: '/'`, `maxAge` synchronized with the issued JWT expiration).
  - On `/api/auth/logout`, backend clears the cookie with matching flags (`clearCookie`).
- **Middleware Pipeline:**
  - `requireAuth`: Reads JWT from `req.cookies.fitzone_token`, verifies signature and expiry, loads active user from MongoDB (rejecting suspended `isActive: false` users with `403` and invalid/missing tokens with `401`), attaches `req.user`.
  - `requireAdmin`: Checks `req.user?.role === 'admin'`; otherwise passes `403 Forbidden` to `errorHandler`.

### 5.3 Error Handling, Validation & API Response Envelope

- **Validation Strategy:** Every route validates `req.body`, `req.params` (validating MongoDB `ObjectId` format before DB queries), and `req.query` via `validateMiddleware`, stripping unknown keys to block mass-assignment and NoSQL operator injection (`$gt`, `$ne`).
- **Centralized Error Handling:** Controllers wrap async calls with `asyncHandler` and throw typed `AppError(statusCode, code, message, details)`. Global `errorMiddleware` normalizes Mongoose `ValidationError`, duplicate key (`11000` -> `409 Conflict`), `CastError` (`400`), and JWT errors (`401`), hiding stack traces in production.
- **Standardized API Response Structure:**
  - **Success:** `{ "success": true, "message": "...", "data": { ... }, "meta": { "page": 1, "limit": 20, "total": 100 } }` (`meta` included on paginated endpoints).
  - **Error:** `{ "success": false, "message": "Human-readable summary", "error": { "code": "VALIDATION_ERROR", "details": [ ... ] } }`.

---

## 6. Database Architecture (MongoDB Atlas + Mongoose)

### 6.1 Collection Schemas, Validation & Indexes

#### 1. `users` (`User` Model)
| Field | Type & Validation | Notes & Constraints |
| :--- | :--- | :--- |
| `_id` | `ObjectId` | Auto-generated primary key. |
| `memberCode` | `String`, required, unique | Auto-generated unique ID in `FZ-XXXX` format (e.g., `FZ-1001`) assigned at registration via atomic sequence/collision-safe generator. |
| `name` | `String`, required, trimmed, `minlength: 2`, `maxlength: 100` | User full name. |
| `email` | `String`, required, unique, lowercase, trimmed, email regex | Primary login identifier. |
| `phone` | `String`, required, trimmed, phone format regex | Contact number + Razorpay Checkout prefill. |
| `passwordHash` | `String`, required, `select: false` | Bcrypt hash (cost 12). |
| `role` | `String`, enum `['member', 'admin']`, default `'member'` | RBAC role. |
| `isActive` | `Boolean`, default `true` | Soft account suspension toggle. |
| `createdAt` / `updatedAt` | `Date` | Mongoose `timestamps: true`. |
- **Indexes:** `{ email: 1 }` (unique), `{ memberCode: 1 }` (unique), `{ role: 1, createdAt: -1 }`, `{ isActive: 1 }`.

#### 2. `plans` (`Plan` Model)
| Field | Type & Validation | Notes & Constraints |
| :--- | :--- | :--- |
| `_id` | `ObjectId` | Auto-generated primary key. |
| `name` | `String`, required, unique, trimmed | e.g., `"Monthly"`, `"Half-Yearly"`, `"Annual"`. |
| `slug` | `String`, required, unique, lowercase | e.g., `"monthly"`, `"half-yearly"`, `"annual"`. |
| `durationMonths` | `Number`, required, min `1` | `1`, `6`, `12` (supports future custom durations). |
| `durationDays` | `Number`, required, min `1` | Deterministic validity length (`30`, `180`, `365`). |
| `price` | `Number`, required, min `1` | Current dynamic price in INR (integer rupees or paise—stored consistently and converted to paise `price * 100` for Razorpay if stored in INR). |
| `currency` | `String`, default `'INR'`, enum `['INR']` | Currency code. |
| `description` | `String`, required, max `500` | Short tier description. |
| `features` | `[String]`, default `[]` | Feature checklist bullets. |
| `isPopular` | `Boolean`, default `false` | Highlights `Best Value` card (`Annual`). |
| `isActive` | `Boolean`, default `true` | Controls public availability without breaking history. |
| `createdAt` / `updatedAt` | `Date` | Mongoose `timestamps: true`. |
- **Indexes:** `{ slug: 1 }` (unique), `{ name: 1 }` (unique), `{ isActive: 1, durationMonths: 1 }`.

#### 3. `orders_payments` (`OrderPayment` Model)
| Field | Type & Validation | Notes & Constraints |
| :--- | :--- | :--- |
| `_id` | `ObjectId` | Internal order ID (also passed as Razorpay `receipt`). |
| `userId` | `ObjectId` (ref `'User'`), required | Purchasing member. |
| `planId` | `ObjectId` (ref `'Plan'`), required | Purchased plan reference. |
| `planSnapshot` | Subdocument `{ name, slug, durationMonths, durationDays, basePrice, taxRatePercent, taxAmount, totalAmount }` | Immutable purchase-time snapshot preserving exact pricing & configurable tax breakdown for receipts. |
| `razorpayOrderId` | `String`, required, unique | Authoritative Razorpay Order ID (`order_...`). |
| `razorpayPaymentId` | `String`, default `null` | Populated upon payment confirmation (`pay_...`). |
| `razorpaySignature` | `String`, default `null` | Stored for audit when verified via `/verify`. |
| `amount` | `Number`, required, min `100` | Integer minor units (paise) charged in Razorpay. |
| `currency` | `String`, default `'INR'` | Currency code. |
| `status` | `String`, enum `['created', 'paid', 'failed']`, default `'created'` | Payment state machine. |
| `verifiedVia` | `String`, enum `['verify_api', 'webhook', null]`, default `null` | Records primary confirmation channel. |
| `failureReason` | `String`, default `null` | Captures Razorpay failure reason if failed. |
| `paidAt` | `Date`, default `null` | UTC confirmation timestamp. |
| `createdAt` / `updatedAt` | `Date` | Mongoose `timestamps: true`. |
- **Indexes:** `{ razorpayOrderId: 1 }` (unique), `{ razorpayPaymentId: 1 }` (unique, `partialFilterExpression: { razorpayPaymentId: { $type: 'string' } }`), `{ userId: 1, createdAt: -1 }`, `{ status: 1, paidAt: -1 }`.

#### 4. `memberships` (`Membership` Model)
| Field | Type & Validation | Notes & Constraints |
| :--- | :--- | :--- |
| `_id` | `ObjectId` | Unique subscription ID. |
| `userId` | `ObjectId` (ref `'User'`), required | Owning member. |
| `planId` | `ObjectId` (ref `'Plan'`), required | Plan reference. |
| `orderId` | `ObjectId` (ref `'OrderPayment'`), required, unique | **1-to-1 unique constraint** preventing duplicate memberships per order. |
| `planName` | `String`, required | Snapshot display name. |
| `durationDays` | `Number`, required | Snapshot duration used for cycle progress calculation. |
| `startDate` | `Date`, required | UTC start timestamp. |
| `endDate` | `Date`, required | UTC expiry timestamp (`startDate + durationDays`). |
| `status` | `String`, enum `['scheduled', 'active', 'expired', 'cancelled']`, default `'active'` | Supports immediate activation (`active`) and queued non-overlapping renewals (`scheduled` until `startDate` arrives). Runtime queries evaluate `startDate <= now && endDate > now` for current access. |
| `notes` | `String`, default `null` | Admin adjustment audit note. |
| `createdAt` / `updatedAt` | `Date` | Mongoose `timestamps: true`. |
- **Indexes:** `{ orderId: 1 }` (unique), `{ userId: 1, status: 1, endDate: -1 }`, `{ status: 1, endDate: 1 }`.

### 6.2 Collection Interactions

- **User -> Orders/Payments (1:N):** Each checkout attempt generates one `OrderPayment` tied to `userId`.
- **Plan -> Orders/Payments & Memberships (1:N):** Plans are never hard-deleted if referenced; soft-disabling (`isActive: false`) preserves historical joins while `planSnapshot` preserves exact purchase price.
- **OrderPayment -> Membership (1:0..1):** Only `paid` orders produce a `Membership` document, enforced at the database layer via the unique index on `memberships.orderId`.

---

## 7. Razorpay Integration Plan

### 7.1 End-to-End 9-Step Payment Lifecycle

1. **Plan Selection:** Authenticated user navigates to `/checkout/:planId` and clicks `Pay Now`.
2. **Backend Plan Validation:** `POST /api/payments/create-order` accepts **only** `{ planId }`. Backend verifies `plan.isActive === true` and reads authoritative `price` and `durationDays` from MongoDB—ignoring any price/amount sent by the client.
3. **Razorpay Order Creation:** Backend applies configurable tax rules (`TAX_ENABLED`, `GST_RATE_PERCENT`, inclusive/exclusive setting—never hardcoded), computes `amountInPaise` server-side, calls Razorpay `orders.create({ amount, currency: 'INR', receipt })`, inserts an `OrderPayment` document with `status: 'created'` and full `planSnapshot` breakdown, and returns `{ razorpayOrderId, amount, currency, keyId, planSnapshot, prefill }`.
4. **Frontend Checkout Launch:** `useRazorpayCheckout` opens `window.Razorpay(options)` themed with FITZONE `#FF6B35`, `order_id: razorpayOrderId`, and member `name`/`email`/`phone` prefill.
5. **User Payment Completion:** User completes UPI/Card/NetBanking inside Razorpay Checkout. Razorpay invokes the client `handler` callback with `{ razorpay_order_id, razorpay_payment_id, razorpay_signature }`.
6. **Backend Signature Verification:** Frontend calls `POST /api/payments/verify`. Backend verifies:
   - Order exists and `order.userId.equals(req.user._id)`.
   - Computes expected HMAC-SHA256 digest of `${razorpay_order_id}|${razorpay_payment_id}` using `RAZORPAY_KEY_SECRET` and compares via `crypto.timingSafeEqual`.
   - Invalid signatures return `400` immediately without modifying membership state.
7. **Confirmed Captured Payment Check & Atomic Transition:** Verify Razorpay signature and confirm captured payment status (via Razorpay Payments API fetch if needed or `payment.captured` webhook). Backend executes an atomic `OrderPayment.findOneAndUpdate({ razorpayOrderId, status: 'created' }, { $set: { status: 'paid', razorpayPaymentId, razorpaySignature, verifiedVia: 'verify_api', paidAt: now } })`.
8. **Membership Activation (Sequential / Non-Overlapping):** Only after verified and captured payment confirmation, `membershipService.activateFromOrder(order)` checks for any existing `active` or `scheduled` membership for `userId` where `endDate > now`. If none exists, `startDate = now` and `status = 'active'`. If an active/scheduled membership already exists, the new membership is **scheduled sequentially** with `startDate = latestMembership.endDate`, `endDate = startDate + durationDays`, and `status = 'scheduled'`—never overwriting or overlapping the existing active period.
9. **Persistence & Confirmation Response:** Both `OrderPayment` and `Membership` records are persisted in MongoDB Atlas (inside a MongoDB multi-document transaction where replica set supports it, backed by idempotent unique constraints). Backend returns `200 OK` with the activated membership, and frontend navigates to `/dashboard`.

### 7.2 Webhook Handling, Idempotency & Failure Strategy

- **Raw-Body Webhook Verification (`POST /api/payments/webhook`):**
  - Mounted with `express.raw({ type: 'application/json' })` *before* global JSON parsing so `req.body` remains an untouched `Buffer`.
  - Backend validates `X-Razorpay-Signature` against `req.body` using `RAZORPAY_WEBHOOK_SECRET` and `crypto.timingSafeEqual`.
  - Handles `payment.captured` / `order.paid`: looks up `OrderPayment` by `razorpayOrderId`, atomically transitions `created` (or `failed` if previously misreported) -> `paid`, and calls `membershipService.activateFromOrder(order)` if no membership exists for `order._id`.
  - Handles `payment.failed`: transitions `created -> failed` (never downgrading an already `paid` order) and records `failureReason`.
- **Duplicate Payment Prevention & Idempotency:**
  - If `/verify` and `/webhook` race concurrently, only one call wins the atomic `status: 'created' -> 'paid'` update; the second sees `status === 'paid'`, queries the existing `Membership` by `orderId`, and returns `200 OK` (`alreadyProcessed: true`) without duplicating records.
  - Database-level guards (`unique` on `razorpayOrderId`, `partial unique` on `razorpayPaymentId`, `unique` on `memberships.orderId`) enforce absolute protection against duplicate transactions.
- **Failure & Abandonment Handling:**
  - Modal dismiss (`modal.ondismiss`) leaves the order in `created` state with zero membership impact and lets the user retry.
  - Checkout `payment.failed` event triggers `POST /api/payments/failure` to record failure metadata on `created` orders and displays a clean retry UI.
  - **Zero Frontend Trust:** Frontend never sends `status: 'paid'` or creates memberships directly; all state changes originate from cryptographic verification on the server.

---

## 8. Development Roadmap (10 Phases)

| Phase | Title | Dependencies | Tasks | Files / Modules Involved | Expected Output | Testing Requirements |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | **Project Initialization & Configuration** | None | Create `client/` (React + Vite/CRA, React Router, Tailwind CSS, Axios) and `server/` (Node/Express); configure Tailwind with exact Stitch tokens; add `.env.example` templates and ESLint/Prettier config. | `client/package.json`, `client/tailwind.config.js`, `client/index.html`, `server/package.json`, `server/.env.example` | Runnable empty client & server skeletons with FITZONE theme tokens configured. | Verify client builds cleanly, Tailwind tokens compile, server starts on configured port. |
| **2** | **Frontend Foundation & Shared Components** | Phase 1 | Implement `MarketingLayout`, `AuthLayout`, `CheckoutLayout`, `DashboardLayout`, reusable UI components (`Button`, `InputField`, `PlanCard`, `StatCard`, `StatusBadge`, `DataTable`), `TrainersSection`, local Stitch visual assets, and static Stitch pages (`/`, `/plans`). | `client/src/layouts/*`, `client/src/components/*`, `client/src/pages/public/*`, `client/public/images/*`, `client/src/api/axiosClient.js` | Pixel-faithful dark UI matching all Stitch layouts (plus Homepage Trainers section) & responsive mobile drawers. | Visual & responsive verification across `360px`, `768px`, and `1280px+` viewports; zero horizontal scroll; zero broken local assets. |
| **3** | **Backend Foundation & MongoDB Integration** | Phase 1 | Connect Mongoose to MongoDB Atlas; implement `env.js`, `db.js`, `logger.js`, `AppError`, `errorMiddleware`, security middlewares (`helmet`, `cors`, `mongo-sanitize`), and all 4 Mongoose schemas + indexes. | `server/src/app.js`, `server/src/server.js`, `server/src/config/*`, `server/src/models/*`, `server/src/middlewares/*` | Express server connected to MongoDB Atlas with indexed collections and unified JSON error format. | Verify Atlas connection, schema validation rejections, and index creation in MongoDB. |
| **4** | **User Authentication** | Phases 2, 3 | Implement `bcrypt` hashing, unique `FZ-XXXX` `memberCode` generator, JWT + `HttpOnly` cookie helpers (with `rememberMe` extended lifetime), `/api/auth/*` (`register`, `login`, `logout`, `me`), `requireAuth`, rate limiters; wire `AuthContext`, `LoginPage`, `RegisterPage`, and route guards. | `server/src/services/authService.js`, `server/src/controllers/authController.js`, `server/src/routes/authRoutes.js`, `client/src/context/AuthContext.jsx`, `client/src/pages/auth/*` | End-to-end cookie-based auth session (`rememberMe` supported, Forgot Password deferred post-MVP) persisting across refreshes and cleared on logout. | Test duplicate email (`409`), wrong password (`401`), `FZ-XXXX` uniqueness, `rememberMe` cookie expiry, `HttpOnly` flag, protected route redirect, logout clearing session. |
| **5** | **Membership Plans** | Phases 3, 4 | Create `seedPlans.js` (Monthly, Half-Yearly, Annual); implement `/api/plans` & `/api/plans/:id`; wire Homepage Membership Preview and `/plans` page to live MongoDB data; handle auth redirect on `Choose Plan`. | `server/src/models/Plan.js`, `server/src/services/planService.js`, `server/src/routes/planRoutes.js`, `server/src/scripts/seedPlans.js`, `client/src/pages/public/PlansPage.jsx` | Dynamic pricing rendered from MongoDB on `/` and `/plans`. | Verify plan ordering, `404` on invalid plan ID, inactive plans excluded from public API. |
| **6** | **Razorpay Payment Integration** | Phases 4, 5 | Implement `razorpay.js`, configurable tax calculator, `create-order`, `verify` (HMAC-SHA256 + captured status check + atomic transition), `failure`, raw-body `webhook`, and sequential non-overlapping `membershipService.activateFromOrder`; build `CheckoutPage` (with tax breakdown) and `useRazorpayCheckout`. | `server/src/config/razorpay.js`, `server/src/services/paymentService.js`, `server/src/services/membershipService.js`, `server/src/routes/paymentRoutes.js`, `client/src/pages/checkout/CheckoutPage.jsx` | Full test-mode Razorpay flow activating or queueing memberships strictly upon verified & captured payment. | Test valid Razorpay card/UPI payment, configurable tax breakdown, tampered price ignored, invalid signature rejected (`400`), webhook activation without `/verify`, duplicate `/verify` + `/webhook` idempotency, active renewal scheduled sequentially without overlap. |
| **7** | **User Dashboard** | Phases 4, 6 | Implement `/api/memberships/current` (live `remainingDays`, expiry check, and upcoming scheduled renewal), `/api/memberships/history`, `/api/payments/my-history`, `PATCH /api/auth/me`; build all 4 `/dashboard/*` views with `FZ-XXXX` ID and initials avatar. | `server/src/controllers/membershipController.js`, `client/src/pages/member/*`, `client/src/components/dashboard/*` | Member portal displaying `FZ-XXXX` ID, initials avatar, active/scheduled plan, dates, remaining days, progress bar, profile edit, and histories. | Verify active vs scheduled vs expired vs no-plan states, exact `remainingDays` math, profile updates persisting in MongoDB. |
| **8** | **Admin Dashboard** | Phases 4, 5, 6, 7 | Implement `requireAdmin` + `/api/admin/*` (stats aggregations, 6-month analytics, status breakdown, user CRUD, plan CRUD, membership adjustments, payment audit); build all 5 `/admin/*` views matching Stitch Admin Console. | `server/src/services/adminService.js`, `server/src/controllers/adminController.js`, `server/src/routes/adminRoutes.js`, `client/src/pages/admin/*`, `client/src/components/admin/*` | Complete Admin Console with live revenue/KPIs, dynamic price editing, and audit tables. | Test non-admin receives `403`, price update reflects immediately on Homepage, user suspension blocks login, revenue matches `paid` orders only. |
| **9** | **Testing, Security & Error Handling** | Phase 8 | Audit all endpoints for validation/sanitization, rate limits, CORS, cookie flags, and Razorpay edge cases; write automated API integration tests + run full manual E2E QA checklist against `prd.md` Section 11. | Backend integration test suite, frontend error boundaries, `server/src/middlewares/*` | Verified security posture, graceful error states, and passing acceptance criteria. | Run automated API tests (auth, RBAC, order creation, HMAC verify, webhook idempotency) and full E2E browser regression. |
| **10** | **Deployment** | Phase 9 | Configure production MongoDB Atlas IP/user access, confirm live GST/tax configuration, configure live Razorpay webhook URL, HTTPS + cookie/CORS settings per Section 3.3, build React bundle, deploy frontend & backend, run smoke tests. | Deployment configs, production env vars, live Razorpay webhook configuration | Live production URLs for FITZONE with HTTPS, healthy DB, confirmed tax rules, and verified webhooks. | Production smoke test: registration (`FZ-XXXX`), login cookie persistence, `/api/plans`, Razorpay checkout & webhook log verification, Admin login. |

---

## 9. Risk Analysis & Mitigations

| Risk Area | Specific Threat / Failure Mode | Impact | Concrete Mitigation Strategy |
| :--- | :--- | :--- | :--- |
| **Authentication Security** | CSRF attacks against cookie-authenticated endpoints, or brute-force credential stuffing on `/login`. | Unauthorized account actions or account compromise. | Set `SameSite=Lax` (or `Strict` where possible; if `None` across domains, enforce strict `CORS` origin + custom header check e.g. `X-Requested-With`), `HttpOnly`, `Secure` cookies; apply Express rate limiting on `/api/auth/login` and `/api/auth/register`. |
| **Payment Verification** | Express global `express.json()` parses webhook body before signature check, breaking `X-Razorpay-Signature` HMAC verification; or client sends forged amount/signature. | Confirmed payments fail webhook verification, or attackers forge free memberships. | Mount `express.raw({ type: 'application/json' })` on `/api/payments/webhook` *before* `express.json()`; always fetch plan price server-side; verify HMAC-SHA256 using `crypto.timingSafeEqual`. |
| **Duplicate Transactions** | Simultaneous `/api/payments/verify` + `payment.captured` webhook, or double-click on Pay Now, creating two memberships for one payment. | Inflated revenue metrics and extended/duplicate memberships. | Disable `Pay Now` button while request is in-flight; enforce atomic `findOneAndUpdate({ razorpayOrderId, status: 'created' }, { status: 'paid' })`; enforce unique indexes on `razorpayOrderId`, `razorpayPaymentId` (sparse), and `memberships.orderId`. |
| **Membership Expiry** | Stale `status: 'active'` or `'scheduled'` flags in DB when `now` crosses `startDate` or `endDate` without a background cron job running. | Expired users still appear `Active` or newly scheduled renewals don't surface on time. | Always evaluate `startDate <= now && endDate > now` for active access (and `startDate > now` for upcoming scheduled renewals) at read time in queries/aggregations, paired with lazy status sync on read. |
| **Database Consistency** | Server crashes after marking `OrderPayment` as `paid` but before inserting `Membership`. | User paid money (`paid` order) but has no active membership. | Wrap `OrderPayment` update + `Membership` creation inside a Mongoose `ClientSession` transaction (supported by MongoDB Atlas replica sets), AND ensure idempotent `/verify` / `/webhook` re-runs check if a `Membership` exists for a `paid` order and create it if missing. |
| **Frontend / Backend Integration** | Cookies not sent on Axios calls, `401` infinite redirect loops on `/auth/me`, or Tailwind classes diverging from Stitch tokens. | Broken login persistence or UI visual drift. | Configure `withCredentials: true` globally in `axiosClient.js`; exclude `/api/auth/me` from triggering redirect loops; copy Stitch's exact `tailwind.config` theme block verbatim. |
| **Deployment Configuration** | Separate frontend/backend hosting domains (`vercel.app` + `onrender.com`) causing browsers to block `SameSite=Lax` cookies; ephemeral external image URLs; unconfirmed live GST settings. | Auth fails in production despite working on `localhost`; broken homepage images; incorrect live tax invoicing. | Use Section 3.3 cookie/CORS/HTTPS matrix (prefer same-domain proxy or `SameSite=None; Secure` + `trust proxy`); store Stitch visual assets locally in `client/public/images/` or `src/assets/`; confirm tax env config (`TAX_ENABLED`, `GST_RATE_PERCENT`, inclusive/exclusive) before switching Razorpay to live mode. |

---

## 10. Finalized Architectural Decisions & Pre-Live Checklist

All open questions from initial planning have been resolved and incorporated into the architecture above:

1. **Configurable GST & Checkout Tax Breakdown:** GST is driven strictly by server-side configuration (no hardcoded tax assumptions in payment calculations). Checkout displays the server-returned breakdown (`Plan Price`, `Tax/GST`, `Activation Fee ₹0`, `Total Amount`), and `orders_payments` stores an immutable snapshot of the applied rates/totals. **Action before going live:** Confirm exact production tax configuration (`TAX_ENABLED`, `GST_RATE_PERCENT`, inclusive vs. exclusive) before switching Razorpay from test mode to live keys.
2. **Homepage Trainers Section:** Included on the Homepage per `prd.md` (`FR-HOME-04`), styled to match the Google Stitch `Facilities` card grid (`#1C1C1C` surface, `#333333` outline, `Poppins` titles).
3. **Remember Me Session Extension:** Supported securely on login—issuing a longer-lived JWT and matching `HttpOnly` cookie when checked, and a standard short-lived session when unchecked.
4. **Forgot Password Deferred:** Excluded from initial MVP scope and tracked under Future Enhancements (no password-reset email infrastructure in MVP).
5. **Member ID (`FZ-XXXX`):** Auto-generated on registration as a unique, indexed `memberCode` in `FZ-XXXX` format and displayed in the Member Dashboard header.
6. **Default Profile Avatar:** Rendered using the user's initials inside a FITZONE-styled circular badge (`bg-primary-container text-primary`), requiring no image upload in MVP.
7. **Sequential Non-Overlapping Renewals:** Purchasing a plan while another membership is active queues the new membership (`status: 'scheduled'`) with `startDate = existingActiveOrScheduled.endDate`, preventing overwrites or overlapping periods.
8. **Local Google Stitch Assets:** Visual assets from Stitch exports are preserved and stored locally inside the frontend assets directory whenever possible to avoid broken external URLs.
9. **Cookie, CORS & HTTPS Configuration:** Explicit local development (`SameSite=Lax`, `Secure=false`) and production (`SameSite=Lax` same-origin proxy or `SameSite=None; Secure=true` cross-domain HTTPS + `trust proxy` + strict `CORS` allowlist) configurations are documented in Section 3.3.
