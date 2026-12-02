# `@negaresh/theme-company`

Company theme for Negaresh main site, Registry, and Test platform: imports `@negaresh/tokens/company.css`, self-hosted Vazirmatn subset font with calibrated `@font-face` fallback metric overrides, and `@layer nds.reset, nds.foundation, nds.components, nds.patterns, nds.utilities` base styles. Light and dark modes included.

## Usage

```css
/* Always import first, before package stylesheets and product app CSS */
@import "@negaresh/theme-company";
@import "@negaresh/react/styles.css";
```

Set `data-theme="light"` or `data-theme="dark"` on `<html>` to override the OS preference (omitting `data-theme` follows `prefers-color-scheme`).

## Font & CLS Guardrail

- `fonts/vazirmatn-subset.woff2`: Vazirmatn 33.0.3 variable (`wght` 100–900, OFL, see `fonts/OFL.txt`), subset to Persian + Basic Latin + punctuation with `scripts/subset-font.sh` (`69.91 KB`, budget `90 KB`).
- `src/fonts.css`: includes calibrated `"Vazirmatn Fallback"` and `"Vazirmatn Fallback Linux"` `@font-face` rules (`size-adjust`, `ascent-override`, `descent-override`, `line-gap-override: 0%`) restricted to the identical `unicode-range` so Slow 4G `font-display: swap` layout shift stays well below `0.1` (`0.0008` measured) with zero impact on loaded renders.
- Preload `@negaresh/theme-company/fonts/vazirmatn-subset.woff2` in `<head>` for optimal LCP.
