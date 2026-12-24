export const SITE_EN_URL = 'https://abolfazlabbasi.com';
export const SITE_FA_URL = 'https://fa.abolfazlabbasi.com';
export const SITE_URL = SITE_EN_URL;
export const OG_IMAGE_URL = `${SITE_EN_URL}/og-image.png`;

export function normalizePathname(pathname = '/') {
  const clean = String(pathname || '/').split('#')[0].split('?')[0].trim();
  if (!clean || clean === '/') return '/';
  return `/${clean.replace(/^\/+|\/+$/g, '')}/`;
}

export function getSiteOrigin(lang = 'en') {
  return lang === 'fa' ? SITE_FA_URL : SITE_EN_URL;
}

export function canonicalUrl(pathname = '/', lang = 'en') {
  return `${getSiteOrigin(lang)}${normalizePathname(pathname)}`;
}

export function buildPersonSchema(lang = 'en') {
  const isFa = lang === 'fa';
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: isFa ? 'ابوالفضل عباسی' : 'Abolfazl Abbasi',
    alternateName: isFa ? 'Abolfazl Abbasi' : 'ابوالفضل عباسی',
    url: canonicalUrl('/', isFa ? 'fa' : 'en'),
    image: OG_IMAGE_URL,
    jobTitle: isFa
      ? 'مهندس سیستم‌های هوش مصنوعی و توسعه‌دهنده سیستم‌های کوانت'
      : 'AI Systems Engineer and Quant Developer',
    email: 'contact@abolfazlabbasi.com',
    inLanguage: isFa ? 'fa-IR' : 'en-US',
    sameAs: [
      'https://github.com/abbasi0abolfazl',
      'https://www.linkedin.com/in/abbasi-abolfazl/',
    ],
    knowsAbout: isFa
      ? [
          'مدل‌های زبانی بزرگ (LLM)',
          'تولید تقویت‌شده با بازیابی (RAG)',
          'پردازش زبان طبیعی فارسی',
          'بینایی ماشین',
          'توسعه سیستم‌های کوانت و معاملات الگوریتمی',
        ]
      : [
          'Large Language Models',
          'Retrieval-Augmented Generation',
          'Natural Language Processing',
          'Computer Vision',
          'Quantitative Development',
        ],
  };
}

export const personSchema = buildPersonSchema('en');

export function createSeo({
  title,
  description,
  pathname = '/',
  type = 'website',
  schema,
  lang = 'en',
  hasFaTranslation = true,
}) {
  const normalizedPath = normalizePathname(pathname);
  const resolvedLang = lang === 'fa' && hasFaTranslation ? 'fa' : 'en';
  const enUrl = canonicalUrl(normalizedPath, 'en');
  const faUrl = hasFaTranslation ? canonicalUrl(normalizedPath, 'fa') : null;
  const activeCanonical = resolvedLang === 'fa' && faUrl ? faUrl : enUrl;

  return {
    title,
    description,
    pathname: normalizedPath,
    lang: resolvedLang,
    hasFaTranslation,
    enUrl,
    faUrl,
    canonical: activeCanonical,
    type,
    image: OG_IMAGE_URL,
    schema,
  };
}

export function homeSeo(lang = 'en') {
  const isFa = lang === 'fa';
  return createSeo({
    title: isFa
      ? 'ابوالفضل عباسی | مهندس سیستم‌های هوش مصنوعی و توسعه‌دهنده کوانت'
      : 'Abolfazl Abbasi | AI Systems Engineer & Quant Developer',
    description: isFa
      ? 'طراحی و پیاده‌سازی سیستم‌های پروداکشن هوش مصنوعی، LLM، RAG، پردازش زبان طبیعی فارسی، زیرساخت داده‌های مالی و معاملات الگوریتمی.'
      : 'AI Systems Engineer and Quant Developer building production LLM, RAG, market-data, and algorithmic-trading systems.',
    pathname: '/',
    lang: isFa ? 'fa' : 'en',
    hasFaTranslation: true,
    schema: buildPersonSchema(isFa ? 'fa' : 'en'),
  });
}

export function blogIndexSeo(lang = 'en') {
  const isFa = lang === 'fa';
  const pageUrl = canonicalUrl('/blog/', isFa ? 'fa' : 'en');
  return createSeo({
    title: isFa
      ? 'یادداشت‌های فنی و مقالات هوش مصنوعی و کوانت | ابوالفضل عباسی'
      : 'AI & Quant Engineering Notes | Abolfazl Abbasi',
    description: isFa
      ? 'فهرست یادداشت‌های فنی درباره سیستم‌های LLM، معماری RAG، پردازش زبان طبیعی فارسی، بینایی ماشین و مهندسی کوانت. متن کامل مقالات فعلاً به زبان انگلیسی منتشر شده است.'
      : 'Technical notes on LLM systems, RAG, Persian NLP, computer vision, and quantitative engineering.',
    pathname: '/blog/',
    lang: isFa ? 'fa' : 'en',
    hasFaTranslation: true,
    schema: {
      '@context': 'https://schema.org',
      '@type': 'Blog',
      name: isFa ? 'یادداشت‌های فنی هوش مصنوعی و کوانت' : 'AI & Quant Engineering Notes',
      url: pageUrl,
      inLanguage: isFa ? 'fa-IR' : 'en-US',
      author: buildPersonSchema(isFa ? 'fa' : 'en'),
    },
  });
}

