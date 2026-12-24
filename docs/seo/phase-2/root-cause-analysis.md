# Root Cause Analysis

| Issue | Status | Classification | Root Cause |
|---|---|---|---|
| HTTP URLs indexed (`http://abolfazlabbasi.com/`, `?SA`, `?ND`, `?NA`, `?SD`, `?MD`, `?MA`) | **VERIFIED** | Infrastructure | Cloudflare "Always Use HTTPS" / permanent Redirect Rule is not redirecting HTTP apex traffic to HTTPS. |
| `www.abolfazlabbasi.com` returning 522 | **VERIFIED** | Infrastructure | `www` DNS/route points to an unreachable origin instead of redirecting `www` → `abolfazlabbasi.com` at Cloudflare edge. |
| `?SA`, `?ND`, `?NA`, `?SD`, `?MD`, `?MA` query params | **HYPOTHESIS** | Historical Server | Consistent with legacy Apache `mod_autoindex` column-sort query strings from prior cPanel/Apache hosting (cannot prove historical server logs without host access). |
| Soft 404 / fake 200 on `/php.ini`, `/cgi-bin/`, `/public_html/`, `/fa/`, `/en/`, unknown routes | **VERIFIED** | Routing Config | `wrangler.jsonc` used `"not_found_handling": "single-page-application"` and `public/.htaccess` fell back to `index.html`; Nginx on FA also serves `index.html` for missing paths. |
| `/cdn-cgi/l/email-protection` 404s | **HYPOTHESIS** | Cloudflare Feature | Not present in current `/contact/` HTML (`mailto:` is plain). Likely discovered when Cloudflare Email Address Obfuscation was previously enabled. |
| Persian pages "Crawled – currently not indexed" | **VERIFIED** | Content / Signals / Discovery | (1) No sitemap submitted in GSC Domain Property (`No referring sitemaps detected`), (2) Live FA `<title>`, `<meta description>`, `<h1>`, and body HTML were mostly English, (3) `og:url` & JSON-LD `url` pointed to `abolfazlabbasi.com`. |
| Untranslated EN blog post on FA domain | **VERIFIED** | Build Script | `scripts/generate-route-html.mjs` wrote all 9 EN blog HTML files into `dist/fa/blog/<slug>/`. |
| `api.abolfazlabbasi.com/` crawled | **VERIFIED** | Headers | Worker returned 200 JSON without `X-Robots-Tag: noindex, nofollow`. |
| Trailing slash redirect is 307 | **VERIFIED** | Edge Behavior | Cloudflare Workers Static Assets normalizes directory paths with temporary 307 instead of permanent 301/308. |
| Raw vs Rendered canonical mismatch | **VERIFIED** | Frontend Code | `src/lib/seoData.js` stripped trailing slashes while `generate-route-html.mjs` added them. |
