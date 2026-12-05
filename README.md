# FITZONE — Gym Membership & Management Platform

<p align="center">
  <strong>Train Hard. Stay Strong.</strong>
</p>

<p align="center">
  A full-stack gym membership platform built with React, Node.js, Express, MongoDB and Razorpay.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" />
  <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" />
  <img src="https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white" />
  <img src="https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white" />
  <img src="https://img.shields.io/badge/Razorpay-0C2451?style=for-the-badge&logo=razorpay&logoColor=white" />
</p>

---

## Overview

**FITZONE** is a full-stack gym membership and management platform designed to simplify membership subscriptions, online payments and gym administration.

The platform provides separate experiences for members and administrators, with secure authentication, dynamic membership plans, payment verification and membership tracking.

## Features

### Member Experience
- User registration and secure login.
- Browse available gym membership plans.
- Membership checkout with Razorpay integration.
- Personal dashboard with membership details.
- View membership history and payment records.
- Update profile information.

### Admin Dashboard
- Overview of platform statistics.
- Manage membership plans.
- View and search registered users.
- Activate or suspend user accounts.
- Monitor memberships and payment records.

### Security & Payments
- JWT-based authentication using HTTP-only cookies.
- Password hashing with bcrypt.
- Role-based access control.
- Backend-authoritative payment amount calculation.
- Razorpay payment signature verification.
- Webhook handling and duplicate-payment protection.
- API rate limiting and security headers.
- Input sanitization and centralized error handling.

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| Routing | React Router |
| HTTP Client | Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt, HTTP-only cookies |
| Payments | Razorpay |
| Security | Helmet, express-rate-limit |

## Project Structure

```text
FITZONE/
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   └── ...
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middlewares/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   └── utils/
│   └── package.json
│
├── design-preferences/
├── prd.md
├── implementation-plan.md
├── AGENT_CONTEXT.md
└── README.md
```

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/tejuhnk/FITZONE.git
cd FITZONE
```

### 2. Install dependencies

```bash
cd server
npm install
```

Open another terminal:

```bash
cd client
npm install
```

### 3. Configure environment variables

Create local environment files using the supplied examples:

- `server/.env.example` → `server/.env`
- `client/.env.example` → `client/.env` (if present)

Fill in the required configuration values, including MongoDB, JWT, Razorpay and frontend/backend URLs.

**Never commit `.env` files or expose secret keys.**

### 4. Start the backend

```bash
cd server
npm run dev
```

### 5. Start the frontend

```bash
cd client
npm run dev
```

Open the local URL displayed by Vite in your browser.

## Application Architecture

```text
              FITZONE
                 |
       +---------+---------+
       |                   |
    Member              Admin
       |                   |
       +---------+---------+
                 |
          React Frontend
                 |
             Axios API
                 |
          Express Backend
                 |
       +---------+---------+
       |         |         |
    MongoDB   Razorpay   Middleware
       |         |         |
       +---------+---------+
                 |
          Membership System
```

## Payment Flow

1. Member selects an active membership plan.
2. Backend retrieves the plan and calculates the payable amount.
3. Backend creates a Razorpay order.
4. Member completes the checkout flow.
5. Backend verifies the payment signature.
6. Verified payments activate the corresponding membership.
7. Webhooks provide an additional payment-event handling mechanism.

## Development & Testing

The project includes backend API tests and frontend production-build checks.

Payment integration is configured for Razorpay Test Mode during development. Complete end-to-end payment and webhook testing requires the appropriate public deployment and test configuration.

## Future Enhancements

- Gym attendance tracking.
- Workout and fitness progress management.
- Membership renewal notifications.
- Advanced analytics for administrators.
- Automated email notifications.

## Author

**Tejas Kulkarni**

GitHub: [@tejuhnk](https://github.com/tejuhnk)

LinkedIn: [Tejas Kulkarni](https://linkedin.com/in/tejas-kulkarni-2329a1351)

---

<p align="center">
  <strong>FITZONE — Train Hard. Stay Strong.</strong>
</p>