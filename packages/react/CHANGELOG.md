# @negaresh/react

## 1.1.0

### Minor Changes

- Added accessible Jalali year and month selector controls (`Select` dropdowns with keyboard navigation and Persian `faMessages` labels) to the `Calendar` / `DatePicker` header.
- Added optional `contrast="low" | "mid" | "high"` prop on `Text` and `Heading` for Abar Pro 2.2 variable `CNTR` contrast presets.
- Resolved CSS cascade, RTL logical property, `prefers-reduced-motion`, and i18n audit findings across `Link`, `ToggleButton`, and `LogoSlot`, and standardized Persian brand naming to «نگرش» / «نگرش برتر سپاهان».

## 1.0.0

### Major Changes

- Initial v1.0.0 frozen public release of 74 approved Core React 19 components built on React Aria Components (`1.22.1`) across Foundations, Actions, Inputs, Feedback & Status, Overlays, Navigation, and Data Display.
- Ships `@negaresh/react/messages/fa` (D-94), complete 23-package Persian React Aria screen-reader localization (`ReactAriaLocalizationScript`, D-97), and `@negaresh/react/styles.css` in `@layer nds.components`.
- SSR-safe, RTL logical properties only, WCAG 2.2 AA verified, zero raw colour/dimension values.
