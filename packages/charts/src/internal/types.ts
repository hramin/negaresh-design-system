/** Reading direction for chart axes (`'rtl'` default for Persian; `'ltr'` for Ravanma/English). */
export type ChartDirection = 'rtl' | 'ltr';

/** Audience severity mode: clinical professional vs calm taker/parent view (data-viz.md). */
export type ChartMode = 'professional' | 'calm';

/** Semantic assessment severity level. */
export type ChartSeverity = 'ok' | 'caution' | 'severe';

/** 1-based data-viz palette index matching `--nds-viz-1` through `--nds-viz-6`. */
export type VizToneIndex = 1 | 2 | 3 | 4 | 5 | 6;
