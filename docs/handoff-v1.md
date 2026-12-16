# Negaresh Design System (NDS) v1.1.0 — Product-Team Hand-Off & Migration Guide

> **Target release:** `1.1.0` (prepared on `nds-development`; locked stack: **TanStack Start 1.x + React 19 + Vite 8**, approved `1 Dec 2026` in `docs/phases/P8.md`)
> **Organization:** نگرش برتر سپاهان (Negaresh)
> **Audience:** Frontend, Keycloak/Identity, and DevOps engineers building **Registry**, **Negaresh Shop & Magazine**, **Psychology Test Platform**, and **Ravanma**.

---

## 1. v1.1.0 Package Inventory & Compatibility

All NDS packages ship as strict TypeScript ESM (`"type": "module"`), SSR-safe (zero `window`/`document` access at import or render time), side-effect-free except explicit CSS entry points, and framework-agnostic (React 19 only — no router or data-fetching lock-in).

| Package (`1.1.0`) | Purpose | Required Peers / Runtime Deps | Stylesheet Export |
| --- | --- | --- | --- |
| `@negaresh/tokens` | 121 DTCG semantic & typography CSS vars (light/dark + `CNTR` contrast) + typed JS `tokens` | None | `@negaresh/tokens/company.css` |
| `@negaresh/theme-company` | Tokens + self-hosted `Abar Pro 2.2` (`150.13 KB`) + fallback metrics + `FontLicense.txt` + `@layer` base | `@negaresh/tokens` | `@negaresh/theme-company` |
| `@negaresh/utils` | Jalali dates (`Asia/Tehran`), Persian digits, Toman, phone, serial, mask | `@internationalized/date@3.12.4` | — |
| `@negaresh/icons` | 76 SVG `IconDefinition` records + `mirrored` RTL flag (ISC + NDS) | None (zero React) | — |
| `@negaresh/react` | 74 Core RAC components + `faMessages` + D-97 React Aria localization | `react@^19`, `react-dom@^19`, `react-aria-components@1.22.1` | `@negaresh/react/styles.css` |
| `@negaresh/charts` | 9 SSR SVG charts (`d3-scale`/`d3-shape` math only) + `<details>` tables | `react@^19`, `react-dom@^19`, `d3-scale`, `d3-shape` | `@negaresh/charts/styles.css` |
| `@negaresh/assessment` | 12 assessment flow, calm/professional result, & A4 `PrintLayout` components | `react@^19`, `react-dom@^19`, `@negaresh/charts` | `@negaresh/assessment/styles.css` |
| `@negaresh/patterns` | 45 product patterns across 6 domains (commerce, licensing, editorial, courses, shells, org) | `react@^19`, `react-dom@^19`, `@negaresh/react` | `@negaresh/patterns/styles.css` |
| `@negaresh/keycloak-theme` | Unified Keycloak 26+ login theme (React library + Keycloakify JAR) | `react@^19`, `react-dom@^19`, `keycloakify@11.16.4` | `@negaresh/keycloak-theme/styles.css` |
| `@negaresh/brand-ravanma` | `DocsManifest` extension contract for Ravanma brand art (placeholder) | None | — |
| `@negaresh/theme-ravanma` | Ravanma theme token placeholder (`private: true` until brand stage, D-37) | None | `@negaresh/tokens/ravanma.css` |

- **Node.js floor:** `>= 22.22.2` (matches `.nvmrc` and `node:22.23.5-alpine` runtime).
- **Browser floor (`docs/04-stack.md`):** Evergreen browsers (last 2 versions of Chrome, Edge, Firefox) and Safari `>= 16.4`. Graceful degradation is built in for older Android WebViews lacking `:has()` or container queries.

---

## 2. Installation & Release Distribution (Q-07 · Option C Approved)

For **v1.1.0**, all `@negaresh/*` packages keep `"private": true` and `"license": "UNLICENSED"` (retaining `ISC` in `@negaresh/icons/LICENSE` and proprietary FontIran commercial licensing in `@negaresh/theme-company/fonts/FontLicense.txt`, with `PENDING-EVALUATION` preserved for private release) and are distributed via private **GitHub Releases** as offline `.tgz` tarballs alongside `negaresh-keycloak-theme.jar`, `negaresh-design-system-skill.zip`, and `SHA256SUMS.txt` (docs container image published at `ghcr.io/hramin/negaresh-design-system-docs:1.1.0`).

