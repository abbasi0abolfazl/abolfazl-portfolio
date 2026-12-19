import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(rootDir, 'dist');

const errors = [];
const warnings = [];

const sitemapPath = path.join(distDir, 'sitemap.xml');
if (!existsSync(sitemapPath)) {
  errors.push('Missing dist/sitemap.xml');
} else {
  const xml = await readFile(sitemapPath, 'utf8');
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  if (locs.length === 0) errors.push('dist/sitemap.xml contains 0 URLs');

  const uniqueLocs = new Set(locs);
  if (uniqueLocs.size !== locs.length) errors.push('dist/sitemap.xml contains duplicate URLs');

  const seenTitles = new Map();

  for (const url of locs) {
    const pathname = url.replace(/^https:\/\/[^/]+/, '') || '/';
    const rel = pathname === '/' ? '' : pathname.replace(/^\/|\/$/g, '');
    const htmlPath = path.join(distDir, rel, 'index.html');

    if (!existsSync(htmlPath)) {
      errors.push(`Missing static HTML for ${pathname}: ${htmlPath}`);
      continue;
    }

    const html = await readFile(htmlPath, 'utf8');
    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
    if (!titleMatch || !titleMatch[1].trim()) {
      errors.push(`Missing <title> on ${pathname}`);
    } else {
      const t = titleMatch[1].trim();
      if (seenTitles.has(t)) {
        warnings.push(`Duplicate title "${t}" on ${pathname} and ${seenTitles.get(t)}`);
      } else {
        seenTitles.set(t, pathname);
      }
    }

    if (!/<meta[^>]+name=["']description["'][^>]+content=["'][^"']+["']/i.test(html)) {
      errors.push(`Missing meta description on ${pathname}`);
    }
    if (!/<link[^>]+rel=["']canonical["'][^>]+href=["']https:\/\/[^"']+["']/i.test(html)) {
      errors.push(`Missing canonical link on ${pathname}`);
    }
    if (!/hreflang=["']en["']/i.test(html) || !/hreflang=["']fa["']/i.test(html) || !/hreflang=["']x-default["']/i.test(html)) {
      errors.push(`Missing hreflang tags on ${pathname}`);
    }

    const ldMatch = html.match(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/i);
    if (!ldMatch) {
      errors.push(`Missing JSON-LD structured data on ${pathname}`);
    } else {
      try {
        JSON.parse(ldMatch[1]);
      } catch {
        errors.push(`Invalid JSON-LD structured data on ${pathname}`);
      }
    }

    if (/<div id=["']root["']>\s*<\/div>/i.test(html)) {
      errors.push(`Empty #root static HTML on ${pathname}`);
    }
  }

  console.log(`SEO Check: ${locs.length} sitemap URLs inspected.`);
}

if (warnings.length > 0) {
  console.warn(`Warnings (${warnings.length}):\n- ${warnings.join('\n- ')}`);
}
if (errors.length > 0) {
  console.error(`Errors (${errors.length}):\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log('SEO Quality Gate PASSED.');
