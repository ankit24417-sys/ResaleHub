---
version: 1
slug: "operate-workspaces"
primary_target: "frontend/app/listings/[id]/page.tsx"
related_targets: ["frontend/app/seller/create/page.tsx","frontend/app/seller/offers/page.tsx","frontend/app/franchisor/dashboard/page.tsx","frontend/app/consultant/dashboard/page.tsx","frontend/components/workspace/WorkspaceHeader.tsx","frontend/components/marketplace/TerritoryMap.tsx"]
---

# Surface Brief — ResaleHub Authenticated Operate Workspaces

- **Visitor Mode:** Operate (Authenticated deal rooms, multi-step listing studio, LOI review console, corporate transfer queue, and advisor co-op portal).
- **Audience & Job:** Buyers unlocking VDR financials and submitting LOIs, sellers authoring blind teasers and reviewing offers, franchisors executing 4-stage transfer sign-offs, and M&A advisors managing inbound leads.
- **Role-Smart Navigation:** `login/page.tsx` and `signup/page.tsx` inspect the returned user role via `getWorkspaceHomeForRole()` to route directly to each stakeholder's workspace unless an explicit internal `?redirect=` is provided. `Navbar.tsx` exposes a single-row primary workspace shortcut button alongside role-scoped dropdown and mobile drawer links, while `HomeMarketplaceClient.tsx` shows an inline signed-in Workspace Bar with Buyer Submitted LOIs (`/api/offers/my`).
- **Operate Layout Rules:**
  - Compact `WorkspaceHeader` (`bg-folio-vault border-b border-folio-vaultRule`) with breadcrumbs, concise title/subtitle, and wrapping workspace tabs (`flex-wrap`) so controls fit on `390px` viewports without clipping.
  - Shared `WorkspaceAuthGuard` handles session verification, sign-in redirects, and friendly wrong-role permissions with 1-click navigation back to the user's own role home.
  - Zero nested card boxes: flat single-level `bg-folio-sheet rounded-md border border-folio-rule` panels with `gap-px bg-folio-rule` hairline grids and `tabular-nums` financial metrics.
  - Sovereign Navy (`folio-vault`), Warm Amber-Gold (`folio-goldInk` / `folio-seal`), and Bright Emerald (`folio-clearance` / `folio-clearanceInk`) visual hierarchy across active filters, pipeline gates, LOI docket badges, and unlocked financials.
  - `/listings/[id]` organizes NDA-unlocked content into accessible tabs (`Overview & Map`, `P&L Financials`, `Transfer & Lease`, `Dossiers`) with smooth `.panel-reveal` transitions alongside `handleDownloadNda()` Blob downloads and accessible dialogs.