> **Proprietary Font Restriction:** `@negaresh/theme-company` bundles unmodified commercial **Abar Pro 2.2** font files (`fonts/Abar-VF.woff2`) and MUST remain strictly private (`"private": true`, `"license": "UNLICENSED"`). Never publish `@negaresh/theme-company` or `negaresh-keycloak-theme.jar` to public npm, public CDNs, or public repositories.

### 2.1 Approved v1.1.0 Install (Option C — Offline Release Tarballs)

1. Download the `v1.1.0` `.tgz` files (and optionally `negaresh-keycloak-theme.jar` / `negaresh-design-system-skill.zip`) plus `SHA256SUMS.txt` from **GitHub Release `v1.1.0`** into `./vendor/nds-1.1.0/` in your product repo and verify checksums:
   ```bash
   (cd vendor/nds-1.1.0 && sha256sum --ignore-missing -c SHA256SUMS.txt)
   ```
2. Map `@negaresh/*` transitive workspace references in the product repo's `pnpm-workspace.yaml` (pnpm 12) so internal dependencies resolve 100% locally without contacting a public registry:
   ```yaml
   overrides:
     "@negaresh/tokens": "file:./vendor/nds-1.1.0/negaresh-tokens-1.1.0.tgz"
     "@negaresh/theme-company": "file:./vendor/nds-1.1.0/negaresh-theme-company-1.1.0.tgz"
     "@negaresh/utils": "file:./vendor/nds-1.1.0/negaresh-utils-1.1.0.tgz"
     "@negaresh/icons": "file:./vendor/nds-1.1.0/negaresh-icons-1.1.0.tgz"
     "@negaresh/react": "file:./vendor/nds-1.1.0/negaresh-react-1.1.0.tgz"
     "@negaresh/charts": "file:./vendor/nds-1.1.0/negaresh-charts-1.1.0.tgz"
     "@negaresh/assessment": "file:./vendor/nds-1.1.0/negaresh-assessment-1.1.0.tgz"
     "@negaresh/patterns": "file:./vendor/nds-1.1.0/negaresh-patterns-1.1.0.tgz"
   ```
3. Install only the tarballs each product requires:
   ```bash
   # Base packages (all company products: Registry, Negaresh Main Site, Test Platform)
   pnpm add \
     ./vendor/nds-1.1.0/negaresh-tokens-1.1.0.tgz \
     ./vendor/nds-1.1.0/negaresh-theme-company-1.1.0.tgz \
     ./vendor/nds-1.1.0/negaresh-utils-1.1.0.tgz \
     ./vendor/nds-1.1.0/negaresh-icons-1.1.0.tgz \
     ./vendor/nds-1.1.0/negaresh-react-1.1.0.tgz

   # Registry & Negaresh Main Site (add product patterns)
   pnpm add ./vendor/nds-1.1.0/negaresh-patterns-1.1.0.tgz

   # Psychology Test Platform (add SVG charts, assessment kit, and product patterns)
   pnpm add \
     ./vendor/nds-1.1.0/negaresh-charts-1.1.0.tgz \
     ./vendor/nds-1.1.0/negaresh-assessment-1.1.0.tgz \
     ./vendor/nds-1.1.0/negaresh-patterns-1.1.0.tgz
   ```

### 2.2 Future Private Registry Options (When Provisioned)

When migrating later from offline tarballs to a private npm registry, keep access strictly private (`"access": "restricted"` — never public npm, because `@negaresh/theme-company` bundles commercial Abar Pro fonts) and configure `.npmrc`:

```ini
# Option A — GitHub Packages (if product CI runs on GitHub Actions)
@negaresh:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}

# Option B — Self-hosted Verdaccio (if builds run strictly on-prem)
# @negaresh:registry=https://registry.internal.negaresh.ir/
# //registry.internal.negaresh.ir/:_authToken=${VERDACCIO_TOKEN}
```

---

## 3. CSS Cascade Layer Order, `ThemeProvider`, and Font Self-Hosting

### 3.1 Exact CSS Import Order (Critical for Built `1.1.0` Packages)

Built package entry points (`dist/index.js`) are side-effect-free and do **not** implicitly inject CSS. Import NDS stylesheets **once** in your root stylesheet (`src/styles.css`) in this exact order so the cascade layers (`@layer nds.reset, nds.foundation, nds.components, nds.patterns, nds.utilities;`) are established before component/pattern rules and before your product CSS:

