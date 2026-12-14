# Root Cause Analysis

| ID | Category | Finding | Confidence | Causal Impact |
|---|---|---|---|---|
| RC-1 | Network / CDN | Cloudflare IPs (`188.114.96.3`, `188.114.97.3`) experience severe TLS/TCP throttling & timeouts on Iranian consumer ISPs (3/5 `curl` runs failed with `code=000`; 2 runs took `2.69s` and `10.76s`). | **Confirmed** | Primary cause of "site doesn't load at all" in Iran. |
| RC-2 | Caching / CDN | HTML responses return `cache-control: max-age=0, no-cache, no-store, must-revalidate` and `cf-cache-status: DYNAMIC`. | **Confirmed** | Forces origin round-trip on every page load (`605ms–851ms` TTFB even from a clean datacenter). |
| RC-3 | Fonts / Critical Path | `index.html:10` loads `Vazirmatn` (7 weights) synchronously from `fonts.googleapis.com`. | **Confirmed** | Render-blocking CSS request; `fonts.googleapis.com` / `fonts.gstatic.com` are slow/blocked in Iran, directly delaying FCP/LCP. |
| RC-4 | Frontend / JavaScript | `dist/assets/index-5cW_Sgl9.js` is `580 KB` (plus `91 KB` CSS). `src/pages/Home.jsx` eagerly imports all 9 sections (`About`, `Skills`, `Experience`, `Projects`, `Demos`, `GitHubStats`, `Education`, `Contact`). | **Confirmed** | Increases download, parse, and main-thread execution time on mobile/throttled CPUs (GTmetrix TBT `267ms`, LCP `5.2s`). |
| RC-5 | Frontend / Auth | `src/App.jsx:43-49` blocks rendering with a full-screen spinner whenever `isLoadingPublicSettings \|\| isLoadingAuth` is true. | **Confirmed** | Delays first meaningful paint until auth/settings state resolves. |
