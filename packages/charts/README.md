# `@negaresh/charts`

Server-rendered SVG data visualization components for NDS, built on `d3-scale` (`4.0.3`) and `d3-shape` (`3.2.1`) for pure math/path generation (zero d3 DOM access), semantic `--nds-viz-*` tokens, JS-free `<details>` data table alternatives, and A4 print parity.

## Usage

```css
@import "@negaresh/theme-company";
@import "@negaresh/react/styles.css";
@import "@negaresh/charts/styles.css";
```

```tsx
import { ChartFrame, IntervalBar, ProfileLine, Bar, Radar, Gauge, Sparkline } from '@negaresh/charts';
import { faChartMessages } from '@negaresh/charts/messages/fa';
```

## Exports

- `.` — `ChartFrame`, `ReferenceLine`, `Band`, `IntervalBar`, `ProfileLine`, `Bar`, `Radar`, `Gauge`, `Sparkline`.
- `./messages/fa` — Typed Persian chart strings (`ChartMessages`, `faChartMessages`).
- `./styles.css` — Pre-built chart stylesheet scoped inside `@layer nds.components`.
