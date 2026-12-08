# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Verified Buyers & Multi-Unit Operators:** Acquirers seeking existing, cash-flowing franchise units with real P&Ls, lease abstractions, FDDs, and territory maps rather than greenfield brand territories.
- **Franchise Sellers:** Existing unit operators who must evaluate exit valuation and attract qualified acquirers under strict stealth so employees, vendors, and customers are never disrupted prematurely.
- **Franchisor Transfer Desks:** Corporate franchise administrators responsible for brand standards, applicant liquidity/net-worth auditing, and multi-stage transfer sign-off.
- **M&A Consultants & Co-Brokers:** Advisory professionals bringing qualified buyers or listing mandates in exchange for protected 50/50 commission splits and non-circumvention agreements.

## Product Purpose

ResaleHub replaces fragmented brick-and-mortar brokers (8%–12% commissions, unencrypted PDFs) and public classified boards (where premature disclosure leaks store identity) with an institutional, confidential M&A marketplace engineered specifically for existing operational franchise unit transfers. Success means moving deals cleanly from blind discovery through buyer qualification, NDA execution, due diligence, and corporate franchisor transfer approval.

## Positioning

A 2-tier NDA-gated franchise resale ecosystem connecting all four M&A stakeholders—Buyers, Sellers, Franchisors, and Consultants—around a structured transfer workflow where exact unit financials, lease details, GeoJSON territory polygons, and corporate transfer sign-off live in one audited pipeline rather than disconnected spreadsheets and public boards.

## Operating Context

- **Mixed Desk & Mobile Environment:** Stakeholders review confidential financials, multi-tab data rooms, valuation calculators, and transfer approvals at office workstations, while multi-unit operators and franchisees also discover opportunities and check deal status on mobile devices between store visits.
- **Core Workflows:**
  - *Stealth by Default:* Unauthenticated visitors browse blind teasers (industry, general region, redacted asking price and cash flow).
  - *Gated Due Diligence:* Authenticated buyers verify liquidity thresholds and execute a 1-click Digital NDA before unlocking asking price, cash flow, EBITDA/SDE metrics, GeoJSON territory boundaries, P&L records, leases, and FDD packages (`/listings/[id]`).
  - *Seller Listing Studio:* Sellers author confidential blind listings, attach financial figures, and define GeoJSON territory polygons (`/seller/create`, `/seller/offers`).
  - *Franchisor Transfer Desk:* Corporate teams audit buyer capital credentials and advance sequential transfer approvals (`/franchisor/dashboard`, `/franchisors`).
  - *Co-Brokerage Network:* Consultants manage referred buyer/seller pipelines under 50/50 fee protection (`/consultant/dashboard`, `/consultants`).
  - *Valuation & Resource Calculators:* Interactive valuation multiples calculator, SBA lending estimator, and transfer fee guides (`/sellers`, `/buyers`, `/resources`).

## Capabilities and Constraints

- **Stack Architecture:** Next.js 14 App Router (`frontend/`), Node.js + Express REST API (`backend/`), MongoDB/Mongoose with `2dsphere` GeoJSON spatial indexing and in-memory fallback (`backend/config/`).
- **Content Integrity Constraint (Binding):** All existing webpage copy, headlines, metric labels, form options, interactive tools, FAQs, disclaimers, and workflows must remain verbatim across redesign changes—structure and layout may change freely, textual content must not be altered.
- **Access & Confidentiality Mechanics:** Route protection middleware (`frontend/middleware.ts`) guards protected deal rooms and role dashboards; NDA execution issues gated access tokens via `/api/nda`.
- **Responsive Delivery:** Mobile navigation drawer, collapsible filters on narrow viewports, zero horizontal overflow, and readable typography across small phones and wide desktops.

## Brand Commitments

- **Brand Name:** ResaleHub (also referenced in technical docs as FranchiseExchanger / FranTransfer).
- **Retained Assets:** Existing mark at `/assets/images/logo.png` (`frontend/app/icon.png`), executive boardroom, corporate tower, and operational franchise photography under `frontend/assets/images/` (served via `/assets/images/*`), and existing copy verbatim.

## Evidence on Hand

- **Interactive Prototype Implementation:** Full Next.js + Express workspace supporting live authentication, listing filtering, NDA signing, LOI modal, GeoJSON SVG territory rendering (`TerritoryMap`), seller listing creation, consultant/franchisor dashboards, and valuation calculators.
- **Illustrative / Sample MVP Proof (Confirmed):** Verbatim incumbent hero metrics (`$140M+` Transaction Volume, `100%` Confidentiality, `1,250+` Qualified Buyers, `64 Days` Speed to Escrow) and seeded regional listings (`Denver Metro, CO`, `Austin Metro, TX`, `Phoenix East Valley, AZ`, `Tampa Bay Area, FL`, `Charlotte Metro, NC`) are illustrative MVP marketplace figures. Their copy must stay verbatim per the content preservation constraint, and no new commercial claims, customer testimonials, or unverified metrics may be fabricated.

## Product Principles

1. **Stealth Before Disclosure:** Never blur the boundary between public teaser state and NDA-unlocked confidentiality.
2. **Institutional Clarity Over Noise:** Financial numbers, status gates, and diligence steps carry full authority through restraint, precision, and scannable hierarchy rather than decorative effects.
3. **Four-Sided Accountability:** Buyers, Sellers, Franchisors, and Consultants each have explicit entry paths, verified qualification criteria, and transparent transfer handoffs.
4. **Verbatim Fidelity:** Preserve every confirmed legal disclaimer, disclosure gate, interactive calculator, and piece of copy cleanly when evolving layout and visual systems.
