# @negaresh/theme-company

## 1.0.0

### Major Changes

- Initial v1.0.0 frozen public release of the shared Negaresh company theme (light, dark, and OS-default `prefers-color-scheme`).
- Bundles `@negaresh/tokens/company.css`, self-hosted `vazirmatn-subset.woff2` (69.91 KB, OFL, zero external CDN), and `@layer nds.reset, nds.foundation, nds.components, nds.patterns, nds.utilities`.
- Includes calibrated `@font-face` fallback metric overrides (`Vazirmatn Fallback` / `Vazirmatn Fallback Linux`) reducing Slow 4G font-swap CLS from `0.2327` to `0.0008` with zero impact on loaded renders.
