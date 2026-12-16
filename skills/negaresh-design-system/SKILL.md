---
name: negaresh-design-system
description: Use when building, styling, integrating, or reviewing UIs with Negaresh Design System (NDS v1.1.0, `@negaresh/*` packages) in Persian RTL React 19 / TanStack Start products (Registry, Negaresh Shop & Magazine, Psychology Test Platform, Ravanma, or Keycloak login theme). Covers NDS package exports, exact CSS cascade import order, semantic `--nds-*` tokens, logical CSS, Persian Jalali/Toman formatting, LTR code isolation, WCAG 2.2 AA rules, and the 257-symbol component API reference.
---

# Negaresh Design System (NDS v1.1.0)

Portable, zero-server reference for consuming **Negaresh Design System v1.1.0** (دیزاین سیستم نگرش — نگرش برتر سپاهان, `@negaresh/*`) inside any product repository.

## 1. Lookup Contract: NDS Skill + Context7

Do **not** replace **Context7** with this skill. Use both together with clear ownership:

- **Third-party libraries** — React Aria Components (`1.22.1`), TanStack Start / Router / Query / Form, Zod, Vite, Vitest, Playwright, `d3-scale` / `d3-shape`, `@internationalized/date`: **always query Context7** for the exact version pinned in the product repo's `package.json`.
- **Negaresh Design System (`@negaresh/*`)** — use:
  1. This `SKILL.md` for architecture, CSS cascade order, and non-negotiable rules.
  2. `references/handoff-v1.md` for installation, SSR shell setup, per-product blueprints, bundle hygiene, Keycloak deployment, and real-device QA.
  3. `references/props.json` for exact component/prop signatures across all **257** auto-generated symbols (`@negaresh/react`, `@negaresh/charts`, `@negaresh/assessment`, `@negaresh/patterns`, `@negaresh/keycloak-theme`).
  4. Installed TypeScript declarations in the product repo's `node_modules/@negaresh/*`:
     - UI packages (`react`, `charts`, `assessment`, `patterns`, `keycloak-theme`): `node_modules/@negaresh/<pkg>/dist/types/index.d.ts` (and `dist/types/messages/fa.d.ts`).
     - Utility / token / icon / brand packages (`tokens`, `utils`, `icons`, `brand-ravanma`, `theme-ravanma`): `node_modules/@negaresh/<pkg>/dist/*.d.ts`.

Never guess `@negaresh/*` prop names, token names, or utility signatures from memory — verify them in `references/props.json` or `node_modules/@negaresh/*/dist/**/*.d.ts`.

## 2. Package Map (`v1.1.0`, React 19, ESM, SSR-Safe)

| Package | Purpose | Key Subpath Exports |
| --- | --- | --- |
| `@negaresh/tokens` | 121 DTCG semantic & typography CSS custom properties (light/dark + `CNTR` contrast) + typed JS `tokens` | `.`, `./company.css`, `./ravanma.css`, `./tokens.json`, `./contrast.json` |
| `@negaresh/theme-company` | Company theme (**PRIVATE**): `@negaresh/tokens/company.css` + self-hosted unmodified `Abar Pro 2.2` (`150.13 KB`) + `FontLicense.txt` + fallback metrics + `@layer` reset/foundation | `.` (`./index.css`), `./fonts.css`, `./base.css`, `./fonts/*` |
| `@negaresh/utils` | Jalali dates (`Asia/Tehran`), Persian digits, Toman currency, phone, serial formatting | `.` |
| `@negaresh/icons` | 76 SVG `IconDefinition` records + `mirrored` RTL flag (zero React dependency) | `.`, `./all` |
| `@negaresh/react` | 74 Core RAC components + `ThemeProvider` + `NdsMessages` + D-97 Persian React Aria localization | `.`, `./messages/fa`, `./styles.css` |
| `@negaresh/charts` | 9 SSR SVG charts (`d3-scale`/`d3-shape` math only) + `<details>` accessible data tables | `.`, `./messages/fa`, `./styles.css` |
| `@negaresh/assessment` | 12 assessment flow, calm/professional result, & A4 `PrintLayout` components | `.`, `./messages/fa`, `./styles.css` *(dev/docs only: `./fixtures`)* |
| `@negaresh/patterns` | 45 product patterns across 6 domains (commerce, licensing, editorial, courses, shells, org) | `.`, `./messages/fa`, `./styles.css` *(dev/docs only: `./fixtures`)* |
| `@negaresh/keycloak-theme` | Unified Keycloak 26+ login theme (React library + `negaresh-keycloak-theme.jar`) | `.`, `./messages/fa`, `./styles.css` *(dev/docs only: `./fixtures`)* |
| `@negaresh/brand-ravanma` | `DocsManifest` extension contract for Ravanma brand art (placeholder; never imported by Core) | `.`, `./docs.manifest` |
| `@negaresh/theme-ravanma` | Ravanma theme token placeholder (`private: true` until brand stage, D-37) | `.` (tokens CSS at `@negaresh/tokens/ravanma.css`) |

