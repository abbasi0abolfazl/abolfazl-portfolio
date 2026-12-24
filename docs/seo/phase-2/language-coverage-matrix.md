# Language Coverage Matrix

Source of truth verified directly from `src/data/projectsData.js` (10 projects) and `src/content/blog/posts/` (9 markdown articles).

| Route Group | Count | EN Content | FA Content | EN Canonical | FA Canonical | Hreflang | Indexable on FA? |
|---|---:|---|---|---|---|---|---|
| Core (`/`, `/contact/`, `/links/`, `/blog/`, `/demos/`) | 5 | Full | Full (`seoData.js`, `i18n.js`, localized static HTML) | `https://abolfazlabbasi.com/.../` | `https://fa.abolfazlabbasi.com/.../` | `en`, `fa`, `x-default` | Yes |
| Projects (`/projects/*/`) | 10 | Full | Full (`titleFa`, `descriptionFa`, `overviewFa`, `challengeFa`, `solutionFa`, `roleFa`, `resultsFa`, `lessonsFa`) | `https://abolfazlabbasi.com/projects/.../` | `https://fa.abolfazlabbasi.com/projects/.../` | `en`, `fa`, `x-default` | Yes |
| Blog Posts (`/blog/*/`) | 9 | Full | **Translation Gap** (EN only) | `https://abolfazlabbasi.com/blog/.../` | Not generated in `dist/fa/` | `en`, `x-default` only | **No** |

## Translation Gaps (9 Articles)

All 9 articles in `src/content/blog/posts/` are currently English-only and intentionally excluded from `dist/fa/sitemap.xml` and `dist/fa/blog/<slug>/`:

1. `hash-vs-encryption-vs-encoding`
2. `building-a-modular-social-media-data-aggregator`
3. `bert-emotion-classification`
4. `rag-persian-legal-documents`
5. `yolov8-candlestick-chart-patterns`
6. `voip-pipeline-asterisk-stt-intent`
7. `redis-news-suspension-forex-bot`
8. `production-grade-ai-video-dubbing-studio`
9. `oil-quant-lakehouse`
