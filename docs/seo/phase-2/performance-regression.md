# Performance Regression Check

## Preserved Optimizations (`VERIFIED`)

- Self-hosted `Vazirmatn-Variable.woff2` preload preserved in `index.html`.
- No Google Fonts requests introduced.
- Lazy route loading (`React.lazy` + `Suspense`) preserved in `src/App.jsx`.
- `LazyMotion` with `domAnimation` and `<MotionConfig reducedMotion="user">` preserved.
- No blocking authentication gate introduced.
- Changes are strictly limited to SEO metadata, static HTML generation, routing/header config, and `X-Robots-Tag` on the API worker.

## Lighthouse Status (`UNVERIFIED`)

- Live 3-run Lighthouse mobile/desktop benchmark was **not** executed in this session to avoid fabricating metrics. Prior baseline artifacts remain in `docs/performance/evidence/`. Re-run Lighthouse post-deployment if required by release sign-off.
