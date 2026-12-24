# Google Search Console Baseline (2026-12-24)

**Property:** `sc-domain:abolfazlabbasi.com`  
**Status:** Provided by project owner from GSC UI (`UNVERIFIED` directly via API in this environment).

| Metric | Count |
|---|---:|
| Indexed | 43 |
| Not indexed | 90 |
| Total known URLs | 133 |
| Submitted sitemaps (Domain Property) | 0 |

## Exclusion Breakdown

| GSC Category | Count | Expected Disposition |
|---|---:|---|
| Page with redirect | 38 | Expected once consolidated to HTTPS non-www trailing-slash URLs |
| Alternate page with proper canonical tag | 27 | Expected for valid alternate/duplicate URLs pointing to canonical |
| Crawled – currently not indexed | 17 | Primary recovery target (especially `fa.abolfazlabbasi.com` core & project pages) |
| Server error (5xx) | 2 | `/public_html/` (should be 403/404), `/fa/` (should be 301 to `https://fa.abolfazlabbasi.com/`) |
| Not found (404) | 2 | `/cdn-cgi/l/email-protection` on apex and `www` (keep 404; do not fake 200) |
| Blocked due to access forbidden (403) | 2 | `/php.ini`, `/cgi-bin/` (expected non-indexable) |
| Duplicate without user-selected canonical | 2 | `http://abolfazlabbasi.com/?SA`, `?ND` (HTTP + legacy query params) |

## Persian Homepage Live Inspection (2026-12-24)

- URL: `https://fa.abolfazlabbasi.com/`
- Live Test: Available to Google, Fetch: Successful, Crawl allowed: Yes, Indexing allowed: Yes
- User-declared canonical: `https://fa.abolfazlabbasi.com/`
- Historical report: `No referring sitemaps detected`