```css
/* 1. Company theme FIRST: tokens + Abar Pro 2.2 WOFF2 + fallback metric overrides + @layer declaration + reset/foundation */
@import "@negaresh/theme-company";

/* 2. Core component styles (@layer nds.components) */
@import "@negaresh/react/styles.css";

/* 3. Optional domain stylesheets — import ONLY the packages your product installs */
@import "@negaresh/charts/styles.css";      /* Test Platform / analytics */
@import "@negaresh/assessment/styles.css";  /* Test Platform / Ravanma */
@import "@negaresh/patterns/styles.css";    /* Registry / Negaresh / Test Platform */

/* 4. Product app CSS — ALWAYS AFTER NDS imports (unlayered or in a later custom layer) */
```

> **Rule (`CLAUDE.md` §3):** Never write raw hex/rgb colours, raw spacing/font sizes, or physical CSS properties (`left`, `right`, `margin-left`, `width`, etc.) in product CSS. Consume semantic tokens (`var(--nds-bg-surface)`, `var(--nds-fg-muted)`, `var(--nds-space-4)`) and CSS logical properties (`inline-size`, `margin-inline-start`, `padding-block`).

### 3.2 Root SSR Shell (`TanStack Start` + Cookie Theme + D-94/D-97 + Font Preload)

```tsx
/// <reference types="vite/client" />
import {
  parseThemeChoice,
  ReactAriaLocalizationScript,
  readThemeCookie,
  serializeThemeCookie,
  ThemeProvider,
  themeAttribute,
} from '@negaresh/react';
import { faMessages } from '@negaresh/react/messages/fa';
import abarProWoff2 from '@negaresh/theme-company/fonts/Abar-VF.woff2?url';
import { createRootRoute, HeadContent, Outlet, Scripts } from '@tanstack/react-router';
import { createIsomorphicFn } from '@tanstack/react-start';
import { getCookie } from '@tanstack/react-start/server';
import appCss from './styles.css?url';

const getInitialTheme = createIsomorphicFn()
  .server(() => parseThemeChoice(getCookie('nds-theme')) ?? 'system')
  .client(() => readThemeCookie(document.cookie) ?? 'system');

export const Route = createRootRoute({
  beforeLoad: () => ({ theme: getInitialTheme() }),
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { name: 'color-scheme', content: 'light dark' },
    ],
    links: [
      // Self-hosted unmodified Abar Pro 2.2 variable WOFF2 (150.13 KB, zero external CDN) — preload for mobile LCP
      {
        rel: 'preload',
        as: 'font',
        type: 'font/woff2',
        href: abarProWoff2,
        crossOrigin: 'anonymous',
      },
      { rel: 'stylesheet', href: appCss },
    ],
  }),
  shellComponent: function RootDocument({ children }) {
    const { theme } = Route.useRouteContext();
    return (
      <html lang="fa" dir="rtl" data-theme={themeAttribute(theme)}>
        <head>
          <HeadContent />
          {/* Localises all 23 React Aria internal screen-reader packages to Persian before hydration (D-97) */}
          <ReactAriaLocalizationScript />
        </head>
        <body>
          <ThemeProvider
            messages={faMessages}
            defaultTheme={theme}
            onThemeChange={(choice) => {
              document.cookie = serializeThemeCookie(choice);
            }}
          >
            {children}
          </ThemeProvider>
          <Scripts />
        </body>
      </html>
    );
  },
  component: Outlet,
});
```

### 3.3 Font Self-Hosting, FontIran Licensing & Recalibrated CLS Guardrail

