# Limitations & Unverified Items

1. **Google Search Console API (`UNVERIFIED`):** GSC metrics are sourced from the owner's 2026-12-24 snapshot; direct GSC access is unavailable in this environment.
2. **Cloudflare / Nginx Dashboard Access (`UNVERIFIED`):** Edge Redirect Rules (`HTTP → HTTPS`, `www → apex`, `/fa/ → fa subdomain`, 301 trailing slash), Email Address Obfuscation toggle, and Nginx `try_files` changes require owner execution in Cloudflare/server dashboards.
3. **DNS Resolution in Sandbox (`VERIFIED`):** Sandbox DNS returns proxy fake-IPs (`198.18.0.83–86`), so raw authoritative DNS records (A/AAAA/CNAME) could not be independently inspected here.
4. **Historical Server Cause of `?SA`/`?ND`/`?NA`/`?SD`/`?MD`/`?MA` (`HYPOTHESIS`):** Pattern matches legacy Apache AutoIndex sorting params, but historical server logs are unavailable.
5. **Historical Cause of `/cdn-cgi/l/email-protection` 404 (`HYPOTHESIS`):** Current `/contact/` HTML uses plain `mailto:`; likely historical Cloudflare Email Address Obfuscation.
6. **Production Post-Fix Verification (`PENDING DEPLOYMENT`):** All local code fixes pass `lint`, dual `build`, `seo:check`, and local Playwright; live production still runs the pre-fix build (`c5c4ecf`).
7. **Lighthouse 3-Run Re-benchmark (`UNVERIFIED`):** Not re-run in this session.
