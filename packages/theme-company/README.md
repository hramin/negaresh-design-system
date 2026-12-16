# `@negaresh/theme-company`

Company theme for Negaresh main site, Registry, and Test platform (**نگرش برتر سپاهان**): imports `@negaresh/tokens/company.css`, self-hosted **Abar Pro 2.2** variable font with calibrated `@font-face` fallback metric overrides, and `@layer nds.reset, nds.foundation, nds.components, nds.patterns, nds.utilities` base styles. Light and dark modes included.

## Usage

```css
/* Always import first, before package stylesheets and product app CSS */
@import "@negaresh/theme-company";
@import "@negaresh/react/styles.css";
```

Set `data-theme="light"` or `data-theme="dark"` on `<html>` to override the OS preference (omitting `data-theme` follows `prefers-color-scheme`).

## Font, Variable Axes & CLS Guardrail

- `fonts/Abar-VF.woff2`: Official **unmodified** Abar Pro 2.2 variable WOFF2 (`150.13 KB`, `wght` `100–950`, `CNTR` `0–100`, Persian + Latin glyphs + OpenType `tnum` tabular figures for both Persian and Latin digits). Do **not** subset, re-encode, or modify this file.
- **Variable Contrast (`CNTR`) Defaults:**
  - `Low` (`--nds-font-contrast-low: 0`) on `html`, body copy, UI controls, forms, tables, and 12–14 px labels for crisp legibility.
  - `Mid` (`--nds-font-contrast-mid: 40`) on `h2`/`h3` section headings and mobile `h1`.
  - `High` (`--nds-font-contrast-high: 100`) on desktop `h1` and display/editorial titles.
- `src/fonts.css`: includes calibrated `"Abar Pro Fallback"` (`Noto Sans Arabic`/`Tahoma`/`Geeza Pro`/`Arial`), `"Abar Pro Fallback DejaVu"` (`DejaVu Sans`), and `"Abar Pro Fallback Linux"` (`FreeSerif`) `@font-face` rules (`size-adjust`, `ascent-override`, `descent-override`, `line-gap-override: 0%`) matched to `Abar-VF.woff2` OpenType metrics (`upm=1000`, `ascent=1100`, `descent=-700`, `lineGap=0`) and restricted to the identical `unicode-range` so Slow 4G `font-display: swap` CLS stays `< 0.01`.
- Preload `@negaresh/theme-company/fonts/Abar-VF.woff2` in `<head>` for optimal LCP.

## FontIran Commercial Licensing & Private Distribution

> **Strictly Private Package:** `@negaresh/theme-company` bundles proprietary **Abar Pro 2.2** font files from FontIran (`https://fontiran.com/licenses`). Keep `"private": true` and `"license": "UNLICENSED"` at all times — **never** publish this package or its font binaries to public npm, public CDNs, or public repositories.

1. **Before production release**, purchase the FontIran Web / Corporate license for Abar Pro 2.2 and insert your **6-digit FontIran license code** in two locations:
   - `packages/theme-company/fonts/FontLicense.txt` (directly alongside `Abar-VF.woff2`; included in package `files`)
   - The preserved minifier-safe CSS header `/*! FontIran License: PENDING-EVALUATION ... */` directly above `@font-face` in `packages/theme-company/src/fonts.css`
2. **Per-product / per-domain licenses:** If your FontIran agreement uses separate per-product or per-domain license codes rather than a single corporate/unlimited license, each consuming product app must also place its own `FontLicense.txt` in its `public/` directory (served at `/FontLicense.txt`).
