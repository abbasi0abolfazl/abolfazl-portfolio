# Cloudflare Architecture & Request Routing

- **Static Site (`abolfazlabbasi.com`):** Deployed via `wrangler.jsonc` (`directory: "./dist"`, `not_found_handling: "single-page-application"`) using **Cloudflare Workers Static Assets**.
- **HTML Delivery:** Served directly from Cloudflare's edge asset store (not a physical origin server). `CF-Cache-Status: DYNAMIC` reflects Workers Static Assets' default HTML behavior (`no-store`) to guarantee deployment consistency.
- **API Worker (`worker/index.js`):** `portfolio-telegram-relay` handles `/api/geo` (reads `cf-ipcountry`, visitor-specific) and `POST` contact form submissions.
