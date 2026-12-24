# Playwright Production & Post-Fix Report

**Date:** 2026-12-24  
**Browser:** System Google Chrome via `playwright-core` (headless)  
**Profiles:** Desktop (`1440×900`) & Mobile (`390×844`), `en-US` & `fa-IR` locales, JS disabled (raw HTML) vs JS enabled (rendered DOM), `reducedMotion: 'reduce'`  
**Evidence:**
- `docs/seo/phase-2/evidence/playwright/playwright-results.json`
- `docs/seo/phase-2/evidence/playwright/screenshots/`

## 1. Live Production Baseline (Pre-Fix)

| Target | HTTP Status | Raw Canonical (No JS) | Rendered Canonical (JS) | Changed by JS? | Console Errors |
|---|---:|---|---|---|---:|
| `en-home` (Desktop) | 200 | `https://abolfazlabbasi.com/` | `https://abolfazlabbasi.com/` | No | 0 |
| `en-home-mobile` | 200 | `https://abolfazlabbasi.com/` | `https://abolfazlabbasi.com/` | No | 0 |
| `en-project` | 200 | `.../projects/ai-dubbing-studio/` | `.../projects/ai-dubbing-studio` | **Yes (slash stripped!)** | 0 |
| `en-blog-post` | 200 | `.../blog/yolov8-candlestick-chart-patterns/` | `.../blog/yolov8-candlestick-chart-patterns` | **Yes (slash stripped!)** | 0 |
| `fa-home` (Desktop) | 200 | `https://fa.abolfazlabbasi.com/` | `https://fa.abolfazlabbasi.com/` | No | 0 |
| `fa-home-mobile` | 200 | `https://fa.abolfazlabbasi.com/` | Timeout (`networkidle`) | **Unverified (timeout)** | 0 |
| `fa-project` | 200 | `.../projects/ai-dubbing-studio/` | `.../projects/ai-dubbing-studio` | **Yes (slash stripped!)** | 0 |
| `fa-contact` | 200 | `.../contact/` | `.../contact` | **Yes (slash stripped!)** | 0 |

## 2. Local Post-Fix Build (`dist/en` & `dist/fa`)

| Target | HTTP Status | Raw Canonical (No JS) | Rendered Canonical (JS) | `lang`/`dir` | Console Errors |
|---|---:|---|---|---|---:|
| `local-en-home` | 200 | `https://abolfazlabbasi.com/` | `https://abolfazlabbasi.com/` | `en` / `ltr` | 0 |
| `local-en-project` | 200 | `.../projects/ai-dubbing-studio/` | `.../projects/ai-dubbing-studio/` | `en` / `ltr` | 0 |
| `local-en-blog-post` | 200 | `.../blog/yolov8-candlestick-chart-patterns/` | `.../blog/yolov8-candlestick-chart-patterns/` | `en` / `ltr` | 0 |
| `local-fa-home` | 200 | `https://fa.abolfazlabbasi.com/` | `https://fa.abolfazlabbasi.com/` | `fa` / `rtl` | 0 |
| `local-fa-project` | 200 | `.../projects/ai-dubbing-studio/` | `.../projects/ai-dubbing-studio/` | `fa` / `rtl` | 0 |
| `local-en-404` | **404** | `null` | `null` | `en` / `ltr` | 1 (expected 404 resource log) |
| `local-fa-404` | **404** | `null` | `null` | `fa` / `rtl` | 1 (expected 404 resource log) |

**Result:** All canonical mismatches caused by client-side hydration are **fixed** in the local build (`rawCanon === renCanon` on every tested route). Production must be re-tested after deployment.
