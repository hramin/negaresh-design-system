# Typography

## Typeface

One universal family everywhere (D-19, D-33): **Abar Pro 2.2** variable (`Abar-VF.woff2`, official unmodified FontIran binary, `150.13 KB`, `wght` `100–950`, `CNTR` `0–100`) bundled privately in `@negaresh/theme-company`. Codes use the system monospace stack (`--nds-font-code`). Never mix a second display face.

> **FontIran Commercial License & Private Distribution:** `@negaresh/theme-company` bundles proprietary Abar Pro 2.2 font files and MUST remain `"private": true` (`"license": "UNLICENSED"`). Never subset or modify `Abar-VF.woff2`, and never publish `@negaresh/theme-company` publicly. Before production launch, replace `PENDING-EVALUATION` with the 6-digit FontIran license code in `packages/theme-company/fonts/FontLicense.txt` and `packages/theme-company/src/fonts.css` (and add a per-app `public/FontLicense.txt` if using per-product/per-domain licenses).

## Scale

Base 16 px. The scale comes from Ravanma v3 (12 · 13 · 14.5 · 16.5 · 18 · 21 · 25 · 32 · 50), rounded to whole pixels for UI.

| Token | px | Use |
| --- | --- | --- |
| `text-2xs` | 12 | Badges, table meta, chart ticks |
| `text-xs` | 13 | Captions, hints, helper text |
| `text-sm` | 14 | Secondary UI text, table cells, labels |
| `text-md` | 16 | Body, inputs, buttons |
| `text-lg` | 18 | Surface titles, lead paragraph in articles |
| `text-xl` | 21 | Section headings |
| `text-2xl` | 25 | Page title (mobile), large numbers |
| `text-3xl` | 32 | Page title (desktop) |
| `text-4xl` | 40 | Marketing headings, KPI |
| `text-5xl` | 50 | Hero only (main site landing) |

Fluid headings use `clamp()` between the mobile and desktop step; body text is never fluid.

## Weights

400 body · 500 UI labels and nav · 600 buttons and field labels · 700 headings · 800 page titles and prices. No 300 or below (thin Persian strokes break at small sizes).

## Variable Contrast (`CNTR` 0–100)

Abar Pro 2.2 exposes a custom `CNTR` (Contrast) axis (`0` to `100`) with three official `fvar`/`STAT` presets tokenised in `@negaresh/tokens`:

| Token | `CNTR` | Use |
| --- | --- | --- |
| `--nds-font-contrast-low` | `0` | Default on `html`, body copy, UI controls, forms, tables, and 12–14 px labels for crisp stroke legibility |
| `--nds-font-contrast-mid` | `40` | Section/card headings (`h2`, `h3`, `lg`–`2xl`) and mobile page titles |
| `--nds-font-contrast-high` | `100` | Desktop page titles (`h1`), editorial headings, and hero display titles (`3xl`–`5xl`) |

Apply via `font-variation-settings: "CNTR" var(--nds-font-contrast-*)` or the optional `contrast="low" | "mid" | "high"` prop on `<Text>` / `<Heading>`.

## Line height

| Token | Value | Use |
| --- | --- | --- |
| `leading-tight` | 1.35 | Headings |
| `leading-ui` | 1.6 | Controls, short UI text |
| `leading-text` | 1.9 | Running Persian text (articles, interpretations, long hints) — Persian needs more room than Latin for dots and descenders |

## Measure

Reading text is capped at **66ch**; forms at 640 px; data views use the full container.

## Persian specifics

- Use proper ZWNJ (نیم‌فاصله) in all copy: «فعال‌سازی»، «می‌شود».
- Do not letter-space Persian text. Letter-spacing is allowed only for Latin codes (`0.06–0.12em`).
- Do not use italic for Persian; emphasise with weight.
- Numbers inside Persian text use Persian digits; tabular figures (`font-variant-numeric: tabular-nums`, OpenType `tnum`) are mandatory in tables, charts, dates, prices, and counters (Abar Pro locks both Persian and Latin digits to uniform `0.75 em` width across all weights).
- Mixed-direction strings (Persian + Latin brand such as `Ravanma` or serial codes) must be isolated with `<Ltr>` / `<Code>` (`unicode-bidi: isolate`).
