# Visual Regression & Playwright Validation Report

**Date:** 2026-12-13  
**Tooling:** Playwright + `/usr/bin/google-chrome-stable` (`--headless=new`)  
**Scope:** All 23 URLs from `public/sitemap.xml` × 2 viewports (`1440×900` Desktop, `390×844` Mobile) = **46 checks**

## 1. Summary

- **Google Fonts requests:** `0 / 46`
- **Console / Page errors:** `0 / 46`
- **Blank pages:** `0 / 46`
- **Note:** `/api/geo` returned `404` in local `vite preview` (expected; handled by Cloudflare Worker in production).
- **Screenshots:** Saved under `docs/performance/evidence/visual-regression/after/{desktop,mobile}/`
- **Raw results:** [playwright-results.json](./evidence/visual-regression/playwright-results.json)

## 2. Lighthouse Comparison (Local Preview)

| Metric | Baseline (PSI Mobile) | After (Chrome Mobile) | After (Chrome Desktop) |
|---|---:|---:|---:|
| Performance | 98 | 73 | 99 |
| FCP | 1.5s | 0.9s | 0.3s |
| LCP | 1.5s | 3.8s | 0.8s |
| TBT | 10ms | 650ms | 20ms |
| CLS | 0.082 | 0.004 | 0.002 |

> **Note:** Baseline PSI ran on Google's cloud infrastructure; local Chrome Mobile Lighthouse uses simulated mobile CPU throttling, which highlights the remaining 439 KB JS execution cost (`TBT: 650ms`). CLS dropped from `0.082` to `0.004` (mobile) and `0.002` (desktop).
