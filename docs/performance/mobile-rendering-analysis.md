# Mobile Rendering Analysis — Phase 5

**Date:** 2026-12-13

## Lighthouse Comparison (Local Chrome Preview)

| Metric | Mobile Before | Mobile After | Desktop Before | Desktop After |
|---|---:|---:|---:|---:|
| Performance | 76 | **82** | 100 | **100** |
| FCP | 0.9s | **0.9s** | 0.3s | **0.3s** |
| LCP | 3.6s | **3.6s** | 0.8s | **0.8s** |
| TBT | 570ms | **350ms** | 50ms | **0ms** |
| CLS | 0.004 | **0.004** | 0.002 | **0.002** |
| Speed Index | 1.4s | **1.4s** | 0.4s | **0.4s** |

- **Mobile TBT** dropped by **220ms** (`570ms` → `350ms`) and **Mobile Performance** rose from `76` to `82`.
- **Desktop TBT** dropped to **0ms** with **100/100** Performance.
- **Reduced Motion:** `MotionConfig reducedMotion="user"` is now active globally.
