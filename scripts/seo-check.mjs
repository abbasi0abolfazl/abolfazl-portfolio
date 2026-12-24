import { readFile, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { projects } = await import(pathToFileURL(path.join(rootDir, 'src', 'data', 'projectsData.js')).href);
const postFiles = (await readdir(path.join(rootDir, 'src', 'content', 'blog', 'posts'))).filter((f) => f.endsWith('.md'));
const expectedFaCount = 5 + projects.length;
const expectedEnCount = expectedFaCount + postFiles.length;
const persianRegex = /[\u0600-\u06FF]/;
const errors = [];

const sitemaps = { en: [], fa: [] };

async function validateDist(lang, expectedDomain, expectedDir, expectedCount) {
  const distDir = path.join(rootDir, 'dist', lang);
  const sitemapPath = path.join(distDir, 'sitemap.xml');
  const robotsPath = path.join(distDir, 'robots.txt');
  const notFoundPath = path.join(distDir, '404.html');

  if (!existsSync(sitemapPath)) {
    errors.push(`[${lang}] Missing ${sitemapPath}`);
    return;
  }
  if (!existsSync(robotsPath)) {
    errors.push(`[${lang}] Missing ${robotsPath}`);
  } else {
    const robots = await readFile(robotsPath, 'utf8');
    if (!robots.includes(`Sitemap: https://${expectedDomain}/sitemap.xml`)) {
      errors.push(`[${lang}] robots.txt missing Sitemap for ${expectedDomain}`);
    }
  }
  if (!existsSync(notFoundPath)) {
    errors.push(`[${lang}] Missing 404.html in dist/${lang}/`);
  } else {
    const notFoundHtml = await readFile(notFoundPath, 'utf8');
    if (!/name=["']robots["'][^>]+noindex/i.test(notFoundHtml)) {
      errors.push(`[${lang}] 404.html must include robots noindex`);
    }
  }

  const xml = await readFile(sitemapPath, 'utf8');
  if (!xml.includes('<?xml version="1.0"') || !xml.includes('<urlset')) {
    errors.push(`[${lang}] Invalid XML structure in sitemap.xml`);
  }
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  sitemaps[lang] = locs;

  if (locs.length !== expectedCount) {
    errors.push(`[${lang}] Expected ${expectedCount} sitemap URLs, found ${locs.length}`);
  }
  if (new Set(locs).size !== locs.length) {
    errors.push(`[${lang}] Duplicate URLs in sitemap.xml`);
  }

  // Ensure untranslated blog posts are NOT generated inside dist/fa/blog/<slug>/
  if (lang === 'fa') {
    for (const file of postFiles) {
      const slug = file.replace(/\.md$/, '').replace(/^\d{4}-\d{2}-\d{2}-/, '');
      const dupPath = path.join(distDir, 'blog', slug, 'index.html');
      if (existsSync(dupPath)) {
        errors.push(`[fa] Untranslated English blog post must NOT exist in dist/fa/: /blog/${slug}/`);
      }
    }
  }

  const seenTitles = new Map();

  for (const url of locs) {
    if (!url.startsWith(`https://${expectedDomain}/`)) {
      errors.push(`[${lang}] Sitemap URL ${url} does not match domain ${expectedDomain}`);
    }
    if (!url.endsWith('/')) {
      errors.push(`[${lang}] Sitemap URL missing trailing slash: ${url}`);
    }
    const pathname = url.replace(`https://${expectedDomain}`, '') || '/';
    const rel = pathname === '/' ? '' : pathname.replace(/^\/|\/$/g, '');
    const htmlPath = path.join(distDir, rel, 'index.html');

    if (!existsSync(htmlPath)) {
      errors.push(`[${lang}] Missing static HTML for ${pathname}`);
      continue;
    }

    const html = await readFile(htmlPath, 'utf8');
    if (!new RegExp(`<html[^>]+lang=["']${lang}["']`, 'i').test(html)) {
      errors.push(`[${lang}] Incorrect <html lang> on ${pathname}`);
    }
    if (!new RegExp(`<html[^>]+dir=["']${expectedDir}["']`, 'i').test(html)) {
      errors.push(`[${lang}] Incorrect <html dir> on ${pathname}`);
    }

    // Exactly one canonical
    const canonicalMatches = [...html.matchAll(/<link[^>]+rel=["']canonical["'][^>]*href=["']([^"']+)["']/gi)];
    if (canonicalMatches.length !== 1) {
      errors.push(`[${lang}] Expected exactly 1 canonical on ${pathname}, found ${canonicalMatches.length}`);
    } else if (canonicalMatches[0][1] !== url) {
      errors.push(`[${lang}] Canonical mismatch on ${pathname}: got ${canonicalMatches[0][1]}, expected ${url}`);
    }

    // og:url matches canonical
    const ogUrlMatch = html.match(/<meta[^>]+property=["']og:url["'][^>]*content=["']([^"']+)["']/i);
    if (!ogUrlMatch || ogUrlMatch[1] !== url) {
      errors.push(`[${lang}] og:url mismatch on ${pathname}: got ${ogUrlMatch?.[1]}, expected ${url}`);
    }

    // Title & description
    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
    const descMatch = html.match(/<meta[^>]+name=["']description["'][^>]*content=["']([^"']+)["']/i);
    const h1Match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
    const h1Text = h1Match ? h1Match[1].replace(/<[^>]+>/g, '').trim() : '';

    if (!titleMatch || !titleMatch[1].trim()) {
      errors.push(`[${lang}] Missing <title> on ${pathname}`);
    } else {
      const t = titleMatch[1].trim();
      if (seenTitles.has(t)) {
        errors.push(`[${lang}] Duplicate <title> on ${pathname} and ${seenTitles.get(t)}: "${t}"`);
      } else {
        seenTitles.set(t, pathname);
      }
    }
    if (!descMatch || !descMatch[1].trim()) {
      errors.push(`[${lang}] Missing meta description on ${pathname}`);
    }
    if (!h1Text) {
      errors.push(`[${lang}] Missing <h1> on ${pathname}`);
    }

    // Persian localization enforcement
    if (lang === 'fa') {
      if (!persianRegex.test(titleMatch?.[1] || '')) {
        errors.push(`[fa] <title> is not localized to Persian on ${pathname}`);
      }
      if (!persianRegex.test(descMatch?.[1] || '')) {
        errors.push(`[fa] meta description is not localized to Persian on ${pathname}`);
      }
      if (!persianRegex.test(h1Text)) {
        errors.push(`[fa] <h1> is not localized to Persian on ${pathname}`);
      }
    }

    // Hreflang checks
    const isBlogPost = /\/blog\/[^/]+\/$/.test(pathname);
    const hlEn = html.match(/<link[^>]+hreflang=["']en["'][^>]*href=["']([^"']+)["']/i)?.[1];
    const hlFa = html.match(/<link[^>]+hreflang=["']fa["'][^>]*href=["']([^"']+)["']/i)?.[1];
    const hlDef = html.match(/<link[^>]+hreflang=["']x-default["'][^>]*href=["']([^"']+)["']/i)?.[1];

    const expectedEn = `https://abolfazlabbasi.com${pathname}`;
    const expectedFa = `https://fa.abolfazlabbasi.com${pathname}`;

    if (hlEn !== expectedEn) {
      errors.push(`[${lang}] hreflang="en" mismatch on ${pathname}: got ${hlEn}, expected ${expectedEn}`);
    }
    if (hlDef !== expectedEn) {
      errors.push(`[${lang}] hreflang="x-default" mismatch on ${pathname}: got ${hlDef}, expected ${expectedEn}`);
    }
    if (isBlogPost && hlFa) {
      errors.push(`[${lang}] Untranslated blog post ${pathname} must NOT have hreflang="fa"`);
    }
    if (!isBlogPost && hlFa !== expectedFa) {
      errors.push(`[${lang}] hreflang="fa" mismatch on ${pathname}: got ${hlFa}, expected ${expectedFa}`);
    }

    // JSON-LD validation
    const ldMatch = html.match(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/i);
    if (!ldMatch) {
      errors.push(`[${lang}] Missing JSON-LD on ${pathname}`);
    } else {
      try {
        const parsed = JSON.parse(ldMatch[1]);
        const ldUrl = parsed.url || parsed.mainEntityOfPage;
        if (ldUrl && ldUrl !== url) {
          errors.push(`[${lang}] JSON-LD url mismatch on ${pathname}: got ${ldUrl}, expected ${url}`);
        }
      } catch {
        errors.push(`[${lang}] Invalid JSON-LD on ${pathname}`);
      }
    }

    if (/<div id=["']root["']>\s*<\/div>/i.test(html)) {
      errors.push(`[${lang}] Empty #root static HTML on ${pathname}`);
    }
  }

  console.log(`[${lang}] Verified ${locs.length} URLs + 404.html in dist/${lang}/`);
}

await validateDist('en', 'abolfazlabbasi.com', 'ltr', expectedEnCount);
await validateDist('fa', 'fa.abolfazlabbasi.com', 'rtl', expectedFaCount);

// Verify cross-sitemap reciprocity
for (const faUrl of sitemaps.fa) {
  const enPartner = faUrl.replace('https://fa.abolfazlabbasi.com', 'https://abolfazlabbasi.com');
  if (!sitemaps.en.includes(enPartner)) {
    errors.push(`[cross] FA URL ${faUrl} missing EN partner ${enPartner} in EN sitemap`);
  }
}

if (errors.length > 0) {
  console.error(`Errors (${errors.length}):\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log(`Dual-Build SEO Quality Gate PASSED (${expectedEnCount} EN + ${expectedFaCount} FA).`);