export function demosSeo(lang = 'en') {
  const isFa = lang === 'fa';
  const pageUrl = canonicalUrl('/demos/', isFa ? 'fa' : 'en');
  return createSeo({
    title: isFa
      ? 'دموهای تعاملی و کیس‌استادی‌های هوش مصنوعی | ابوالفضل عباسی'
      : 'AI Project Case Studies | Abolfazl Abbasi',
    description: isFa
      ? 'نمونه‌های تعاملی و کیس‌استادی‌های سیستم‌های LLM/RAG، بات معاملاتی الگوریتمی و ارزیابی شفاف مدل YOLOv8.'
      : 'Interactive case studies covering LLM/RAG systems, quantitative workflows, and a transparent private YOLO evaluation.',
    pathname: '/demos/',
    lang: isFa ? 'fa' : 'en',
    hasFaTranslation: true,
    schema: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: isFa ? 'دموهای تعاملی و کیس‌استادی‌های هوش مصنوعی' : 'AI Project Case Studies',
      url: pageUrl,
      inLanguage: isFa ? 'fa-IR' : 'en-US',
      author: buildPersonSchema(isFa ? 'fa' : 'en'),
    },
  });
}

export function projectSeo(project, lang = 'en') {
  const hasFa = Boolean(project.titleFa && project.descriptionFa);
  const isFa = lang === 'fa' && hasFa;
  const pathname = normalizePathname(`/projects/${project.id}/`);
  const titleText = isFa ? project.titleFa : project.title;
  const descriptionText = isFa ? project.descriptionFa : project.description;
  const pageUrl = canonicalUrl(pathname, isFa ? 'fa' : 'en');

  return createSeo({
    title: isFa ? `${titleText} | ابوالفضل عباسی` : `${titleText} | Abolfazl Abbasi`,
    description: descriptionText,
    pathname,
    lang: isFa ? 'fa' : 'en',
    hasFaTranslation: hasFa,
    schema: {
      '@context': 'https://schema.org',
      '@type': 'CreativeWork',
      name: titleText,
      description: descriptionText,
      url: pageUrl,
      inLanguage: isFa ? 'fa-IR' : 'en-US',
      author: buildPersonSchema(isFa ? 'fa' : 'en'),
      ...(project.github ? { codeRepository: project.github } : {}),
      keywords: project.tags?.join(', '),
    },
  });
}

export function postSeo(post) {
  const pathname = normalizePathname(`/blog/${post.slug}/`);
  const pageUrl = canonicalUrl(pathname, 'en');

  return createSeo({
    title: `${post.title} | Abolfazl Abbasi`,
    description: post.excerpt,
    pathname,
    type: 'article',
    lang: 'en',
    hasFaTranslation: false,
    schema: {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: post.title,
      description: post.excerpt,
      datePublished: post.date,
      dateModified: post.date,
      inLanguage: 'en-US',
      url: pageUrl,
      mainEntityOfPage: pageUrl,
      author: buildPersonSchema('en'),
      publisher: buildPersonSchema('en'),
      keywords: post.tags?.join(', '),
    },
  });
}

export function contactSeo(lang = 'en') {
  const isFa = lang === 'fa';
  const pageUrl = canonicalUrl('/contact/', isFa ? 'fa' : 'en');
  return createSeo({
    title: isFa
      ? 'تماس با ابوالفضل عباسی | مهندس سیستم‌های هوش مصنوعی و کوانت'
      : 'Contact Abolfazl Abbasi | AI Systems Engineer & Quant Developer',
    description: isFa
      ? 'راه‌های ارتباط مستقیم با ابوالفضل عباسی جهت مشاوره معماری سیستم‌های هوش مصنوعی، سیستم‌های کوانت و همکاری‌های فنی.'
      : 'Get in touch with Abolfazl Abbasi. Available for AI systems engineering, quantitative architectures, consulting, and technical collaboration.',
    pathname: '/contact/',
    lang: isFa ? 'fa' : 'en',
    hasFaTranslation: true,
    schema: {
      '@context': 'https://schema.org',
      '@type': 'ContactPage',
      name: isFa ? 'تماس با ابوالفضل عباسی' : 'Contact Abolfazl Abbasi',
      url: pageUrl,
      inLanguage: isFa ? 'fa-IR' : 'en-US',
      author: buildPersonSchema(isFa ? 'fa' : 'en'),
    },
  });
}

export function linksSeo(lang = 'en') {
  const isFa = lang === 'fa';
  const pageUrl = canonicalUrl('/links/', isFa ? 'fa' : 'en');
  return createSeo({
    title: isFa
      ? 'لینک‌ها و شبکه‌های رسمی | ابوالفضل عباسی'
      : 'Links & Socials | Abolfazl Abbasi',
    description: isFa
      ? 'لینک‌های مستقیم و رسمی به پورتفولیو، گیت‌هاب، لینکدین، مقالات فنی، رزومه و راه‌های ارتباط با ابوالفضل عباسی.'
      : 'Direct links to Abolfazl Abbasi’s engineering portfolio, GitHub, LinkedIn, technical articles, and direct messaging channels.',
    pathname: '/links/',
    lang: isFa ? 'fa' : 'en',
    hasFaTranslation: true,
    schema: {
      '@context': 'https://schema.org',
      '@type': 'ProfilePage',
      name: isFa ? 'هاب لینک‌های رسمی ابوالفضل عباسی' : 'Abolfazl Abbasi Links Hub',
      url: pageUrl,
      inLanguage: isFa ? 'fa-IR' : 'en-US',
      author: buildPersonSchema(isFa ? 'fa' : 'en'),
    },
  });
}
