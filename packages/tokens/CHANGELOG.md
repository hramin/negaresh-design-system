# @negaresh/tokens

## 1.1.0

### Minor Changes

- Migrated primary font family tokens (`--nds-font-sans`) from Vazirmatn to self-hosted **Abar Pro 2.2** with calibrated fallback stack.
- Added variable optical contrast (`CNTR`) typography tokens (`--nds-font-contrast-low: 0`, `--nds-font-contrast-mid: 40`, `--nds-font-contrast-high: 100`), bringing the exported token count to 121 CSS custom properties (all 56 WCAG 2.2 AA contrast pairs verified in light and dark modes).

## 1.0.0

### Major Changes

- Initial v1.0.0 frozen public release of NDS DTCG 2025.10 design tokens built with Style Dictionary v5.
- 118 semantic and foundation CSS variables for light (warm sand) and dark (blue-green ink) modes with 56 automated WCAG 2.2 AA contrast pairs.
- Exports `@negaresh/tokens` (typed `tokens` JS/TS map), `@negaresh/tokens/company.css`, `@negaresh/tokens/ravanma.css`, `tokens.json`, and `contrast.json`.
