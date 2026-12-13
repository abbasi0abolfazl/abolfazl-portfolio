# JavaScript Optimization Summary

**Commit:** `perf(js): optimize initial bundle and main-thread execution`  
**Files Modified:** `vite.config.js`, `src/App.jsx`

## Lighthouse Comparison

| Metric | Mobile Before | Mobile After | Desktop Before | Desktop After |
|---|---:|---:|---:|---:|
| Performance | 73 | **76** | 99 | **100** |
| FCP | 0.9s | **0.9s** | 0.3s | **0.3s** |
| LCP | 3.8s | **3.6s** | 0.8s | **0.8s** |
| TBT | 650ms | **570ms** | 20ms | **50ms** |
| CLS | 0.004 | **0.004** | 0.002 | **0.002** |
| Speed Index | 1.6s | **1.4s** | 0.5s | **0.4s** |
