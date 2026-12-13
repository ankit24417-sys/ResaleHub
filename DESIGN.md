---
name: ResaleHub Sovereign Navy, Gold & Emerald Design System
description: Institutional franchise M&A marketplace built on full-viewport clear photography behind uniform Sovereign Navy scrims (rgba(7, 17, 42, 0.79)) with crisp daylight porcelain (#F4F6FA/#FFFFFF) and dark Sovereign Navy (#08142C/#11244D) surfaces, Warm Amber-Gold (#FBBF24/#B45309) accents, Vivid Emerald (#047857/#34D399) actions, and progressive scroll-to-reveal choreography.
colors:
  clearance-green: "#047857"
  clearance-green-hover: "#065F46"
  clearance-mint-ink: "#34D399"
  clearance-soft: "#E6FBF3"
  sovereign-gold: "#FBBF24"
  sovereign-gold-border: "#D97706"
  amber-seal: "#B45309"
  seal-soft: "#FEF3C7"
  sapphire-cobalt: "#1D4ED8"
  sapphire-soft: "#EFF6FF"
  sapphire-ink: "#60A5FA"
  folio-bone: "#F4F6FA"
  folio-stone: "#E8EEF6"
  folio-sheet: "#FFFFFF"
  rule-border: "#D5DFEC"
  rule-muted: "#EAEFF6"
  midnight-ink: "#09152E"
  ink-soft: "#2B3B59"
  ink-muted: "#4B5E80"
  twilight-vault: "#08142C"
  twilight-surface: "#11244D"
  twilight-rule: "#1E3A70"
  twilight-muted: "#D4E2F4"
typography:
  display:
    fontFamily: "\"Archivo\", \"Public Sans\", sans-serif"
    fontSize: "3.5rem"
    fontWeight: 800
    lineHeight: 1.06
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "\"Archivo\", \"Public Sans\", sans-serif"
    fontSize: "2.25rem"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  title:
    fontFamily: "\"Archivo\", \"Public Sans\", sans-serif"
    fontSize: "1.25rem"
    fontWeight: 800
    lineHeight: 1.375
    letterSpacing: "-0.015em"
  body:
    fontFamily: "\"Public Sans\", -apple-system, BlinkMacSystemFont, \"Segoe UI\", sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.625
    letterSpacing: "0em"
  label:
    fontFamily: "\"JetBrains Mono\", ui-monospace, SFMono-Regular, monospace"
    fontSize: "0.75rem"
    fontWeight: 700
    lineHeight: 1.33
    letterSpacing: "0.05em"
rounded:
  sm: "2px"
  md: "6px"
spacing:
  xs: "8px"
  sm: "16px"
  md: "24px"
  lg: "40px"
  xl: "56px"
components:
  button-primary:
    backgroundColor: "{colors.clearance-green}"
    textColor: "{colors.folio-sheet}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "14px 28px"
  button-primary-hover:
    backgroundColor: "{colors.clearance-green-hover}"
    textColor: "{colors.folio-sheet}"
  button-glass:
    backgroundColor: "{colors.twilight-vault}"
    textColor: "{colors.folio-sheet}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "14px 28px"
  input-control:
    backgroundColor: "{colors.folio-sheet}"
    textColor: "{colors.midnight-ink}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    padding: "8px 12px 8px 36px"
  dossier-card:
    backgroundColor: "{colors.folio-sheet}"
    textColor: "{colors.midnight-ink}"
    rounded: "{rounded.md}"
    padding: "24px"
  docket-badge:
    backgroundColor: "{colors.twilight-vault}"
    textColor: "{colors.sovereign-gold}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "2px 8px"
  navbar-shell:
    backgroundColor: "{colors.twilight-vault}"
    textColor: "{colors.twilight-muted}"
    height: "64px"
---

# Design System: ResaleHub Sovereign Navy, Gold & Emerald Design System

## Overview

**Creative North Star: "Sovereign Navy, Warm Amber-Gold & Bright Emerald Clearance"**

ResaleHub pairs institutional private-equity restraint with rich, authoritative color contrast and calibrated motion across every public and authenticated surface. The landing page opens on clear architectural conference photography (`hero-landing.jpg`) behind a uniform Sovereign Navy scrim (`rgba(7, 17, 42, 0.79)`), animating hero display elements smoothly on mount (`.hero-entrance*` CSS GPU transform + opacity) with zero floating KPI boxes. Below the hero, clean daylight porcelain (`#F4F6FA` / `#FFFFFF`) and Sovereign Navy (`#08142C` / `#11244D`) sections alternate across crisp `1px` borders (`#D5DFEC` light / `#1E3A70` dark), animated progressively below the fold via Web Animations API `ScrollReveal` (`IntersectionObserver`) and interactive `.panel-reveal` state reveals.

ResaleHub preserves full-bleed background photography at `opacity-100` behind uniform dark scrims without multi-stop scroll-transition washes, horizon gradient fog, clipped gradient display text, rainbow buttons, emoji headings, or eyebrow kickers.

**Key Characteristics:**
- Sovereign Navy (`#08142C`, `#11244D`) paired with Warm Amber-Gold highlights (`#FBBF24` dark-ground ink, `#B45309` WCAG AA light-ground accent, `#D97706` borders), Bright Emerald actions (`#047857`, `#065F46`, `#34D399`), and Royal Cobalt secondary accents (`#1D4ED8`, `#60A5FA`).
- Daylight Porcelain surfaces (`#F4F6FA` bone, `#E8EEF6` stone, `#FFFFFF` elevated cards) and dark `#08142C` containers separated cleanly by `1px` structural hairlines (`#D5DFEC` / `#1E3A70`).
- Progressive WAAPI `ScrollReveal` (`500ms cubic-bezier(0.16, 1, 0.3, 1)`) keeping initial SSR/viewport opacity at `1`, snappy `.panel-reveal` transitions (`240ms`) across interactive filters/tabs/accordions/modals, and `@media (prefers-reduced-motion: reduce)` opacity-only fallbacks.
- Self-hosted `/fonts/*.woff2` variable `Archivo`, `Public Sans`, and `JetBrains Mono` typography with strict `tabular-nums`.

## Colors

### Primary
- **Clearance Forest** (`#047857`): Solid primary CTA buttons (`.bg-atrium-cta`), range slider thumbs, `:focus-visible` outlines, carets, active scrollbars, and selection highlights (`>= 5.55:1` with pure `#FFFFFF` text).
- **Deep Clearance Hover** (`#065F46`): Hover/pressed anchor for emerald CTAs (`active:scale(0.99)`).
- **Clearance Mint Ink** (`#34D399`): Luminous emerald verification badges, positive cash-flow readouts, and dark-ground confirmation highlights.
- **Clearance Soft Tint** (`#E6FBF3`): Soft wash inside category chips, P&L SDE summary rows, and completed step pills.

### Secondary
- **Sovereign Gold Ink** (`#FBBF24`): High-contrast warm gold emphasis on dark `#08142C` / `#11244D` grounds (`~10.5:1` contrast) for docket numbers, hero keyword highlights, workspace chips, and active filter tabs.
- **Sovereign Gold Border** (`#D97706`): Subtle metallic gold hairline border accent (`border-folio-goldBorder/35` to `/50`) on active badges and featured panels.
- **Ochre Amber Seal** (`#B45309`): Light-ground amber-gold accent (`5.02:1` on white) for padlock seals, step numerals, pending LOI counts, and NDA required pills.
- **Amber Seal Wash** (`#FEF3C7`): Soft warm gold tint on pre-NDA status pills, Sellers ecosystem highlight card, and DSCR warning chips.
- **Royal Cobalt Sapphire** (`#1D4ED8` / `#60A5FA` / `#EFF6FF`): Secondary role accent for Advisors / Franchisor links and category indicators.

### Neutral
- **Folio Bone** (`#F4F6FA`): Crisp cool porcelain document canvas (`body`).
- **Folio Stone** (`#E8EEF6`): Hover tint, range tracks, and subtle inactive chip background.
- **Folio Sheet** (`#FFFFFF`): Clean elevated surface for search filters, listing dossier cards, calculators, and forms.
- **Primary Hairline Rule** (`#D5DFEC`): Crisp `1px` border separating filters, cards, tables, and inputs.
- **Muted Hairline Rule** (`#EAEFF6`): Interior row dividers inside dossier columns and lists.
- **Midnight Ink** (`#09152E`): High-contrast primary typography on light grounds.
- **Slate Copy** (`#2B3B59`): Secondary prose on light grounds.
- **Slate Muted Metadata** (`#4B5E80`): Accessible form labels, placeholders (`>= 5.8:1` on white), and metadata captions.
- **Twilight Vault** (`#08142C`): Primary Sovereign Navy ground for navbar, workflow sections, confidentiality ledgers, active filter states, and footer.
- **Twilight Surface** (`#11244D`): Elevated Sovereign Navy surface for cards inside dark bands, readouts, mobile drawers, and pipeline cells.
- **Twilight Rule** (`#1E3A70`): Crisp `1px` structural hairline inside dark bands and `gap-px` pipeline matrices.
- **Twilight Muted Copy** (`#D4E2F4`): Crisp pale slate lead copy and footer disclaimers on Sovereign Navy grounds.

### Named Rules
**The Crisp Surface Boundary Rule.** Sections alternate cleanly between daylight porcelain (`#F4F6FA` / `#FFFFFF`) and Sovereign Navy (`#08142C` / `#11244D`) separated by `1px` structural hairlines (`#D5DFEC` or `border-folio-goldBorder/35`)—never bridging sections with muddy scroll transition gradients.

## Typography

**Display Font:** `Archivo` (variable `400 800` self-hosted `/fonts/archivo-*.woff2`)
**Body Font:** `Public Sans` (variable `400 800` self-hosted `/fonts/public-sans-*.woff2`)
**Label/Mono Font:** `JetBrains Mono` (variable `400 700` self-hosted `/fonts/jetbrains-mono-*.woff2`)

### Hierarchy
- **Display** (`800`, `30px–56px`, line-height `1.06`, `-0.03em` tracking): Uppercase hero headlines pairing solid white with `#FBBF24` Sovereign Gold and `#34D399` Emerald highlights.
- **Headline** (`800`, `24px–42px`, line-height `1.1`): Band headlines across blind listings, confidentiality protocols, calculators, and pipelines.
- **Title** (`800`, `18px–20px`, line-height `1.375`): Opportunity headlines, ecosystem columns, and guide titles.
- **Body** (`400`, `16px` base / `14px` compact summaries, line-height `1.625`): Editorial paragraphs constrained around `48ch`–`64ch`.
- **Label** (`700`, `12px`, `+0.05em` to `+0.1em` uppercase): Button text, navigation links, form labels, and monospace docket codes.

### Named Rules
**The Tabular Integrity Rule.** All financial dollar figures, ROI outputs, SDE multiples, DSCR metrics, staff counts, and stage identifiers apply `tabular-nums`.

## Layout

The landing route `/` opens on a full-bleed photographic banner framing the `ONE PLATFORM. EVERY RESALE.` tagline, uppercase `THE INSTITUTIONAL PLATFORM FOR FRANCHISE RESALES` headline (`#FBBF24` Sovereign Gold highlight matching `Hub`), dual entry actions, inline Franchisor & Consultant routing prompts, and an anchored 4-column Authority KPI strip (`$140M+`, `100%`, `1,250+`, `64 Days`), followed on `max-w-7xl px-4 sm:px-6 lg:px-8` containers by the What Is ResaleHub split, 2×2 Stakeholder Grid, 3-Pillar Architecture cards, 2-column photo-top Buyer/Seller tools, Asymmetric Franchisor Governance split, Embedded `SearchFilters` + `ListingTeaserCard` dossiers, and 8-question Exclusive FAQ Accordion above the `#08142C` Footer. Subpages open with full-viewport `hero-viewport-height` sector banners. All sections default to `opacity: 1` for instant first paint and capture integrity without horizontal overflow at `390px`.

## Motion & Choreography

- **First-Paint Hero Entrance (`.hero-entrance`, `.hero-entrance-1`, `.hero-entrance-2`):** GPU `heroRiseIn` keyframes (`520ms cubic-bezier(0.16, 1, 0.3, 1)`, staggered `0ms` / `80ms` / `150ms`) keep SSR opacity readable while animating hero headlines, copy, and CTAs upward cleanly (`12px -> 0`).
- **Scroll-to-Reveal (`ScrollReveal.tsx`):** Progressive `IntersectionObserver` + Web Animations API (`element.animate(...)`) skips above-the-fold sections and animates below-the-fold matrices, cards, and calculators (`500ms cubic-bezier(0.16, 1, 0.3, 1)` with bounded `<= 220ms` cascade delays).
- **Interactive Surface Reveals (`.panel-reveal`):** Fast `240ms` fade/rise transitions on VDR tab switches, multi-step studio panels, accordion FAQ disclosures, LOI lists, and modal dialogs.
- **Reduced Motion:** `@media (prefers-reduced-motion: reduce)` and `ScrollReveal` `matchMedia` substitute gentle `160ms–180ms` opacity transitions with zero translation.

## Shapes & Interactive Affordances

Sharp `2px` (`rounded-sm`) radius frames interactive buttons, inputs, selects, docket chips, and phase badges; `6px` (`rounded-md`) radius frames cards, calculators, dossier rows, pipeline matrices, and conversion banners. Range sliders feature `19px` `#047857` thumbs rimmed in `2px solid #FBBF24` Sovereign Gold; `:focus-visible` maintains `2px solid #047857` (or `#FBBF24`/`#34D399` over dark nav controls).

### Signature Component: Stealth Mandate Dossier Row
Horizontal `12-column` row (`ListingTeaserCard`) uniting unobstructed operating photography (`3 cols`), redacted public summary (`6 cols`), and a clean `#F4F6FA` right gate panel (`3 cols`) presenting `#08142C` Sovereign Navy / `#FBBF24` Gold docket badges, `#B45309` Amber Seal padlocks, redacted labels, and `.bg-atrium-cta` unlock buttons.

## Do's and Don'ts

### Do:
- **Do** alternate cleanly between daylight porcelain (`#F4F6FA` / `#FFFFFF`) and Sovereign Navy (`#08142C` / `#11244D`) grounds separated by `1px` borders (`#D5DFEC` / `#1E3A70` / `goldBorder/35`).
- **Do** keep background photography visible (`opacity-100`) behind uniform scrims (`rgba(7, 17, 42, 0.79)` / `rgba(7, 17, 42, 0.85)`).
- **Do** honor `prefers-reduced-motion: reduce` and keep SSR/viewport default opacity at `1`.

### Don't:
- **Don't** add multi-stop scroll color-transition washes, rainbow buttons, gradient text clipping, hero KPI cards, or `/resources` Reference Index tables.
- **Don't** nest bordered cards inside cards in authenticated Operate workspaces or clip NDA clauses on mobile.
