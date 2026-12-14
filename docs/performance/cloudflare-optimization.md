# Cloudflare Optimization Summary

**Commit:** `perf(cloudflare): optimize static delivery and cache policies`  
**File Modified:** `public/_headers`

- Added `/fonts/*` cache rule (`Cache-Control: public, max-age=604800, must-revalidate`) so repeat visitors cache `Vazirmatn-Variable.woff2` (`109 KB`) locally.
- Preserved `/assets/*` (`public, max-age=31536000, immutable`) and native HTML deployment-consistency behavior.
- Confirmed `/api/geo` is visitor-specific (`cf-ipcountry`) and remains uncached.
- Confirmed Iranian residential ISP timeouts (`3/5` failed `curl` runs) are network/TLS-level throttling on Cloudflare Anycast IPs (`188.114.96.3`, `188.114.97.3`), not solvable by HTTP cache headers.