**Bundle hygiene:** Built `dist/index.js` entry points are side-effect-free and do **not** inject CSS automatically. Import only the stylesheets of packages your product actually installs, and **never** import `@negaresh/*/fixtures` into production product bundles.

## 3. Exact CSS Cascade Import Order

NDS establishes five ordered cascade layers:

```css
@layer nds.reset, nds.foundation, nds.components, nds.patterns, nds.utilities;
```

Built UI stylesheets (`react`, `charts`, `assessment`, `patterns`) embed their internal `layers.css` declaration at the top, and `@negaresh/theme-company` imports `@negaresh/tokens/company.css`, `./fonts.css`, and `./base.css` (which declares the layer order and populates `nds.reset` + `nds.foundation`).

In your product app's root stylesheet (`src/styles.css`), import NDS CSS **once** in this exact order:

```css
/* 1. Layer order + tokens + Abar Pro 2.2 self-hosted font + reset/foundation */
@import "@negaresh/theme-company";

/* 2. Core component styles (@layer nds.components) */
@import "@negaresh/react/styles.css";

/* 3. Optional domain stylesheets — include ONLY what this product installs */
@import "@negaresh/charts/styles.css";      /* @layer nds.components */
@import "@negaresh/assessment/styles.css";  /* @layer nds.components */
@import "@negaresh/patterns/styles.css";    /* @layer nds.patterns */
/* @import "@negaresh/keycloak-theme/styles.css";  Keycloak login app only */

/* 4. Product app CSS — ALWAYS AFTER NDS layers (unlayered or in a later layer) */
```

If composing a custom/brand theme manually instead of `@negaresh/theme-company`, keep the exact logical sequence:
`layers` (`@layer nds.reset, nds.foundation, nds.components, nds.patterns, nds.utilities;`) -> `@negaresh/tokens/company.css` (or `ravanma.css`) -> `@negaresh/theme-company` (`fonts.css` + `base.css`) -> `@negaresh/react/styles.css` -> `@negaresh/charts/styles.css` -> `@negaresh/assessment/styles.css` -> `@negaresh/patterns/styles.css`.

## 4. Root SSR Shell Recipe (TanStack Start + React 19)

1. Set `<html lang="fa" dir="rtl" data-theme={themeAttribute(theme)}>` on the server from the `nds-theme` cookie (`parseThemeChoice`, `readThemeCookie`, `serializeThemeCookie`, `themeAttribute` from `@negaresh/react`).
2. Preload `@negaresh/theme-company/fonts/Abar-VF.woff2?url` (`as="font"`, `type="font/woff2"`, `crossOrigin="anonymous"`). Zero external font/icon CDNs.
3. Render `<ReactAriaLocalizationScript />` inside `<head>` so all 23 React Aria internal screen-reader packages are localized to Persian before hydration (D-97).
4. Wrap the app with `<ThemeProvider messages={faMessages} defaultTheme={theme} onThemeChange={...}>` using `faMessages` from `@negaresh/react/messages/fa` (D-94).
5. Keep all components SSR-safe: zero `window` or `document` access at module import or render time.

See `references/handoff-v1.md` §3.2 for the complete copy-ready `RootDocument` implementation.

## 5. Mandatory NDS Rules (Non-Negotiable)

