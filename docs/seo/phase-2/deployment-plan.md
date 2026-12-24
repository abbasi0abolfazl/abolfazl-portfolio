# Deployment Plan (Requires Owner Approval)

Do **not** merge to `main` or modify live Cloudflare/Nginx until approved by the site owner.

## 1. Repository Release

1. Review branch `feat/seo-indexability-recovery`.
2. Merge to `main` after approval.
3. Notice `.github/workflows/deploy.yml` currently deploys `dist/` directly — verify that EN host serves `dist/en/` and FA Nginx server serves `dist/fa/` (do not overwrite root with nested `dist/en/`).

## 2. Cloudflare Rules & Settings (Manual — EN Domain)

1. Enable **Always Use HTTPS** (or Redirect Rule: `http://abolfazlabbasi.com/*` → `https://abolfazlabbasi.com/*` with **301**).
2. Add Redirect Rule: `www.abolfazlabbasi.com/*` → `https://abolfazlabbasi.com/${path}` with **301** (resolves HTTP 522).
3. Add Redirect Rule for legacy `/fa/` and `/fa/*` → `https://fa.abolfazlabbasi.com/${splat}` with **301**, and `/en/` → `https://abolfazlabbasi.com/` with **301**.
4. Confirm **Email Address Obfuscation** setting (currently not injecting into `/contact/`).
5. Deploy updated `worker/index.js` (`portfolio-telegram-relay`) so `api.abolfazlabbasi.com` emits `X-Robots-Tag: noindex, nofollow`.

## 3. Nginx Configuration (Manual — FA Server in Iran)

```nginx
# Recommended FA Nginx routing contract (requires owner approval before applying)
error_page 404 /404.html;

location / {
    try_files $uri $uri/ =404;
}

# Prevent untranslated English blog posts from serving soft-200 on FA
location ~ ^/blog/[^/]+/?$ {
    return 301 https://abolfazlabbasi.com$request_uri;
}

# Block legacy sensitive probes
location ~* ^/(php\.ini|cgi-bin|public_html) {
    return 404;
}

# Serve sitemap with standard XML Content-Type
location = /sitemap.xml {
    types { application/xml xml; }
    default_type application/xml;
}
```

## 4. Post-Deployment Verification

1. Run `npm run seo:check:production`.
2. Re-run Playwright against both live domains.
3. Verify `curl -I` on HTTP, `www`, `/fa/`, `/en/`, `/php.ini`, `/non-existent-probe/`.
