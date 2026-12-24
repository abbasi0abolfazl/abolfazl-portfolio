import { useEffect } from 'react';
import { homeSeo, SITE_EN_URL, SITE_FA_URL, normalizePathname } from '@/lib/seoData';

const selectors = {
  title: 'title[data-seo="title"]',
  description: 'meta[data-seo="description"]',
  canonical: 'link[data-seo="canonical"]',
  hreflangEn: 'link[data-seo="hreflang-en"]',
  hreflangFa: 'link[data-seo="hreflang-fa"]',
  hreflangDefault: 'link[data-seo="hreflang-default"]',
  ogTitle: 'meta[data-seo="og:title"]',
  ogDescription: 'meta[data-seo="og:description"]',
  ogType: 'meta[data-seo="og:type"]',
  ogUrl: 'meta[data-seo="og:url"]',
  ogImage: 'meta[data-seo="og:image"]',
  twitterTitle: 'meta[data-seo="twitter:title"]',
  twitterDescription: 'meta[data-seo="twitter:description"]',
  twitterImage: 'meta[data-seo="twitter:image"]',
  schema: 'script[data-seo="structured-data"]',
};

function setContent(selector, content) {
  const element = document.head.querySelector(selector);
  if (element && content) element.setAttribute('content', content);
}

function upsertHreflang(dataAttr, hreflang, href) {
  let el = document.head.querySelector(`link[data-seo="${dataAttr}"], link[rel="alternate"][hreflang="${hreflang}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('data-seo', dataAttr);
    el.setAttribute('rel', 'alternate');
    el.setAttribute('hreflang', hreflang);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export default function Seo({ metadata = homeSeo() }) {
  useEffect(() => {
    const isFaHost = typeof window !== 'undefined' && window.location.hostname === 'fa.abolfazlabbasi.com';
    const normalizedPath = metadata.pathname
      ? normalizePathname(metadata.pathname)
      : normalizePathname(new URL(metadata.canonical || `${SITE_EN_URL}/`).pathname);

    const enUrl = metadata.enUrl || `${SITE_EN_URL}${normalizedPath}`;
    const isBlogPost = /^\/blog\/[^/]+\/$/.test(normalizedPath);
    const hasFa = metadata.hasFaTranslation !== false && !isBlogPost;
    const faUrl = hasFa ? (metadata.faUrl || `${SITE_FA_URL}${normalizedPath}`) : null;
    const activeCanonical = isFaHost && faUrl ? faUrl : enUrl;

    document.title = metadata.title;
    const title = document.head.querySelector(selectors.title);
    if (title) title.textContent = metadata.title;

    setContent(selectors.description, metadata.description);
    setContent(selectors.ogTitle, metadata.title);
    setContent(selectors.ogDescription, metadata.description);
    setContent(selectors.ogType, metadata.type || 'website');
    setContent(selectors.ogUrl, activeCanonical);
    setContent(selectors.ogImage, metadata.image);
    setContent(selectors.twitterTitle, metadata.title);
    setContent(selectors.twitterDescription, metadata.description);
    setContent(selectors.twitterImage, metadata.image);

    let canonical = document.head.querySelector(selectors.canonical);
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('data-seo', 'canonical');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', activeCanonical);

    upsertHreflang('hreflang-en', 'en', enUrl);
    upsertHreflang('hreflang-default', 'x-default', enUrl);

    const existingFa = document.head.querySelector(selectors.hreflangFa)
      || document.head.querySelector('link[rel="alternate"][hreflang="fa"]');
    if (hasFa && faUrl) {
      upsertHreflang('hreflang-fa', 'fa', faUrl);
    } else if (existingFa) {
      existingFa.remove();
    }

    const schema = document.head.querySelector(selectors.schema);
    if (schema && metadata.schema) {
      schema.textContent = JSON.stringify(metadata.schema).replace(/</g, '\\u003c');
    }
  }, [metadata]);

  return null;
}
