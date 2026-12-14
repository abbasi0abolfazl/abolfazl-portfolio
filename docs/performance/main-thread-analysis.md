# Main Thread Analysis — Phase 3

**Date:** 2026-12-13  
**Source:** `docs/performance/evidence/lighthouse-mobile-after.json` (Baseline) vs. `docs/performance/evidence/javascript-optimization/lighthouse-mobile-after.json`

## Key Findings

1. **Baseline Mobile TBT (650ms):**
   - `index-*.js` (`438 KB`) required **3,302ms** total bootup time (`1,474ms` scripting) on throttled mobile CPU, with Long Tasks of `168ms`, `98ms`, and `73ms`.
   - `styleLayout` took `1,739ms` and `scriptEvaluation` took `1,597ms`.
2. **Post-Optimization Mobile TBT (570ms, -80ms):**
   - Splitting `vendor-react` (`161 KB`), `vendor-motion` (`112 KB`), `vendor-query` (`38 KB`), and lazy-loading `DynamicToaster` reduced `index-*.js` to `132 KB`.
   - Mobile `LCP` improved from `3.8s` to `3.6s`, `Speed Index` from `1.6s` to `1.4s`, and `Performance` from `73` to `76`.
   - Desktop `Performance` reached **100/100**.
3. **Remaining Bottleneck:**
   - `framer-motion` (`112 KB`) and React hydration/animation on initial Hero mount still contribute to mobile CPU TBT (`570ms`).
