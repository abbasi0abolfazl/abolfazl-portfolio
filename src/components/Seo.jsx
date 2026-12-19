import { useEffect } from 'react';
import { homeSeo } from '@/lib/seoData';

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

export default function Seo({ metadata = homeSeo() }) {
  useEffect(() => {
    document.title = metadata.title;
    const title = document.head.querySelector(selectors.title);
    if (title) title.textContent = metadata.title;

    setContent(selectors.description, metadata.description);
    setContent(selectors.ogTitle, metadata.title);
    setContent(selectors.ogDescription, metadata.description);
    setContent(selectors.ogType, metadata.type || 'website');
    setContent(selectors.ogUrl, metadata.canonical);
    setContent(selectors.ogImage, metadata.image);
    setContent(selectors.twitterTitle, metadata.title);
    setContent(selectors.twitterDescription, metadata.description);
    setContent(selectors.twitterImage, metadata.image);

    const isFaHost = typeof window !== 'undefined' && window.location.hostname === 'fa.abolfazlabbasi.com';
    const enUrl = metadata.canonical || 'https://abolfazlabbasi.com/';
    const faUrl = enUrl.replace('https://abolfazlabbasi.com', 'https://fa.abolfazlabbasi.com');
    const isBlogPost = /\/blog\/[^/]+\/?$/.test(enUrl);
    const hasFa = metadata.hasFaTranslation !== false && !isBlogPost;
    const activeCanonical = isFaHost && hasFa ? faUrl : enUrl;

    setContent(selectors.ogUrl, activeCanonical);

    const canonical = document.head.querySelector(selectors.canonical);
    if (canonical) canonical.setAttribute('href', activeCanonical);

    const hlEn = document.head.querySelector(selectors.hreflangEn);
    if (hlEn) hlEn.setAttribute('href', enUrl);

    const hlDef = document.head.querySelector(selectors.hreflangDefault);
    if (hlDef) hlDef.setAttribute('href', enUrl);

    const hlFa = document.head.querySelector(selectors.hreflangFa);
    if (hasFa) {
      if (hlFa) {
        hlFa.setAttribute('href', faUrl);
      } else {
        const link = document.createElement('link');
        link.setAttribute('data-seo', 'hreflang-fa');
        link.setAttribute('rel', 'alternate');
        link.setAttribute('hreflang', 'fa');
        link.setAttribute('href', faUrl);
        document.head.appendChild(link);
      }
    } else if (hlFa) {
      hlFa.remove();
    }

    const schema = document.head.querySelector(selectors.schema);
    if (schema && metadata.schema) {
      schema.textContent = JSON.stringify(metadata.schema).replace(/</g, '\\u003c');
    }
  }, [metadata]);

  return null;
}
