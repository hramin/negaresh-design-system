# @negaresh/theme-company

## 1.1.0

### Minor Changes

- Replaced interim Vazirmatn with official unmodified self-hosted **Abar Pro 2.2** variable font (`fonts/Abar-VF.woff2`, `150.13 KB`, `wght 100–950`, `CNTR 0–100`) and added `CNTR` heading/body typography rules in `src/base.css`.
- Added proprietary FontIran license slots (`fonts/FontLicense.txt` and preserved CSS comment header in `src/fonts.css`, kept at `PENDING-EVALUATION` for this private release; package remains strictly `private: true` / `UNLICENSED`).
- Recalibrated `@font-face` fallback metric overrides (`Abar Pro Fallback`, `Abar Pro Fallback DejaVu`, `Abar Pro Fallback Linux`) matching Abar Pro OpenType metrics (`upm=1000`, `ascent=1100`, `descent=-700`), holding Slow 4G font-swap CLS at `0.0008` (`< 0.01`).

## 1.0.0

### Major Changes

- Initial v1.0.0 frozen public release of the shared Negaresh company theme (light, dark, and OS-default `prefers-color-scheme`).
- Bundles `@negaresh/tokens/company.css`, self-hosted `vazirmatn-subset.woff2` (69.91 KB, OFL, zero external CDN), and `@layer nds.reset, nds.foundation, nds.components, nds.patterns, nds.utilities`.
- Includes calibrated `@font-face` fallback metric overrides (`Vazirmatn Fallback` / `Vazirmatn Fallback Linux`) reducing Slow 4G font-swap CLS from `0.2327` to `0.0008` with zero impact on loaded renders.