- **Semantic `--nds-*` tokens only:** Never write raw hex/rgb/hsl colours, font sizes, spacing, radii, shadows, durations, or z-index numbers in product CSS or components. Always consume semantic `var(--nds-*)` tokens (`--nds-bg-canvas`, `--nds-bg-surface`, `--nds-fg-default`, `--nds-fg-muted`, `--nds-accent-default`, `--nds-space-*`, `--nds-radius-*`, etc.) — never primitive palette tokens.
- **CSS logical properties only:** Always use `inline-size`, `block-size`, `margin-inline-start`, `margin-inline-end`, `padding-inline`, `padding-block`, `inset-inline-start`, `inset-inline-end`, `border-inline-start`, `text-align: start/end`. Never use physical `left`/`right` in CSS or inline styles. Mirror directional icons via `@negaresh/icons` `mirrored` metadata.
- **Minimal visual language — zero resting shadows (D-77, D-85):** Separate surfaces by tone, spacing, and at most one hairline border. Never add resting drop shadows to cards, tiles, or inputs; reserve shadows strictly for floating layers (popovers, menus, dialogs, toasts). Never add decorative frames, illumination, cartouches, or diamond markers (ornament belongs exclusively in `@negaresh/brand-ravanma`).
- **Abar Pro 2.2 typography, `CNTR` contrast & `tabular-nums`:** `@negaresh/theme-company` self-hosts official unmodified `Abar-VF.woff2` (`wght 100–950`, `CNTR 0–100`). Keep `--nds-font-contrast-low` (`0`) for body copy, UI controls, forms, tables, and 12–14 px labels; use `--nds-font-contrast-mid` (`40`) for section headings (`h2`/`h3`) and `--nds-font-contrast-high` (`100`) for desktop display/editorial titles (`h1`, `3xl`–`5xl`) via `contrast="low" | "mid" | "high"` on `<Text>`/`<Heading>`. Display Persian numerals (`toPersianDigits`, `formatNumber`, `formatPercent`) and enforce `font-variant-numeric: tabular-nums` (`tnum`) on prices, metrics, countdowns, dates, charts, tables, and scores.
- **FontIran commercial license & strict privacy (`@negaresh/theme-company`):** `@negaresh/theme-company` bundles proprietary Abar Pro 2.2 font files and MUST remain `"private": true` (`"license": "UNLICENSED"`) — **never** publish it to public npm or a public repository, and **never** subset or modify `Abar-VF.woff2`. Before production release, replace `PENDING-EVALUATION` with the 6-digit FontIran license code in `packages/theme-company/fonts/FontLicense.txt` and `packages/theme-company/src/fonts.css`; if using per-product/per-domain licenses instead of a single corporate/unlimited license, each consuming product app must also place its own `FontLicense.txt` in its `public/` directory.
- **Toman-only currency (D-26):** Format all money with `formatPrice`, `formatToman`, or `formatTomanCompact` from `@negaresh/utils`. Never display Rials and never hand-format currency strings; backend APIs handle gateway Rial conversion.
- **Tehran Jalali dates (`Asia/Tehran`):** Format and convert dates exclusively via `@negaresh/utils` (`formatDate`, `formatDateNumeric`, `formatDateTime`, `formatRelative`, `formatTime`, `toJalali`, `fromJalali`, `parseJalali`, `TEHRAN`). Never hand-roll Jalali calendars or use browser-local timezone defaults.
- **LTR isolation for codes & identifiers (D-86):** Wrap every serial, system code, activation code, order number, phone input, URL, and email in `<Code>` or `<Ltr>` from `@negaresh/react` (Latin digits, LTR isolate) and normalize inputs with `normalizePhone` / `normalizeSerial` from `@negaresh/utils`.
- **WCAG 2.2 AA accessibility (D-41):**
  - Build custom interactive widgets on React Aria Components (never hand-roll focus traps, roving tabindex, or ARIA state).
  - Minimum interactive touch target `>= 44×44 px`.
  - Preserve visible `--nds-focus-ring` (2px outline, 2px offset) on the interactive element itself.
  - Never communicate status or severity by colour alone — always pair with text (and an icon where space allows).
  - Respect `prefers-reduced-motion` and `prefers-contrast` / Windows `forced-colors`.
  - On adolescent/parent assessment screens, pass `mode="calm"` (zero danger/severe tones); pair `Radar` charts with `tableMode="visible"` (D-67); keep `forceLightPaper` enabled on `PrintLayout` for A4 PDF parity.
- **Persian brand & organization naming:** Always write the Persian brand as «نگرش» (exact spelling, strictly no fatha diacritic) and the owning company as «نگرش برتر سپاهان» in headers, footers, copyright/legal notices, and metadata; keep English package scopes (`@negaresh/*`) and identifiers unchanged.
- **Zero hard-coded visible strings in reusable components (D-94):** Every visible string comes from component props, `NdsMessages` (`@negaresh/react/messages/fa`, `@negaresh/charts/messages/fa`, `@negaresh/assessment/messages/fa`, `@negaresh/patterns/messages/fa`, `@negaresh/keycloak-theme/messages/fa`), or the product app's Paraglide message catalogue.

## 6. Bundled References

Read these bundled files on demand instead of guessing details:

- **`references/handoff-v1.md`** — Full v1.1.0 product-team hand-off guide: Option C offline tarball installation (`pnpm-workspace.yaml` overrides), TanStack Start SSR `RootDocument`, product blueprints (Registry, Negaresh Shop & Magazine, Psychology Test Platform, Keycloak 26+ JAR, Ravanma), bundle size budgets, release & migration notes, and the 8-item physical-device QA checklist.
- **`references/props.json`** — Machine-readable TypeScript AST inventory of all **257** exported components/hooks across `@negaresh/react`, `@negaresh/charts`, `@negaresh/assessment`, `@negaresh/patterns`, and `@negaresh/keycloak-theme` (`components.<SymbolName>.{packageName, kind, description, props[]}`). Query it directly (e.g. with `jq` or `rg`) before wiring any component props.
