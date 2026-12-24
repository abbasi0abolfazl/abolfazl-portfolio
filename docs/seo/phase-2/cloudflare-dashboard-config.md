# Exact Cloudflare Dashboard Configuration (Owner Action)

Do **not** modify unrelated DNS records or private subdomains.

## 1. SSL/TLS → Edge Certificates
- Enable **Always Use HTTPS** (`ON`).
  - Resolves `http://abolfazlabbasi.com/` and `http://abolfazlabbasi.com/?*` returning `HTTP 200` instead of `301` to `https://`.

## 2. Rules → Redirect Rules (Single Redirects)

### Rule A: `www` → Apex (`301` Permanent) — Fixes HTTP 522
- **Expression:**
  ```
  (http.host eq "www.abolfazlabbasi.com")
  ```
- **Type:** Dynamic
- **Expression:**
  ```
  concat("https://abolfazlabbasi.com", http.request.uri.path)
  ```
- **Status code:** `301`
- **Preserve query string:** Off (or On only if needed for UTM params)

### Rule B: Obsolete Apache AutoIndex Query Params (`301` Permanent)
- **Expression:**
  ```
  (http.host eq "abolfazlabbasi.com" and http.request.uri.path eq "/" and http.request.uri.query in {"SA" "ND" "NA" "SD" "MD" "MA"})
  ```
- **Type:** Static
- **URL:** `https://abolfazlabbasi.com/`
- **Status code:** `301`
- **Preserve query string:** **Off**

### Rule C: Permanent Trailing-Slash Redirect (`301` — Replaces Workers Static Assets `307`)
- **Expression:**
  ```
  (http.host eq "abolfazlabbasi.com" and http.request.uri.path ne "/" and not ends_with(http.request.uri.path, "/") and not http.request.uri.path contains ".")
  ```
- **Type:** Dynamic
- **Expression:**
  ```
  concat("https://abolfazlabbasi.com", http.request.uri.path, "/")
  ```
- **Status code:** `301`
- **Preserve query string:** **On** (preserves legitimate UTM params)

## 3. Deploy Updated API Worker (`portfolio-telegram-relay`)
From a machine authenticated with Wrangler (`npx wrangler login` or `CLOUDFLARE_API_TOKEN`):
```bash
cd worker
npx wrangler deploy
```
Verify:
```bash
curl -sSD - -o /dev/null https://api.abolfazlabbasi.com/ | grep -i x-robots-tag
# Expected: x-robots-tag: noindex, nofollow
```

## 4. Verification After Applying Rules
```bash
curl -sSI http://abolfazlabbasi.com/ | head -n 5          # Expected: 301 -> https://abolfazlabbasi.com/
curl -sSI https://www.abolfazlabbasi.com/ | head -n 5     # Expected: 301 -> https://abolfazlabbasi.com/
curl -sSI "http://abolfazlabbasi.com/?SA" | head -n 5     # Expected: 301 -> https://abolfazlabbasi.com/
curl -sSI https://abolfazlabbasi.com/blog | head -n 5     # Expected: 301 -> https://abolfazlabbasi.com/blog/
npm run seo:check:production
```
