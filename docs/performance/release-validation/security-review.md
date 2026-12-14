# Security & Dependency Review

**Date:** 2026-12-13  
**Command:** `npm audit --omit=dev --json`

- **Vulnerabilities:** `17` total (`5` moderate, `11` high, `1` critical) in pre-existing production dependencies. No new dependencies were added by `perf/public-site-optimization`.
- **Secrets & Auth:** No exposed secrets in `src/` or `dist/`. Unused frontend auth infrastructure (`AuthContext`, `ProtectedRoute`, `UserNotRegisteredError`) was completely removed.
- **Security Headers (`public/_headers`):** `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()` are intact.
