# Deployment Readiness & Rollback Plan

## Pre-Deployment Checklist

1. Review and merge `perf/public-site-optimization` into `main` (requires owner approval).
2. Run `npm run lint && npm run build` and deploy `dist/` via Cloudflare Workers Static Assets (`wrangler deploy`).
3. Verify `https://abolfazlabbasi.com/` and `https://abolfazlabbasi.com/fonts/Vazirmatn-Variable.woff2` return `200` with `Cache-Control: public, max-age=604800, must-revalidate`.

## Rollback Plan

```bash
git checkout main
git revert <merge-commit-sha>
npm run build && npx wrangler deploy
```
