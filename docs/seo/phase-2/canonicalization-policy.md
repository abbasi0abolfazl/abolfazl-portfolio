# Canonicalization Policy

**Single Source of Truth:** `src/lib/seoData.js`

## Canonical Rules

1. **Protocol:** Always `https://`.
2. **Host:**
   - English: `abolfazlabbasi.com` (non-`www`)
   - Persian: `fa.abolfazlabbasi.com`
3. **Trailing Slash:** Always present on content routes (e.g., `/`, `/blog/`, `/projects/ai-dubbing-studio/`).
4. **Query Parameters:** Non-content query parameters (`?SA`, `?ND`, `?NA`, `?SD`, `?MD`, `?MA`) are excluded from canonicals.
5. **Self-Canonical:** Every truly translated page (5 core routes + 10 projects) self-canonicalizes on its own language domain.
6. **Untranslated Content:** Blog posts (9 articles) exist only on `abolfazlabbasi.com` and do not receive `hreflang="fa"` or FA sitemap entries.
7. **Consistency Contract:** Raw HTML canonical === Rendered DOM canonical === `og:url` === JSON-LD `url`/`mainEntityOfPage` === Sitemap `<loc>` === Reciprocal `hreflang`.
