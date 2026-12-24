const EN_SITEMAP = 'https://abolfazlabbasi.com/sitemap.xml';
const FA_SITEMAP = 'https://fa.abolfazlabbasi.com/sitemap.xml';

const errors = [];
const warnings = [];

async function fetchText(url) {
  const res = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(15000) });
  return { status: res.status, headers: res.headers, text: await res.text() };
}

async function auditSitemap(sitemapUrl, expectedLang, expectedDir) {
  const { status, headers, text } = await fetchText(sitemapUrl);
  if (status !== 200) {
    errors.push(`Sitemap ${sitemapUrl} returned HTTP ${status}`);
    return [];
  }
  const ct = headers.get('content-type') || '';
  if (!ct.includes('xml')) {
    warnings.push(`Sitemap ${sitemapUrl} has non-XML content-type: ${ct}`);
  }
  const urls = [...text.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  console.log(`[${expectedLang}] Fetched ${urls.length} URLs from ${sitemapUrl}`);

  for (const url of urls) {
    try {
      const res = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(15000) });
      if (res.status !== 200) {
        errors.push(`[${expectedLang}] ${url} returned HTTP ${res.status} (expected direct 200)`);
        continue;
      }
      const html = await res.text();
      const lang = html.match(/<html[^>]+lang=["']([^"']+)["']/i)?.[1];
      const dir = html.match(/<html[^>]+dir=["']([^"']+)["']/i)?.[1];
      const canonical = html.match(/<link[^>]+rel=["']canonical["'][^>]*href=["']([^"']+)["']/i)?.[1];
      const ogUrl = html.match(/<meta[^>]+property=["']og:url["'][^>]*content=["']([^"']+)["']/i)?.[1];

      if (lang !== expectedLang) errors.push(`[${expectedLang}] ${url} has lang="${lang}"`);
      if (dir !== expectedDir) errors.push(`[${expectedLang}] ${url} has dir="${dir}"`);
      if (canonical !== url) errors.push(`[${expectedLang}] ${url} canonical="${canonical}" != url`);
      if (ogUrl !== url) errors.push(`[${expectedLang}] ${url} og:url="${ogUrl}" != url`);
    } catch (err) {
      errors.push(`[${expectedLang}] ${url} failed: ${err.message}`);
    }
  }
  return urls;
}

async function checkNotFound(url) {
  const res = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(15000) });
  if (res.status !== 404 && res.status !== 410) {
    errors.push(`Non-existent URL ${url} returned HTTP ${res.status} (expected 404 or 410, not soft-404 200)`);
  }
}

async function checkRedirect(url, expectedTarget, allowedStatuses = [301, 308]) {
  const res = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(15000) });
  const rawLoc = res.headers.get('location');
  const resolvedLoc = rawLoc ? new URL(rawLoc, url).toString() : null;
  if (!allowedStatuses.includes(res.status)) {
    errors.push(`Redirect ${url} returned HTTP ${res.status} (expected ${allowedStatuses.join('/')})`);
  } else if (expectedTarget && resolvedLoc !== expectedTarget) {
    errors.push(`Redirect ${url} -> ${rawLoc} (resolved: ${resolvedLoc}, expected ${expectedTarget})`);
  }
}

async function checkTrailingSlashRedirect(url, expectedTarget) {
  const res = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(15000) });
  const rawLoc = res.headers.get('location');
  const resolvedLoc = rawLoc ? new URL(rawLoc, url).toString() : null;
  if (res.status === 307 || res.status === 302) {
    warnings.push(`Trailing-slash redirect ${url} -> ${resolvedLoc} uses temporary HTTP ${res.status} (recommended: 301/308 via Cloudflare Redirect Rule)`);
  } else if ((res.status !== 301 && res.status !== 308) || resolvedLoc !== expectedTarget) {
    errors.push(`Trailing-slash redirect ${url} returned HTTP ${res.status} -> ${resolvedLoc} (expected 301/308 -> ${expectedTarget})`);
  }
}

await auditSitemap(EN_SITEMAP, 'en', 'ltr');
await auditSitemap(FA_SITEMAP, 'fa', 'rtl');

await checkRedirect('http://abolfazlabbasi.com/', 'https://abolfazlabbasi.com/');
await checkRedirect('http://fa.abolfazlabbasi.com/', 'https://fa.abolfazlabbasi.com/');
await checkRedirect('https://abolfazlabbasi.com/fa/', 'https://fa.abolfazlabbasi.com/');
await checkRedirect('https://abolfazlabbasi.com/en/', 'https://abolfazlabbasi.com/');

await checkTrailingSlashRedirect('https://abolfazlabbasi.com/blog', 'https://abolfazlabbasi.com/blog/');
await checkTrailingSlashRedirect('https://abolfazlabbasi.com/blog/yolov8-candlestick-chart-patterns', 'https://abolfazlabbasi.com/blog/yolov8-candlestick-chart-patterns/');

await checkNotFound('https://abolfazlabbasi.com/non-existent-seo-probe/');
await checkNotFound('https://fa.abolfazlabbasi.com/non-existent-seo-probe/');

if (warnings.length) {
  console.warn(`Warnings (${warnings.length}):\n- ${warnings.join('\n- ')}`);
}
if (errors.length) {
  console.error(`Production SEO Check FAILED (${errors.length} issues):\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log('Production SEO Check PASSED.');
