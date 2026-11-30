# MediCare Patient Management System

Full-stack implementation based on the supplied MediCare HTML/CSS/JS prototype.

## Stack
- React + Vite, React Router, Redux Toolkit
- NestJS REST API, TypeORM, PostgreSQL
- JWT authentication + bcrypt password hashing
- Razorpay Orders + server-side signature verification

## Requirements
Node.js 20+, PostgreSQL 14+. Create database `medicare_db`.

## Setup
1. Backend: `cd backend && copy .env.example .env` (Windows) then edit DB credentials and JWT secret. Add Razorpay test keys to `.env` for checkout.
2. `npm install`
3. `npm run seed` creates demo admin if absent.
4. `npm run start:dev` starts API at `http://localhost:3000/api`.
5. Frontend: in another terminal `cd frontend && copy .env.example .env`, `npm install`, `npm run dev`.
6. Open `http://localhost:5173`.

Demo login: `admin@medicare.com` / `Admin@123` (seed script creates this account).

## Important
- TypeORM `synchronize=true` is enabled only for this assignment/demo. For production, use migrations and set it false.
- Razorpay requires valid TEST key ID/secret in backend `.env`; never put secret in frontend. Checkout is unavailable until configured.
- Payment verification uses HMAC SHA-256 on the backend. Do not mark a bill Paid from a frontend callback alone.
- API prefix `/api`; JWT bearer token is required for patient, bill and payment-history endpoints.
- Legacy prototype files are retained in `legacy-html/` as the original supplied UI reference. The running app is the React implementation.

## Main API routes
`POST /api/auth/login`, `GET /api/auth/me`
`GET/POST /api/patients`, `GET/PATCH/DELETE /api/patients/:id`
`GET/POST /api/bills`, `GET/PATCH/DELETE /api/bills/:id`
`POST /api/payments/order`, `POST /api/payments/verify`, `GET /api/payments/bill/:billId`

## Data flow
React component -> Redux async thunk -> REST API -> NestJS controller -> service -> TypeORM repository -> PostgreSQL.
Razorpay flow: React -> create order API -> Razorpay Checkout -> verify API -> HMAC validation -> transaction updates payment + bill.