- `@negaresh/theme-company` bundles the official **unmodified** `fonts/Abar-VF.woff2` (`150.13 KB`, `153,728` bytes; `wght` `100–950`, `CNTR` `0–100`; Persian + Latin glyphs + OpenType `tnum` tabular figures for both Persian and Latin digits) with **zero external CDN requests**. Never subset, re-encode, or modify the proprietary WOFF2 binary.
- **Variable Contrast (`CNTR`) Presets (D-19):** `@negaresh/tokens` exposes `--nds-font-contrast-low: 0` (default on `html`, body copy, UI controls, forms, tables, 12–14 px labels), `--nds-font-contrast-mid: 40` (`h2`/`h3` section headings and mobile `h1`), and `--nds-font-contrast-high: 100` (desktop `h1` and `3xl`–`5xl` editorial/display titles). `<Text>` and `<Heading>` accept an optional `contrast="low" | "mid" | "high"` prop.
- **CLS Guardrail:** `@negaresh/theme-company/src/fonts.css` ships calibrated `@font-face` fallback metric overrides (`Abar Pro Fallback`, `Abar Pro Fallback DejaVu`, and `Abar Pro Fallback Linux`) matched to `Abar-VF.woff2` OpenType metrics (`upm=1000`, `ascent=1100`, `descent=-700`, `lineGap=0`) and restricted to the identical `unicode-range`, holding Slow 4G `font-display: swap` CLS near zero (`0.0008` on `/reference/negaresh-product`, `0.0000` on `/reference/registry-activation`).
- **FontIran Commercial License Activation (Required Before Production):**
  1. Keep `@negaresh/theme-company` strictly private (`"private": true`, `"license": "UNLICENSED"`) — never publish it to public npm or a public repository.
  2. After purchasing the FontIran Web / Corporate license, replace `PENDING-EVALUATION` with your **6-digit FontIran license code** in both `packages/theme-company/fonts/FontLicense.txt` (bundled right beside `Abar-VF.woff2`) and the preserved comment header `/*! FontIran License: ... */` directly above `@font-face` in `packages/theme-company/src/fonts.css`.
  3. **Note on Vite 8 / Lightning CSS & Per-Domain Licenses:** Vite 8's Lightning CSS minifier strips CSS comments in bundled output, and if your FontIran agreement uses per-product or per-domain license codes (rather than a single corporate/unlimited license), each consuming product app must also place its own `FontLicense.txt` in its `public/` directory (served at `/FontLicense.txt`).

---

## 4. Product-by-Product Blueprint & Reference Screen Map

### 4.1 Software Registry (`registry`)

- **Packages:** `@negaresh/tokens`, `@negaresh/theme-company`, `@negaresh/utils`, `@negaresh/icons`, `@negaresh/react`, `@negaresh/patterns`
- **Core patterns & components:** `ActivationFlow`, `MyActivations`, `CodeDisplay`, `UsageMeter`, `SerialField` / `CodeField`, `CopyButton`, `AccountShell`, `AdminShell`, `LimitEditor`, `SerialBatchGenerator`, `AlertChannels`, `AuditLog`, `GatewayPicker`, `OrderSummary`, `PaymentResult`, `DataTable`, `FilterBar`.
- **Mandatory product rules:**
  - Mobile-first from `360 px` width; support Windows app deep-links `/?s=<serial>&code=<systemCode>`.
  - Wrap every serial, system code, activation code, and phone input in `<Code>` / `<Ltr>` (Latin digits, LTR isolate, D-86) and normalise via `@negaresh/utils`.
  - Render distinct FR-11 errors (unknown serial, wrong product, revoked, limit reached), FR-12 repeat-PC banner (returns existing activation code without consuming a slot), and FR-23 effective limit source (`serial`, `customer`, `product`, `global`).
  - Prices strictly in **Toman** via `formatPrice` / `formatToman` (D-26 — never display Rials).
- **Approved reference screens to adapt:**
  - `/reference/registry-activation` (`?state=default|error|success|limit`)
  - `/reference/registry-my-activations` (`?state=list|buy|success|empty`)
  - `/reference/admin-serials` and `/reference/admin-serials/N25AG-EMV0K`

### 4.2 Negaresh Main Site — Shop, Magazine, Experts & Courses (`negaresh`)

- **Packages:** `@negaresh/tokens`, `@negaresh/theme-company`, `@negaresh/utils`, `@negaresh/icons`, `@negaresh/react`, `@negaresh/patterns`
- **Core patterns & components:**
  - *Shop:* `Price`, `ProductCard`, `ProductPage`, `Wishlist`, `Cart`, `OrderSummary`, `Checkout`, `GatewayPicker`, `PaymentResult`, `OrderDetail`, `Invoice` (A4 `14×10 mm` print).
  - *Magazine & Experts:* `ContentCard` (article/post/quote/poll), `BlogFeed`, `ContentBlocks` (11 JSON block types incl. `CalloutBox` ×4 and `ContentCallout` ×3), `ArticlePage`, `Poll`, `ExpertDirectory`, `ExpertProfile`, `VerifiedBadge`, `WriterWorkspace` (bring-your-own editor via `editorSlot`, Q-04), `ReviewQueue`, `DiffView`.
  - *Courses & Account:* `CoursePage`, `CoursePlayer`, `LessonNav`, `CourseProgress` (90% completion rule), `MyCourses`, `AccountShell`, `AccountContacts`, `AdminShell`, `SettingsPage`, `NotificationTemplatesEditor`.
