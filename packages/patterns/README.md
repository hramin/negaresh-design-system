# `@negaresh/patterns`

45 approved product patterns composed from `@negaresh/react`, `@negaresh/icons`, and `@negaresh/utils` across 6 product domains: Commerce, Licensing & Registry, Content & Editorial, Courses, Account & Admin Shells, and Test Platform Catalog/Org Workspaces. Pure UI — data in, callbacks out; no fetching or router lock-in.

## Usage

```css
@import "@negaresh/theme-company";
@import "@negaresh/react/styles.css";
@import "@negaresh/patterns/styles.css";
```

```tsx
import { ActivationFlow, ProductPage, ArticlePage, AccountShell, AdminShell } from '@negaresh/patterns';
import { faPatternMessages } from '@negaresh/patterns/messages/fa';
```

## Exports

- `.` — Commerce, licensing, editorial, expert/writer, course, account/admin shell, and test-platform workspace patterns.
- `./messages/fa` — Typed Persian pattern messages (`PatternMessages`, `faPatternMessages`).
- `./fixtures` — Deterministic Persian reference fixtures for prototyping and visual/integration tests.
- `./styles.css` — Pre-built pattern stylesheet scoped inside `@layer nds.patterns`.
