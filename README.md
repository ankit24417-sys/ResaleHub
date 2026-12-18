# ResaleHub (FranTransfer) — Franchise Resale Brokerage Platform

An institutional, high-trust Franchise Resale Brokerage Platform built on Next.js App Router, Express, and MongoDB. ResaleHub connects verified stakeholders across a strict 2-tier confidentiality model:

1. **Buyers:** Inspect anonymized blind teasers, declare acquisition criteria, execute digital NDAs (`FORM NDA-2026-FRANCHISE`), unlock Virtual Data Rooms & GeoJSON territory boundaries, and submit structured LOIs.
2. **Sellers:** Onboard operational units discreetly through the 5-step Listing Studio (`/seller/create`) and review incoming purchase offers (`/seller/offers`).
3. **Franchisors & Advisors:** Admin-vetted corporate franchisors and co-op M&A advisors manage scoped brand transfers (`/franchisor/dashboard`) and inbound partner leads (`/consultant/dashboard`).
4. **Platform Admins:** Manage listing moderation/status, user verification, role provisioning, NDA revocations, and platform audit logs (`/admin`).

---

## Architecture & Security Controls

- **Frontend:** Next.js App Router (`TypeScript`, Tailwind CSS, `lucide-react`) with `HttpOnly` cookie session handling, server-verified session middleware, strict security headers/CSP, and safe internal redirect sanitization.
- **Backend:** Node.js + Express + Mongoose ODM with mandatory environment `JWT_SECRET`, `tokenVersion` revocation on logout/role updates, tiered `express-rate-limit` throttling, `helmet`, `zod` schema validation, regex-safe query filtering, and strict NDA/PII gating.
- **Database:** MongoDB with `2dsphere` spatial indexing for GeoJSON territories.

---

## Configuration & Running Locally

Copy `.env.example` to `.env` (never commit real secrets or database credentials) and populate deployment-specific values via your secret manager or local environment:

- `JWT_SECRET` — minimum 32-character CSPRNG secret (recommended: 64 bytes hex).
- `MONGO_URI` — MongoDB connection string.
- `FRONTEND_URL` — explicit comma-separated allowlist of allowed browser origins.
- `NEXT_PUBLIC_API_URL` — public backend `/api` URL for client/rewrite routing.

### Provisioning an Admin Account

Run `npm run seed:admin` in `backend/` with `ADMIN_EMAIL` and a strong `ADMIN_PASSWORD` (>= 12 chars with mixed case, number, and symbol) provided in the environment:

```bash
cd backend
npm install
npm run dev
```

### Frontend (Port 3000)

```bash
cd frontend
npm install
npm run dev # or npm run build && npm start
```

Navigate to [http://localhost:3000](http://localhost:3000).
