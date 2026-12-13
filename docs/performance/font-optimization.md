# Font Optimization Report

**Date:** 2026-12-13  
**Branch:** `perf/public-site-optimization`  
**Commit:** `7a999fb` (`perf(fonts): self-host critical typography`)

## 1. Before vs. After

| Metric | Before | After |
|---|---|---|
| External font hosts | `fonts.googleapis.com`, `fonts.gstatic.com` | **0** |
| External font requests | 2+ (CSS + WOFF2 chunks) | **0** |
| Local font asset | None for Vazirmatn | `public/fonts/Vazirmatn-Variable.woff2` (`109 KB`) |
| `font-display` | `swap` (via Google CSS) | `swap` (local `@font-face`, `100 900`) |
| Preload | None | `<link rel="preload" href="/fonts/Vazirmatn-Variable.woff2" as="font" type="font/woff2" crossorigin />` |

## 2. Implementation Details

- Removed `<link rel="preconnect">` and `<link href="https://fonts.googleapis.com/...">` from `index.html`.
- Removed `@import url('https://fonts.googleapis.com/...')` from `src/index.css`.
- Added local `@font-face` for `'Vazirmatn'` (`woff2-variations`, `font-weight: 100 900`, `font-display: swap`).
- Verified Persian and Latin character rendering across all 23 sitemap routes.
