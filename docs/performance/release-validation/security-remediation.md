# Dependency Security Remediation

**Branch:** `security/dependency-remediation`  
**Base:** `perf/public-site-optimization` (`235a590`)  
**Date:** 2026-12-13

## Summary

The dependency remediation was performed on a separate branch. No application feature or Cloudflare configuration was intentionally changed.

## Changes

- Updated direct dependency `axios` from `^1.17.0` to `^1.22.0`.
- Updated `react-router-dom` from `^6.26.0` to `^7.18.7` to move to a patched major release for the reported React Router advisories.
- Removed unused direct dependency `react-quill` (`0.0.2`); repository source search found no import or runtime use. This also removed the vulnerable `quilljs` / nested `lodash@2.4.2` dependency chain.
- Removed unused direct dependency `zod`; repository source search found no usage. This removes the reported vulnerable Zod production dependency.
- Ran `npm audit fix` without `--force` to update compatible vulnerable transitive dependencies.
- Updated `package-lock.json` consistently with `package.json`.

## Security Validation

Before remediation, `npm audit --omit=dev` reported 17 production dependency findings: 1 critical, 11 high, 5 moderate.

After remediation:

- `npm audit --omit=dev`: 0 vulnerabilities.
- `npm audit` (all dependencies): 0 vulnerabilities.

The full audit result was obtained after the lockfile updates. No `--force` audit fix was used.

## Engineering Validation

- `npm run lint`: passed.
- `npm run build`: passed; static SEO generation completed for the current 23-route sitemap.
- `npm run typecheck`: failed with numerous existing project-wide errors in dashboard, UI, and blog components (including unresolved `db`, JSX component prop typings, and Vite `ImportMeta` typings). These errors are outside the dependency-remediation diff and were not modified in this security task. The typecheck result is therefore recorded as a pre-existing validation limitation, not a passing check.
- `git diff --check`: passed before this report was added.

## Compatibility Notes

`react-router-dom` was upgraded to v7.18.7. The application's current routing usage is declarative (`BrowserRouter`, `Routes`, `Route`, `Outlet`, `Link`, `useLocation`, `useNavigate`, and `useParams`); no data-router APIs were found in the inspected source. Production build and ESLint pass. Full browser regression across the route matrix should be rerun before merging this remediation into the performance release branch.

## Scope and Limitations

- This branch is based on `perf/public-site-optimization`, not `main`.
- The two newer `main` commits (Oil Quant Lakehouse article and sitemap update) have not yet been integrated into this branch.
- The current build regenerates the 23-entry sitemap; generated sitemap changes were reverted after local build validation to keep this branch limited to dependency remediation.
- No merge, production deployment, or Cloudflare configuration change was performed.

## Recommendation

Review and merge this security branch into `perf/public-site-optimization` only after route-level browser regression confirms React Router v7 compatibility. Then synchronize the performance branch with current `main`, regenerate the 24-route sitemap, rerun the complete QA suite, and update the release decision.
## React Router 7 Browser Regression — 2026-12-13

A Playwright browser regression was executed against the production build generated from this branch using Google Chrome 159.0.8154.58.

- Routes read from the generated sitemap: 23.
- Viewports: desktop `1440x900` and mobile `390x844`.
- Route/viewport checks: **46/46 passed**, 0 failed.
- Client navigation: home → blog, browser back, and browser forward all passed (3/3).
- Reduced-motion media preference: detected correctly (`prefers-reduced-motion: reduce`).
- No JavaScript console errors in the isolated route run.
- No failed asset requests, bad HTTP responses, or Google Fonts requests in the route run.
- Persian-font checks passed on routes containing Persian text. The English-only `/demos/` page does not need to load Vazirmatn, so the test correctly treats that as not applicable.

### Test Isolation and API Observation

The frontend route test supplied a deterministic test-only response for the local `/api/geo` candidate because Vite preview does not run the site's separate API Worker. The actual production API was checked separately: `GET https://api.abolfazlabbasi.com/geo` returned HTTP 405 (`Method not allowed`), while `GET /health` returned HTTP 200. The repository's `worker/index.js` currently contains a GET handler for `/geo`; this indicates a possible deployed Worker/source drift. The frontend has additional geolocation-provider fallbacks, and this API mismatch is not caused by the dependency update. Track it separately; this test does not claim the geo API integration passed.

### Pre-existing Mobile Horizontal Overflow

Four mobile routes reported document overflow: `/contact/` (394px), `/blog/bert-emotion-classification/` (685px), `/blog/voip-pipeline-asterisk-stt-intent/` (601px), and `/blog/production-grade-ai-video-dubbing-studio/` (634px), at a 390px viewport. The same exact widths were reproduced against the baseline `origin/perf/public-site-optimization` at commit `235a590` using React Router 6. These are pre-existing responsive-layout issues, not regressions introduced by React Router 7. They should be handled in a separate UI-fix task.

### Final Validation Status

- `npm audit --omit=dev`: 0 vulnerabilities.
- `npm audit`: 0 vulnerabilities after compatible dependency updates.
- `npm run lint`: PASS.
- `npm run build`: PASS (23 sitemap URLs generated on this base branch).
- `npm run typecheck`: FAIL due to numerous existing project-wide errors in dashboard, UI component typings, Vite `ImportMeta` typings, and blog utilities; no related source files were changed here.
- No merge or production deployment performed.

Detailed sanitized route evidence: `docs/performance/evidence/security-remediation/router7-regression.json`.
