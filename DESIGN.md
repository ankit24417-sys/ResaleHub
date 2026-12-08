---
name: ResaleHub Institutional Deep-Navy & Emerald Design System
description: Confidential franchise M&A marketplace built on full-viewport clear architectural and sector photography behind uniform dark-navy scrims with crisp solid daylight (#F8FAFC/#FFFFFF) and dark (#0B132B) structural surfaces.
colors:
  clearance-green: "#0B6850"
  clearance-green-hover: "#084E3C"
  clearance-mint-ink: "#34D399"
  clearance-soft: "#E6F6F1"
  amber-seal: "#9A5B04"
  seal-soft: "#FEF7E6"
  folio-bone: "#F8FAFC"
  folio-stone: "#F1F5F9"
  folio-sheet: "#FFFFFF"
  rule-border: "#E2E8F0"
  rule-muted: "#F1F5F9"
  midnight-ink: "#0F172A"
  ink-soft: "#334155"
  ink-muted: "#475569"
  twilight-vault: "#0B132B"
  twilight-surface: "#132145"
  twilight-rule: "#1E2F59"
  twilight-muted: "#CBD5E1"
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
    textColor: "{colors.clearance-mint-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "2px 8px"
  navbar-shell:
    backgroundColor: "{colors.twilight-vault}"
    textColor: "{colors.twilight-muted}"
    height: "64px"
---

# Design System: ResaleHub Institutional Deep-Navy & Emerald Design System

## Overview

**Creative North Star: "Institutional Deep-Navy & Emerald Clearance"**

ResaleHub pairs financial-grade clarity with crisp full-viewport photography across every public surface. The landing page opens on clear architectural conference photography (`hero-landing.jpg`) veiled by a uniform dark-navy scrim (`rgba(8, 15, 36, 0.81)`)—delivering headline, subtitle, and entry actions with zero floating KPI cards—and transitions cleanly across a crisp `1px` boundary onto bright solid `#F8FAFC` / `#FFFFFF` discovery bands and `#0B132B` workflow vaults. Each stakeholder route (`/buyers`, `/sellers`, `/franchisors`, `/consultants`, `/resources`) opens full-viewport with its sector photograph, multi-line heading, subtitle, and entry CTAs cleanly centered over full-bleed photography.

ResaleHub omits multi-stop vertical scroll-transition washes between sections, keeps hero photography sharp edge-to-edge without hazy bottom horizon fog, and eliminates clipped gradient display typography, rainbow buttons, emoji headings, and eyebrow kickers.

**Key Characteristics:**
- Full-viewport clear background photography (`opacity-100`) behind uniform `rgba(8, 15, 36, 0.81)` scrims on landing and all role portals.
- Crisp solid section surfaces (`#F8FAFC`, `#FFFFFF`, `#0B132B`) separated cleanly by `1px` hairline borders without intermediate wash gradients.
- Uncluttered hero banners (no KPI card strip on `/` and no embedded Reference Index table on `/resources`).
- Self-hosted `/fonts/*.woff2` variable `Archivo`, `Public Sans`, and `JetBrains Mono` typography with strict `tabular-nums`.

## Colors

### Primary
- **Clearance Forest** (`#0B6850`): Solid primary CTA buttons (`.bg-atrium-cta`), range sliders, `:focus-visible` outlines, carets, scrollbars, and selection highlights.
- **Deep Clearance Hover** (`#084E3C`): Hover/pressed anchor for emerald CTAs.
- **Clearance Mint Ink** (`#34D399`): Highlight accent in dark hero titles, active navigation bottom rules, docket badges, and dark-band workflow stamps.
- **Clearance Soft Tint** (`#E6F6F1`): Soft wash inside category chips, seller ecosystem column accents, and pre-qualification callouts.

### Secondary
- **Ochre Amber Seal** (`#9A5B04`): Dedicated Tier-1 padlock and pre-NDA gate icon accent on light cards.
- **Amber Seal Wash** (`#FEF7E6`): Restrained caution badge tint for non-qualified DSCR states.

### Neutral
- **Folio Bone** (`#F8FAFC`): Primary light canvas and document body background.
- **Folio Stone** (`#F1F5F9`): Neutral hover tint, skeleton base, and scrollbar track.
- **Folio Sheet** (`#FFFFFF`): Clean elevated surface for search controls, listing dossier rows, calculators, and forms.
- **Primary Hairline Rule** (`#E2E8F0`): Crisp `1px` border separating filters, cards, tables, and form inputs.
- **Muted Hairline Rule** (`#F1F5F9`): Subtle interior divider inside dossier columns and lists.
- **Midnight Ink** (`#0F172A`): Primary display and body ink on light grounds.
- **Slate Copy** (`#334155`): Secondary prose and redacted table copy on light grounds.
- **Slate Muted Metadata** (`#475569`): Form field captions, established dates, and staff metadata on light grounds.
- **Twilight Vault** (`#0B132B`): Primary solid dark anchor for navbar, dark photo scrims (`rgba(8, 15, 36, 0.81)` / `rgba(11, 19, 43, 0.80)`), dark workflow bands, confidentiality ledger, NDA container, and footer.
- **Twilight Surface** (`#132145`): Elevated dark navy cards, table rows, mobile drawers, pipeline stages, and footer ribbon.
- **Twilight Rule** (`#1E2F59`): Crisp `1px` structural hairline inside dark bands and gap-px pipeline matrices.
- **Twilight Muted Copy** (`#CBD5E1`): Readable lead paragraphs and footer disclaimers on dark grounds.

### Named Rules
**The Crisp Surface Boundary Rule.** Sections alternate cleanly between solid light (`#F8FAFC` / `#FFFFFF`) and solid dark (`#0B132B`) separated by `1px` structural borders—never bridging light and dark content with washed-out mid-tone transition gradients.

## Typography

**Display Font:** `Archivo` (variable `400 800` self-hosted `/fonts/archivo-*.woff2`)
**Body Font:** `Public Sans` (variable `400 800` self-hosted `/fonts/public-sans-*.woff2`)
**Label/Mono Font:** `JetBrains Mono` (variable `400 700` self-hosted `/fonts/jetbrains-mono-*.woff2`)

### Hierarchy
- **Display** (`800`, `30px–56px`, line-height `1.06`, `-0.03em` tracking): Uppercase hero headlines pairing solid white with crisp `#34D399` emerald highlight words.
- **Headline** (`800`, `24px–42px`, line-height `1.1`): Band headlines across blind listings, confidentiality protocols, calculators, and pipelines.
- **Title** (`800`, `18px–20px`, line-height `1.375`): Opportunity headlines, ecosystem columns, and guide titles.
- **Body** (`400`, `16px` base / `14px` compact summaries, line-height `1.625`): Editorial paragraphs constrained around `48ch`–`64ch`.
- **Label** (`700`, `12px`, `+0.05em` to `+0.1em` uppercase): Button text, navigation links, form labels, and monospace docket codes.

### Named Rules
**The Tabular Integrity Rule.** All financial dollar figures, ROI outputs, SDE multiples, DSCR metrics, staff counts, and stage identifiers apply `tabular-nums`.

## Layout

Pages open with full-viewport `hero-viewport-height` photographic hero banners framing headline, concise subtitle lines, and primary actions—followed cleanly on `max-w-7xl px-4 sm:px-6 lg:px-8` containers by `SearchFilters`, `3-6-3` horizontal dossier rows (`ListingTeaserCard`), skyscraper-backed confidentiality ledgers (`hero-corporate-towers.jpg`), `3-col` ecosystem directories, `gap-px bg-folio-vaultRule` pipeline grids, and closing CTAs above the `#0B132B` Footer. All sections render immediately at opacity `1` (`ScrollReveal` renders statically) without horizontal overflow at `390px`.

## Elevation & Depth

Subtle neutral elevation (`shadow-sm`, `shadow-md`, `shadow-xl`) combines with crisp `1px` structural borders (`#E2E8F0` light / `#1E2F59` dark) and clean translucent dark-navy glass (`bg-folio-vault/80 backdrop-blur-sm`) over visible full-color photography.

### Named Rules
**The Visible Photography Rule.** Background photography renders at `opacity-100` behind uniform dark scrims (`rgba(8, 15, 36, 0.81)` / `rgba(11, 19, 43, 0.80)`)—never flattened by pale horizon fog or `mix-blend-luminosity` washes.

## Shapes

Sharp `2px` (`rounded-sm`) radius frames interactive buttons, inputs, selects, docket chips, and phase badges; `6px` (`rounded-md`) radius frames cards, calculators, dossier rows, pipeline matrices, and conversion banners.

## Components

Interactive controls pair `>= 42px–48px` tap targets with explicit `2px solid #0B6850` `:focus-visible` outlines (`#34D399` over dark navigation controls).

### Buttons
- **Primary Solid (`.bg-atrium-cta`):** Crisp emerald forest (`#0B6850`, hover `#084E3C`) with pure white bold uppercase `12px` text (`2px` radius).
- **Dark-Glass Secondary:** Translucent navy glass (`bg-folio-vault/80`, `hover: bg-folio-vault`) bordered at `1px solid rgba(255, 255, 255, 0.35)` with `backdrop-blur-sm`.

### Inputs, Sliders & Scroll Surfaces
- **Controls:** Crisp `2px` radius white inputs (`1px solid #E2E8F0`, `min-height: 42px`), shifting border to `#0B6850` on focus; range sliders feature `18px` `#0B6850` thumbs with `2px` white rings and subtle shadows.

### Navigation
- **Style:** Sticky `64px` `#0B132B` header bordered cleanly at bottom (`border-folio-clearanceInk/20`), self-hosted `Archivo` title, `#34D399` active links with `2px` bottom rule, solid `#0B6850` Sign Up button, and responsive mobile drawer.

### Signature Component: Stealth Mandate Dossier Row
Horizontal `12-column` row (`ListingTeaserCard`) uniting unobstructed operating photography (`3 cols`), redacted public summary (`6 cols`), and a clean `#F8FAFC` right gate panel (`3 cols`) presenting `#0B132B` docket badges, `#9A5B04` amber seal padlocks, redacted labels, and `.bg-atrium-cta` unlock buttons.

## Do's and Don'ts

### Do:
- **Do** alternate cleanly between solid light (`#F8FAFC` / `#FFFFFF`) and solid dark (`#0B132B`) section grounds separated by crisp `1px` rules.
- **Do** keep full-bleed background photography visible edge-to-edge (`opacity-100`) behind uniform dark-navy scrims (`bg-atrium-hero-scrim`: `rgba(8, 15, 36, 0.81)`).
- **Do** open every stakeholder role page and Knowledge Center full-viewport with crisp heading, multi-line subtitle, and clean entry actions.
- **Do** apply `gap-px bg-folio-vaultRule` hairline grids on multi-column workflow matrices and keep NDA legal clauses fully unclipped on mobile (`390px`).
- **Do** preserve `:focus-visible` (`2px solid #0B6850` / `#34D399` on dark nav) across every button, link, input, select, and textarea.

### Don't:
- **Don't** add vertical scroll color-transition ramps, foggy horizon fade gradients, or blurred pastel washes between sections.
- **Don't** place floating KPI card strips in opening hero banners or embed Reference Index boxes inside the `/resources` header.
- **Don't** fade hero photography with `opacity-20 mix-blend-luminosity` washes.
- **Don't** use gradient-clipped display text, rainbow buttons, emoji headings, or eyebrow kickers above section headings.
- **Don't** cap scrollable legal/NDA clauses with short `overflow-y-auto` boxes that clip text on mobile.
