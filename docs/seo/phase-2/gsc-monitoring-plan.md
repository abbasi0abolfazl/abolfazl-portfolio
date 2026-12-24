# GSC Monitoring Plan (Post-Deployment)

1. **Submit Sitemaps (after `seo:check:production` passes):**
   - `https://abolfazlabbasi.com/sitemap.xml`
   - `https://fa.abolfazlabbasi.com/sitemap.xml`
2. **Selective Request Indexing (once only, no repeated spam):**
   - `https://fa.abolfazlabbasi.com/`
   - `https://fa.abolfazlabbasi.com/contact/`
   - `https://fa.abolfazlabbasi.com/projects/ai-dubbing-studio/`
   - `https://abolfazlabbasi.com/blog/yolov8-candlestick-chart-patterns/`
3. **Validate Fix:**
   - Trigger only for genuinely fixed categories (5xx `/fa/`, Duplicate HTTP URLs) after verifying live HTTP responses.
   - Do **not** try to "fix" `/php.ini`, `/cgi-bin/`, or `/cdn-cgi/l/email-protection` — their non-indexed 403/404 status is correct.
4. **Review Cadence:** Day 7, Day 14, Day 30 — track indexed count of the 15 FA URLs and consolidation of HTTP/`www` duplicates.
