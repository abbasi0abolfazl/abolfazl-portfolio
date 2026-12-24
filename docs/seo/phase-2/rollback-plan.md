# Rollback Plan

## Code Rollback

- Git revert merge commit of `feat/seo-indexability-recovery` on `main`, or redeploy previous commit `c5c4ecf`.

## Cloudflare Rollback

- Disable/delete newly added Redirect Rules (`www -> apex`, `HTTP -> HTTPS`, `/fa/ -> fa subdomain`).
- Redeploy `wrangler.jsonc` with `"not_found_handling": "single-page-application"` only if an emergency SPA fallback is required.
- Roll back `portfolio-telegram-relay` worker to prior version via Cloudflare dashboard.

## Nginx Rollback

- Back up `/etc/nginx/sites-available/<site>` before editing (`cp site site.bak.2026-12-24`).
- If issues occur: restore backup, run `nginx -t && systemctl reload nginx`.