- **Mandatory product rules:**
  - Public SSR pages must meet `LCP < 2.5 s` on mobile with zero hydration warnings.
  - Never expose expert phone numbers or private email addresses on public directory/profile views.
  - Use `ToastProvider placement="top-end"` on mobile pages with a sticky bottom purchase/action bar so notifications never obscure the CTA.
- **Approved reference screens to adapt:**
  - `/reference/negaresh-product` (`?state=default|in-cart|out-of-stock`)
  - `/reference/negaresh-article` (`?poll=open|voted`)
  - `/reference/negaresh-expert`

### 4.3 Psychology Test Platform (`test-platform`)

- **Packages:** `@negaresh/tokens`, `@negaresh/theme-company`, `@negaresh/utils`, `@negaresh/icons`, `@negaresh/react`, `@negaresh/charts`, `@negaresh/assessment`, `@negaresh/patterns`
- **Core components & patterns:**
  - *Answering & Flow:* `StartForm` (schema-driven demographics + Jalali birth date + campaign blockers), `ResumeOrRestart` (guarded `AlertDialog`), `AnswerPage`, `AnswerProgress` (`role="status"` live announcements), `QuestionItem` (`<fieldset>`/`<legend>` + real `<input type="radio">`), `SubmittedPage` (stripped campaign completion).
  - *Results, Charts & Print:* `ResultSummary`, `ScoreTable`, `InterpretationBlock`, `ResultChart` (`/api/v1` declarative chart adapter), `ChartFrame`, `IntervalBar`, `ProfileLine`, `Bar`, `Radar`, `Gauge`, `Sparkline`, `ReportStatus` (`none`/`pending`/`ready`/`failed`/`purged`), `PrintLayout` (A4 `14×10 mm`, `forceLightPaper`).
  - *Catalog & Org Workspaces:* `TestCatalog`, `TestDashboard`, `CampaignBuilder`, `ShareLinkPanel`, `RosterImport`, `SeatMeter`, `CampaignParticipants`, `OrgWallet`, `B2BPanel`.
- **Mandatory clinical & print rules:**
  - Pass `mode="calm"` on adolescent/parent views — strictly **zero** `[data-tone="danger"]`, `[data-tone="severe"]`, or `[data-accent="danger"]` styling anywhere on screen or in print.
  - Always pair `Radar` charts with `tableMode="visible"` (D-67) and ensure every chart remains readable with JS disabled via its native `<details>` table alternative.
  - Keep `forceLightPaper` enabled on `PrintLayout` for identical screen-vs-A4-PDF parity (`0.000%` visual diff verified in P5 and P8 Wave 4).
- **Approved reference screens to adapt:**
  - `/reference/test-platform-flow` (`?state=start|answering|submitted|result|print`)
  - `/reference/assessment-report?fixture=wellbeing-8&mode=calm` (calm A4 PDF)
  - `/reference/assessment-report?fixture=mmpi-teen-13&mode=professional` (professional A4 PDF)

### 4.4 Keycloak 26+ Login Theme JAR Deployment (`@negaresh/keycloak-theme`)

- **Build artifact:** `pnpm --filter @negaresh/keycloak-theme build:jar` (requires OpenJDK 21 + Maven 3.9+) produces `packages/keycloak-theme/dist_keycloak/negaresh-keycloak-theme.jar` targeting Keycloak 26+.
- **Deployment steps:**
  1. Copy `negaresh-keycloak-theme.jar` into `/opt/keycloak/providers/` (or mount read-only in Docker/Kubernetes) and run `/opt/keycloak/bin/kc.sh build` for production images.
  2. In Keycloak Admin Console → **Realm settings → Themes**: set **Login theme = `negaresh`**.
  3. In **Realm settings → Localization**: enable **Internationalization = On**, **Supported locales = `fa`**, **Default locale = `fa`**.
- **Custom SPI FreeMarker contracts (`src/login/KcContext.ts`):**
  - `login-phone.ftl`: optional `phone`, `passwordLoginUrl`, `registrationUrl`, `rateLimitedSeconds`, `phoneFieldName` (default `phone`).
  - `login-sms-otp.ftl`: optional `phone`, `maskedPhone`, `resendCooldownSeconds` (default `60`), `codeExpiryMinutes` (default `2`), `changePhoneUrl`, `expired`, `rateLimitedSeconds`, `otpFieldName` (default `code`).
  - `verify-mobile.ftl`: optional `step` (`'phone' | 'otp'`), `phone`, `maskedPhone`, `isMigratedUser`, `resendCooldownSeconds`, `codeExpiryMinutes`, `changePhoneUrl`, `logoutUrl`.
