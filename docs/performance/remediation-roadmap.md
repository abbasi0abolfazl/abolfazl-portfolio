# Prioritized Remediation Roadmap

| ID | Issue | Priority | Proposed Fix | Expected Impact | Effort | Risk |
|---|---|---|---|---|---|---|
| P0-1 | Render-blocking Google Fonts (`index.html:10`) | **P0** | Self-host `Vazirmatn` (subset WOFF2, only needed weights 400/500/700) in `public/fonts/` with `font-display: swap`, removing `fonts.googleapis.com` dependency. | Eliminates ~740ms+ render-blocking request and fixes font loading in Iran. | Low | Low |
| P0-2 | HTML Edge Caching (`cf-cache-status: DYNAMIC`) | **P0** | Configure Cloudflare Cache Rules / `_headers` to cache static HTML (`max-age=0, s-maxage=3600, stale-while-revalidate=86400`) instead of `no-store`. | Reduces TTFB from ~666ms to <50ms on edge cache hits. | Low | Low |
| P1-1 | 580 KB main JS bundle (`Home.jsx`) | **P1** | Lazy-load below-the-fold sections (`About`, `Skills`, `Experience`, `Projects`, `Demos`, `GitHubStats`, `Education`, `Contact`) with `React.lazy()` + `Suspense`. | Cuts initial JS payload and improves LCP/TBT on mobile & GTmetrix. | Low | Low |
| P1-2 | Auth/Settings loading spinner (`App.jsx:43`) | **P1** | Render public portfolio routes immediately without blocking on `isLoadingAuth` / `isLoadingPublicSettings`. | Eliminates artificial render delay before Hero paints. | Low | Low |
| P2-1 | Iran ISP Cloudflare throttling | **P2** | Keep Cloudflare for international traffic; optionally add an Iran-accessible mirror/subdomain (e.g. `ir.abolfazlabbasi.com` on `185.252.86.7`) if direct Iranian access is required. | Resolves Iranian consumer ISP timeouts without affecting global SEO. | Medium | Medium |
