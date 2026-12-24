# Sitemap Validation

## Target Sitemaps (Post-Fix Build)

| Domain | URL | URL Count | Content-Type (Live Baseline) | `lastmod` Source |
|---|---|---:|---|---|
| English | `https://abolfazlabbasi.com/sitemap.xml` | **24** (5 core + 10 projects + 9 blog posts) | `application/xml` | Real git commit date / frontmatter `date` |
| Persian | `https://fa.abolfazlabbasi.com/sitemap.xml` | **15** (5 core + 10 projects) | `text/xml` | Real git commit date |

## Validation Checks (`npm run seo:check` — PASSED)

- Valid XML (`<?xml version="1.0"`, `<urlset>`)
- Zero duplicate URLs
- Only canonical, trailing-slash, HTTPS URLs matching the sitemap's host
- Zero untranslated blog posts in FA sitemap
- Zero private/API/sensitive paths
- Both `robots.txt` files declare their respective domain sitemap

**Submission Note:** Submit both sitemaps in GSC Domain Property (`sc-domain:abolfazlabbasi.com`) **only after** deployment and `npm run seo:check:production` pass.