- **Reference preview:** `/reference/keycloak-login` (`?screen=phone-signin|phone-otp|password-signin|forgot-password|register|verify-mobile|two-factor-setup|error|info`).

### 4.5 Ravanma Brand-Package Extension Point (`@negaresh/brand-ravanma`, `@negaresh/theme-ravanma`)

- Ravanma reuses `@negaresh/react`, `@negaresh/charts`, `@negaresh/assessment`, `@negaresh/icons`, and `@negaresh/utils` unchanged (with full LTR logical-property readiness for `en-US` per D-30, where `ThemeProvider` leaves non-Persian React Aria strings untouched per D-97).
- All painted art, illumination, frames, and Ravanma-specific tokens remain strictly inside `@negaresh/brand-ravanma` and `@negaresh/theme-ravanma` — never imported by Core or `@negaresh/theme-company` (D-24, D-77).
- `@negaresh/brand-ravanma/docs.manifest` exports the frozen `DocsManifest` contract so Ravanma registers its own `/brands/ravanma/*` docs section in `apps/docs` without touching docs shell code.

---

## 5. Standalone Product-App Bundle Hygiene (Stack-Lock Guardrail #2)

P8 Wave 2 measured the locked TanStack Start `1.169.5` + React `19.3.1` + Vite `8.3.8` stack on `/reference/negaresh-product`:

| Asset | Measured Size | Budget (`docs/quality.md`) | Status |
| --- | --- | --- | --- |
| `@negaresh/tokens` `company.css` | `5.80 KB` raw / **`1.49 KB` gzip** | `≤ 8 KB` gzip | PASS |
| `@negaresh/react` CSS (all 74 components) | `209.92 KB` raw / **`25.20 KB` gzip** | `≤ 40 KB` gzip | PASS |
| `@negaresh/patterns` CSS | `25.55 KB` raw / **`3.97 KB` gzip** | — | — |
| `Abar-VF.woff2` (unmodified variable `wght` + `CNTR`) | **`150.13 KB`** raw (`150.17 KB` gzip) | `≤ 160 KB` | PASS |
| `/reference/negaresh-product` route chunks | **`6.93 KB` gzip JS + `1.21 KB` gzip CSS** | — | — |

In `apps/docs`, cold transfer reached `632.71 KB` gzip JS **only** because `apps/docs`'s root shell eagerly imports the documentation search index, 257-symbol `props.json`, and playground registries. Standalone product apps **must** enforce these hygiene rules:

1. **Zero docs/fixture imports in production bundles:** Never import `@negaresh/*/fixtures` or `apps/docs` search/catalog code in product routes; import components via named ESM exports from `@negaresh/react`, `@negaresh/patterns`, `@negaresh/charts`, and `@negaresh/assessment` so Vite/Rolldown tree-shakes unused components cleanly (`preserveModules: true`, `sideEffects: ["*.css"]`).
2. **Route-level code splitting:** Keep heavy admin/form components (`DataTable`, `DatePicker`, `FileUpload`, `IntervalBar`, `Radar`) on lazy TanStack Router routes so storefront/landing/activation routes stay lean.
3. **Import only needed stylesheets:** E.g., Registry and Negaresh Shop do **not** import `@negaresh/charts/styles.css` or `@negaresh/assessment/styles.css`.
4. **On-prem nginx compression & caching (`docs/03-architecture.md` §9):**
   - Enable HTTP/2 + Brotli (or gzip level 6) for `.js`, `.css`, `.svg`, and SSR HTML.
   - Serve `/assets/*` (including hashed `Abar-VF-*.woff2`) with `Cache-Control: public, max-age=31536000, immutable`.
   - Zero external font/icon/script CDNs.

---

## 6. Release Highlights & Migration Notes for v1.1.0

