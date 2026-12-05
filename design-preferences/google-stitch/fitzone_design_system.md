---
name: "FITZONE"
description: "High-contrast dark athletic design system for FITZONE gym membership and management platform."
---

## Overview

FITZONE is a premium performance-focused gym and athletic club built around the ethos **"TRAIN HARD. STAY STRONG."** The visual language pairs deep charcoal-black grounds (`#101010`) and elevated slate surfaces (`#1C1C1C`) with high-energy safety orange (`#FF6B35`) accents, crisp white typography, and bold fitness photography.

The aesthetic is disciplined, modern, and confident—relying on generous negative space, crisp `1px` structural borders (`#333333`), subtle orange gradient accents, and purposeful motion rather than decorative clutter or generic templates.

## Colors

The palette preserves FITZONE's exact brand tokens on a dark-first foundation, using tonal spreads for hover states, status badges, and subtle surface hierarchy.

- **Primary (`#FF6B35`)**: High-impact athletic orange reserved for primary CTAs, active navigation indicators, highlighted membership tiers, and key data accents. Paired with `#101010` (`on-primary`) for crisp 6.8:1 button contrast.
- **Surfaces (`#101010` / `#1C1C1C`)**: Deep obsidian ground (`surface`) and elevated card/panel surface (`surface-container`), separated by `1px` `#333333` (`outline`) borders.
- **Typography (`#FFFFFF` / `#A1A1AA`)**: Pure white (`on-surface`) for headings and primary data; cool zinc (`on-surface-variant`) for secondary labels, metadata, and descriptions.
- **Semantic Status**: Success, warning, and error tokens are reserved strictly for membership states, payment confirmations, and system alerts.

```yaml
colors:
  primary: "#FF6B35"
  on-primary: "#101010"
  primary-hover: "#F3632D"
  primary-container: "#390C00"
  on-primary-container: "#FFDBD0"
  surface: "#101010"
  surface-container: "#1C1C1C"
  surface-container-high: "#262525"
  on-surface: "#FFFFFF"
  on-surface-variant: "#A1A1AA"
  outline: "#333333"
  outline-variant: "#262525"
  success: "#22C55E"
  on-success: "#002109"
  success-container: "#003915"
  on-success-container: "#6BFF8F"
  warning: "#F59E0B"
  on-warning: "#2A1700"
  warning-container: "#472A00"
  on-warning-container: "#FFDDB8"
  error: "#EF4444"
  on-error: "#410004"
  error-container: "#68000A"
  on-error-container: "#FFDAD7"
```

## Typography

FITZONE uses **Poppins** for bold, impactful display and section headlines, **Inter** for clean, highly legible body copy and dashboard UI, and **Source Code Pro** for transaction IDs, dates, and tabular metrics. Every display/headline level above `32px` includes a `-mobile` counterpart for responsive scaling.

```yaml
typography:
  display-lg:
    fontFamily: "Poppins"
    fontSize: 56px
    fontWeight: 800
    lineHeight: 62px
    letterSpacing: -1.2px
  display-lg-mobile:
    fontFamily: "Poppins"
    fontSize: 32px
    fontWeight: 800
    lineHeight: 38px
    letterSpacing: -0.6px
  display-md:
    fontFamily: "Poppins"
    fontSize: 40px
    fontWeight: 700
    lineHeight: 46px
    letterSpacing: -0.8px
  display-md-mobile:
    fontFamily: "Poppins"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.4px
  headline-lg:
    fontFamily: "Poppins"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.5px
  headline-md:
    fontFamily: "Poppins"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: -0.3px
  headline-sm:
    fontFamily: "Poppins"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.2px
  title-lg:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: 0px
  title-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.2px
  label-md:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.4px
  label-sm:
    fontFamily: "Inter"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.6px
  mono-md:
    fontFamily: "Source Code Pro"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
```

## Layout & Spacing

Marketing pages use a centered max-width container (`1280px`) with generous vertical section rhythm (`64px`–`96px`) and a 12-column CSS Grid. Authenticated dashboards (User & Admin) use a persistent left sidebar (`256px` on desktop, collapsible drawer on tablet/mobile) paired with a fluid main content grid. All spacing follows an `8px` base unit (`4px` half-step for compact controls).

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 64px
  page-margin: 32px
```

## Elevation & Depth

Depth is achieved through tonal surface stepping (`#101010` ground → `#1C1C1C` cards → `#262525` elevated/hover states) combined with crisp `1px` `#333333` (`outline`) borders. Heavy drop shadows are avoided; highlighted elements (such as the Annual Membership card) use a subtle `#FF6B35` border and restrained orange top-edge accent rather than neon glow blobs.

## Shapes

Cards, form inputs, and interactive buttons use confident, modern rounding (`12px` for cards and panels, `8px` for buttons and inputs, `9999px` for status pills and badges). Inner elements step their radius down relative to their parent padding.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Interactions are crisp and immediate. Hover transitions on cards, borders, and buttons animate `transform`, `opacity`, and `background-color` / `border-color` within `150ms`–`200ms` using `ease-out`. Nothing loops or animates purely for decoration, and `prefers-reduced-motion` is respected.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 250ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone**: Direct, motivating, and grounded. Speak like an experienced coach—clear and results-oriented, never gimmicky or filled with hype buzzwords.
- **Capitalisation**: Uppercase for major brand display headlines (`BUILD YOUR STRONGEST SELF`, `CHOOSE YOUR MEMBERSHIP`, `WELCOME BACK.`) and eyebrow tags; sentence case for body copy, form labels, and table headers.
- **Action Labels**: Specific verb phrases (`Explore Membership`, `Join FITZONE`, `Choose Plan`, `Pay Now`, `Create Account`).
- **Numbers & Currency**: Use Indian Rupee (`₹`) placeholders (`₹[PRICE]`) on Membership Plans as requested, and realistic INR values (`₹1,999`, `₹9,999`, `₹16,999`) in User/Admin Dashboard transaction tables with `tabular-nums`.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
