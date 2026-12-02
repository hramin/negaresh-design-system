# `@negaresh/react`

Core React 19 components for the Negaresh Design System (NDS), built on React Aria Components (`1.22.1`) with CSS Modules in `@layer nds.components`, RTL logical properties, light/dark semantic tokens, and SSR safety.

## Usage

Import the company theme first, then `@negaresh/react/styles.css`, and wrap your app in `ThemeProvider` with Persian messages (`faMessages`) and `<ReactAriaLocalizationScript />` in `<head>` (D-94, D-97):

```css
@import "@negaresh/theme-company";
@import "@negaresh/react/styles.css";
```

```tsx
import { Button, ReactAriaLocalizationScript, ThemeProvider } from '@negaresh/react';
import { faMessages } from '@negaresh/react/messages/fa';
```

## Exports

- `.` — 74 approved Core components across Foundations, Actions, Inputs, Feedback & Status, Overlays, Navigation, and Data Display.
- `./messages/fa` — Typed Persian message catalogue (`NdsMessages`, `faMessages`).
- `./styles.css` — Pre-built component stylesheet scoped inside `@layer nds.components`.

See `/components` on the NDS docs site and `docs/handoff-v1.md` for full integration instructions.