### 6.1 What's New in v1.1.0 (Waves 1–3)
- **Abar Pro 2.2 Variable Typography & `CNTR` Contrast (`@negaresh/tokens`, `@negaresh/theme-company`, `@negaresh/react`, `@negaresh/keycloak-theme`, `@negaresh/assessment`):** Replaced interim Vazirmatn with official unmodified self-hosted `Abar-VF.woff2` (`150.13 KB`, `wght 100–950`, `CNTR 0–100`), added `--nds-font-contrast-low/mid/high` tokens (121 CSS variables total) and `<Text>`/`<Heading>` `contrast="low" | "mid" | "high"`, added FontIran license slots (`PENDING-EVALUATION` preserved for this private release), and recalibrated Slow 4G fallback overrides (verified `CLS=0.0008 < 0.01`).
- **Accessible Jalali Calendar Selectors & Compliance (`@negaresh/react`, `@negaresh/charts`, `@negaresh/patterns`):** Added keyboard-accessible Jalali year and month `Select` dropdowns to the `Calendar` / `DatePicker` header with Persian `faMessages` labels, standardized Persian brand naming to «نگرش» / «نگرش برتر سپاهان», and resolved CSS cascade, RTL logical property, `prefers-reduced-motion`, and i18n audit findings.
- **Docs Shell & Visual Baselines (`@negaresh/docs`):** Reorganized the docs sidebar into 7 collapsible Persian categories with an NDS `Sheet` mobile drawer, fixed extra vertical scroll and scroll chaining (`overscroll-behavior: contain`, `overflow-inline: clip`), and regenerated and verified all 671 pinned Playwright visual baselines in `mcr.microsoft.com/playwright:v1.65.0-noble`.

### 6.2 From Legacy Company Stacks (D-31, D-32, D-80, D-83)
- **Colours & Typography:** Legacy green (`#00a379`) and `IRANSansX` are superseded by the NDS deep teal (`--nds-accent-default`), warm sand (light) / blue-green ink (dark) semantic tokens, and self-hosted **Abar Pro 2.2** (`Abar-VF.woff2`, `wght 100–950`, `CNTR 0–100`, commercial FontIran license).
- **Frameworks:** Legacy HTMX, Next.js prototypes, and Test Platform Jinja templates are not targeted by NDS. Product apps build on **TanStack Start 1.x + React 19** consuming `/api/v1` OpenAPI JSON contracts (D-28, D-83).
- **Currency (D-26):** Registry's legacy Rial display is overridden to **Toman** across all UI surfaces (`formatPrice` / `formatToman` from `@negaresh/utils`); backend APIs remain responsible for gateway Rial conversion.

### 6.3 From Monorepo `@negaresh/source` to Built `1.1.0` Packages
- Inside this monorepo, `apps/docs` enables the `@negaresh/source` Vite resolve condition to compile workspace `.tsx` and `.module.css` directly.
- External product repos consume standard `"default"` (`dist/*.js`) + `"types"` (`dist/types/*.d.ts`) exports and **must** explicitly add `@import "@negaresh/react/styles.css";` (plus optional `charts`/`assessment`/`patterns` stylesheets) after `@import "@negaresh/theme-company";` (see §3.1).

### 6.4 v1.x Semver & API Stability Contract
- All exported React components, props (`props.json`, 257 symbols), CSS custom properties (`121` `--nds-*` variables), utility signatures, and `DocsManifest` types remain backwards-compatible across `1.x`.
- Future changes are tracked via Changesets (`pnpm changeset`) on `nds-development`; breaking changes require `2.0.0`.

---

## 7. Pre-Production Real-Device QA Checklist (`docs/quality.md`)

Automated CI validates WCAG 2.2 AA (`axe-core` = 0 violations), `671` pinned visual baselines in Docker, A4 PDF parity (`0.000%`), and simulated Slow 4G Web Vitals (`CLS 0.0008`). Product teams **must** complete this manual physical-device sign-off before production launch:

