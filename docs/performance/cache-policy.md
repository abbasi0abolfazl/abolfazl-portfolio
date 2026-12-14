# Cache Policy Matrix (`public/_headers`)

| Path Pattern | Cache-Control | Rationale |
|---|---|---|
| `/assets/*` | `public, max-age=31536000, immutable` | Content-hashed Vite JS/CSS chunks; safe for 1-year immutable caching. |
| `/fonts/*` | `public, max-age=604800, must-revalidate` | Unversioned `Vazirmatn-Variable.woff2` (`109 KB`); 7-day cache with revalidation avoids stale font lock-in. |
| `/*` (HTML) | Native Cloudflare default (`no-store` / `must-revalidate`) | Prevents stale HTML from referencing deleted hashed JS/CSS chunks across deployments. |
| `/api/geo` | Uncached (Worker dynamic) | Visitor-specific (`cf-ipcountry`); must never be cached globally. |
