# Baseline Production Audit (Stage A)

**Date:** 2026-12-24  
**Evidence:**
- `docs/seo/phase-2/evidence/production_audit_baseline.json` (62 URLs, 0 network errors)
- `docs/seo/phase-2/evidence/curl_matrix_baseline.txt`
- `docs/seo/phase-2/evidence/robots_en.txt`, `sitemap_en.xml`, `sitemap_fa.xml`
- `docs/seo/phase-2/evidence/dns_baseline.txt`
- `docs/seo/phase-2/url-inventory.csv`
- `docs/seo/phase-2/http-status-matrix.csv`

## Key Verified Findings

| Area | Status | Evidence |
|---|---|---|
| `http://abolfazlabbasi.com/` | **200 OK (no HTTPS redirect)** | `curl_matrix_baseline.txt` |
| `http(s)://www.abolfazlabbasi.com/` | **522 (CF connection timeout)** | `curl_matrix_baseline.txt` |
| `http://fa.abolfazlabbasi.com/` | **301 -> `https://fa.abolfazlabbasi.com/`** | `curl_matrix_baseline.txt` (`nginx/1.22.1`) |
| `/php.ini`, `/cgi-bin/`, `/public_html/` (HTTP) | **200 OK (Soft 200 SPA fallback)** | `curl_matrix_baseline.txt` |
| `/fa/`, `/en/` on `abolfazlabbasi.com` | **200 OK (Soft 200 SPA fallback)** | `curl_matrix_baseline.txt` |
| `/cdn-cgi/l/email-protection` (apex & www) | **404** | `curl_matrix_baseline.txt` |
| `/contact/` live HTML | Plain `mailto:contact@abolfazlabbasi.com` (no `cfemail`) | Direct curl inspection |
| `http://abolfazlabbasi.com/?SA`, `?ND`, `?NA`, `?SD`, `?MD`, `?MA` | **200 OK (HTTP, no redirect)** | `curl_matrix_baseline.txt` |
| `/blog/yolov8-candlestick-chart-patterns` (no slash) | **307 -> `/blog/yolov8-candlestick-chart-patterns/`** | `curl_matrix_baseline.txt` |
| `fa.abolfazlabbasi.com/blog/yolov8-candlestick-chart-patterns/` | **200 OK (EN HTML under `lang="fa"`)** | `raw_fa_blog.html` |
| Non-existent URLs on EN & FA | **200 OK (Soft 404)** | Direct curl retry |
| `https://api.abolfazlabbasi.com/` | **200 OK JSON (no `X-Robots-Tag`)** | Direct curl retry |
| `abolfazlabbasi.com/robots.txt` | 2,748 bytes (Cloudflare Managed `Content-Signal` prepended) | `robots_en.txt` |
| `fa.abolfazlabbasi.com/robots.txt` | 75 bytes (clean) | Direct curl |
| All 24 EN & 15 FA sitemap URLs `og:url` | Mismatched (missing trailing slash on EN, wrong host on FA) | `production_audit_baseline.json` |
| FA static HTML `<title>`, `<meta description>`, `<h1>`, body | English despite `<html lang="fa" dir="rtl">` | `raw_fa_home.html`, `raw_fa_project.html` |
