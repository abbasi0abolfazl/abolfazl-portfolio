# Architecture Overview

- **Frontend Framework:** React `18.2.0` (`react-router-dom` `6.26.0`)
- **Rendering Strategy:** Pure Client-Side Rendering (CSR) with `<div id="root"></div>` in `index.html` and post-build route HTML generation (`scripts/generate-route-html.mjs`)
- **Build System & Bundler:** Vite `6.1.0` (`vite.config.js`) + Tailwind CSS `3.4.17`
- **Hosting / Edge:** Cloudflare Workers Static Assets (`wrangler.jsonc`, `directory: "./dist"`, `not_found_handling: "single-page-application"`)
- **CDN & DNS:** Cloudflare (`coraline.ns.cloudflare.com`, `guy.ns.cloudflare.com`), Anycast IPs `188.114.96.3`, `188.114.97.3` (IPv4) and `2a06:98c1:3121::3`, `2a06:98c1:3120::3` (IPv6)
- **SSL/TLS & Protocol:** HTTP/2 + HTTP/3 (`alt-svc: h3=":443"; ma=86400`), Cloudflare Edge TLS
- **Fonts:** External Google Fonts (`Vazirmatn` weights 300–900) in `index.html:10` + local `Nevera-Regular-DYqPMs9T.otf` (12 KB)
- **Animations:** `framer-motion` (`11.16.4`) + Tailwind CSS `animate-pulse` / `animate-bounce` in `Hero.jsx`
