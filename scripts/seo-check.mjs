import { readFile, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { projects } = await import(pathToFileURL(path.join(rootDir, 'src', 'data', 'projectsData.js')).href);
const postFiles = (await readdir(path.join(rootDir, 'src', 'content', 'blog', 'posts'))).filter((f) => f.endsWith('.md'));
const expectedFaCount = 5 + projects.length;
const expectedEnCount = expectedFaCount + postFiles.length;
const errors = [];

async function validateDist(lang, expectedDomain, expectedCount) {
  const distDir = path.join(rootDir, 'dist', lang);
  const sitemapPath = path.join(distDir, 'sitemap.xml');
  const robotsPath = path.join(distDir, 'robots.txt');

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

  const xml = await readFile(sitemapPath, 'utf8');
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  if (locs.length !== expectedCount) {
    errors.push(`[${lang}] Expected ${expectedCount} sitemap URLs, found ${locs.length}`);
  }
  if (new Set(locs).size !== locs.length) {
    errors.push(`[${lang}] Duplicate URLs in sitemap.xml`);
  }

  for (const url of locs) {
    if (!url.startsWith(`https://${expectedDomain}/`)) {
      errors.push(`[${lang}] Sitemap URL ${url} does not match domain ${expectedDomain}`);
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
    const canonicalMatch = html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i);
    if (!canonicalMatch || canonicalMatch[1] !== url) {
      errors.push(`[${lang}] Canonical mismatch on ${pathname}: got ${canonicalMatch?.[1]}, expected ${url}`);
    }

    const isBlogPost = /\/blog\/[^/]+\/$/.test(pathname);
    const hasHlEn = /hreflang=["']en["']/i.test(html);
    const hasHlFa = /hreflang=["']fa["']/i.test(html);
    const hasHlDef = /hreflang=["']x-default["']/i.test(html);

    if (!hasHlEn || !hasHlDef) {
      errors.push(`[${lang}] Missing hreflang="en" or "x-default" on ${pathname}`);
    }
    if (isBlogPost && hasHlFa) {
      errors.push(`[${lang}] Untranslated blog post ${pathname} must NOT have hreflang="fa"`);
    }
    if (!isBlogPost && !hasHlFa) {
      errors.push(`[${lang}] Translated page ${pathname} missing hreflang="fa"`);
    }

    const ldMatch = html.match(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/i);
    if (!ldMatch) {
      errors.push(`[${lang}] Missing JSON-LD on ${pathname}`);
    } else {
      try { JSON.parse(ldMatch[1]); } catch { errors.push(`[${lang}] Invalid JSON-LD on ${pathname}`); }
    }

    if (/<div id=["']root["']>\s*<\/div>/i.test(html)) {
      errors.push(`[${lang}] Empty #root static HTML on ${pathname}`);
    }
  }

  console.log(`[${lang}] Verified ${locs.length} URLs in dist/${lang}/`);
}

await validateDist('en', 'abolfazlabbasi.com', expectedEnCount);
await validateDist('fa', 'fa.abolfazlabbasi.com', expectedFaCount);

if (errors.length > 0) {
  console.error(`Errors (${errors.length}):\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log(`Dual-Build SEO Quality Gate PASSED (${expectedEnCount} EN + ${expectedFaCount} FA).`);
