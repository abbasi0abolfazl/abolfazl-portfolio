# Bundle Analysis — Phase 3

**Date:** 2026-12-13  
**Branch:** `perf/public-site-optimization`

## Chunk Composition (Before vs. After `manualChunks` + Lazy Toaster)

| Chunk | Before | After |
|---|---:|---:|
| `index-*.js` (App + Hero + Layout) | 438 KB | **132 KB** |
| `vendor-react-*.js` (`react`, `react-dom`, `react-router-dom`) | (bundled in `index`) | **161 KB** |
| `vendor-motion-*.js` (`framer-motion`) | (bundled in `index`) | **112 KB** |
| `vendor-query-*.js` (`@tanstack/react-query`) | (bundled in `index`) | **38 KB** |
| `Demos-*.js` (lazy route) | 411 KB | 411 KB |
| `BlogPost-*.js` (lazy route) | 181 KB | 181 KB |
| `GitHubStats-*.js` (lazy home section) | 59 KB | 49 KB |