| # | Check | Target Environment | Verification Criteria | Sign-Off |
| --- | --- | --- | --- | --- |
| 1 | Screen reader (Desktop RTL) | **NVDA + Firefox** (Windows) | Persian landmarks, `SkipLink`, React Aria D-97 dismiss/dialog/calendar labels, `AnswerProgress` polite live announcements, `FormErrorSummary` jump-to-field focus | `[ ]` |
| 2 | Screen reader (iOS RTL) | **VoiceOver + Safari** (iOS) | Swipe navigation order in RTL, `Sheet` bottom-sheet focus trap, `Tabs`/`Accordion`/`RadioGroup` announcements, `OTPField` digit input | `[ ]` |
| 3 | Screen reader (Android RTL) | **TalkBack + Chrome** (Android) | RTL focus order, `ChoiceCard` & `QuestionItem` `<fieldset>`/`<legend>` announcements, `ChartFrame` `<details>` data table reading | `[ ]` |
| 4 | Low-end Android handset performance | **Physical low-end Android** on throttled 3G/4G | Reference pages meet `LCP < 2.5 s`, `CLS < 0.1`, `INP < 200 ms`; verify older Android WebView graceful degradation (`:has()`, container queries) | `[ ]` |
| 5 | Real Windows High Contrast | **Windows Contrast Themes** (`forced-colors: active`) | Visible borders, focus rings, radio/checkbox checked states, disabled vs enabled states, and SVG chart lines/markers remain legible | `[ ]` |
| 6 | Zoom & narrow reflow | **200% browser zoom** + **320 px CSS viewport** | Zero horizontal page scroll (WCAG 2.2 `1.4.10`), zero clipped labels/buttons, all interactive targets `>= 44×44 px` | `[ ]` |
| 7 | Native SMS OTP autofill | **iOS Safari** & **Android Chrome** (real SMS) | `OTPField` and Keycloak `PhoneSignIn` (`autocomplete="one-time-code"`, `inputMode="numeric"`) autofill all 6 digits cleanly and handle Persian/Arabic digit paste | `[ ]` |
| 8 | Live Keycloak 26+ realm E2E | **Staging Keycloak 26.x** with `negaresh-keycloak-theme.jar` | Phone OTP login, 60-s resend cooldown, 2-min expiry, password login, SMS recovery, migrated-user `verify-mobile`, and staff TOTP setup | `[ ]` |

---

## 8. Portable AI Agent Skill (Antigravity & Claude Code + Context7)

NDS v1.1.0 ships a zero-server, self-contained **Agent Skill** (`skills/negaresh-design-system/` in this repository and `negaresh-design-system-skill.zip` on GitHub Releases) bundling:
- `SKILL.md` — concise package map, CSS cascade import order, SSR shell recipe, and mandatory NDS rules (`--nds-*` tokens, logical CSS, D-26 Toman, D-77 zero resting shadows, D-86 `<Code>`/`<Ltr>`, D-94/D-97 localization, WCAG 2.2 AA).
- `references/handoff-v1.md` — full product-team hand-off & per-product integration guide.
- `references/props.json` — auto-generated TypeScript AST API inventory for all **257** exported symbols across `@negaresh/react`, `@negaresh/charts`, `@negaresh/assessment`, `@negaresh/patterns`, and `@negaresh/keycloak-theme`.

### 8.1 Install in Antigravity

Unzip `negaresh-design-system-skill.zip` (it extracts a single `negaresh-design-system/` directory) into either a project workspace or your global skills folder:

```bash
# Project-scoped (committed into the product repo for every team member)
mkdir -p .agents/skills
unzip -o negaresh-design-system-skill.zip -d .agents/skills/

# Global / user-scoped (available across all local workspaces)
mkdir -p ~/.gemini/antigravity/skills
unzip -o negaresh-design-system-skill.zip -d ~/.gemini/antigravity/skills/
```

### 8.2 Install in Claude Code

```bash
# Project-scoped (committed into the product repo)
mkdir -p .claude/skills
unzip -o negaresh-design-system-skill.zip -d .claude/skills/

# Global / user-scoped
mkdir -p ~/.claude/skills
unzip -o negaresh-design-system-skill.zip -d ~/.claude/skills/
```

*(If you have a local checkout of `negaresh-design-system`, you can also copy `skills/negaresh-design-system/` directly into any of the target skill directories above.)*

### 8.3 Using NDS Skill Side-by-Side with Context7

Keep **Context7** active for third-party libraries and use the **NDS Skill** + installed `node_modules/@negaresh/*/dist/**/*.d.ts` for Negaresh packages. Add this snippet to a new product repository's `AGENTS.md` and/or `CLAUDE.md`:

```markdown
## Library Documentation & Design System Lookup

- **Third-party libraries** (React Aria Components, TanStack Start/Router/Query/Form, Zod, Vite, Vitest, Playwright, d3): query **Context7** for the exact version pinned in `package.json`.
- **Negaresh Design System (`@negaresh/*`)**: load the `negaresh-design-system` skill (`.agents/skills/negaresh-design-system/` or `.claude/skills/negaresh-design-system/`) and verify exact exported types in `node_modules/@negaresh/*/dist/**/*.d.ts` plus `references/props.json` and `references/handoff-v1.md`.
```
