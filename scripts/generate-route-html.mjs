import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const projectDirectory = path.resolve(scriptDirectory, '..');
const siteLang = process.env.SITE_LANG === 'fa' ? 'fa' : 'en';
const outputDirectory = path.resolve(projectDirectory, process.env.OUT_DIR || 'dist');
const baseDomain = siteLang === 'fa' ? 'https://fa.abolfazlabbasi.com' : 'https://abolfazlabbasi.com';
const postsDirectory = path.join(projectDirectory, 'src', 'content', 'blog', 'posts');

const { projects } = await import(pathToFileURL(path.join(projectDirectory, 'src', 'data', 'projectsData.js')).href);
const {
  homeSeo,
  blogIndexSeo,
  demosSeo,
  projectSeo,
  postSeo,
  contactSeo,
  linksSeo,
} = await import(pathToFileURL(path.join(projectDirectory, 'src', 'lib', 'seoData.js')).href);

const escapeHtml = (value = '') => String(value)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

function markdownToSemanticHtml(md = '') {
  const lines = String(md).split('\n');
  const out = [];
  let inCode = false;
  let inList = false;

  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      if (inList) { out.push('</ul>'); inList = false; }
      out.push(inCode ? '</code></pre>' : '<pre><code>');
      inCode = !inCode;
      continue;
    }
    if (inCode) {
      out.push(escapeHtml(line));
      continue;
    }
    const trimmed = line.trim();
    if (!trimmed) {
      if (inList) { out.push('</ul>'); inList = false; }
      continue;
    }
    if (trimmed.startsWith('### ')) {
      if (inList) { out.push('</ul>'); inList = false; }
      out.push(`<h3>${escapeHtml(trimmed.slice(4))}</h3>`);
    } else if (trimmed.startsWith('## ')) {
      if (inList) { out.push('</ul>'); inList = false; }
      out.push(`<h2>${escapeHtml(trimmed.slice(3))}</h2>`);
    } else if (trimmed.startsWith('# ')) {
      if (inList) { out.push('</ul>'); inList = false; }
      out.push(`<h2>${escapeHtml(trimmed.slice(2))}</h2>`);
    } else if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      if (!inList) { out.push('<ul>'); inList = true; }
      out.push(`<li>${escapeHtml(trimmed.slice(2))}</li>`);
    } else {
      if (inList) { out.push('</ul>'); inList = false; }
      out.push(`<p>${escapeHtml(trimmed)}</p>`);
    }
  }
  if (inList) out.push('</ul>');
  if (inCode) out.push('</code></pre>');
  return out.join('\n');
}

function parseFrontmatter(markdown, fallbackSlug) {
  const match = markdown.match(/^---\s*\n([\s\S]*?)\n---\s*\n?/);
  const rawBody = markdown.replace(/^---\s*\n[\s\S]*?\n---\s*\n?/, '').trim();
  const values = Object.fromEntries(
    (match?.[1] || '')
      .split('\n')
      .map((line) => line.match(/^([A-Za-z][\w-]*):\s*(.*)$/))
      .filter(Boolean)
      .map(([, key, rawValue]) => {
        const value = rawValue.trim().replace(/^['"]|['"]$/g, '');
        if (key === 'tags') {
          return [key, value.replace(/^\[|\]$/g, '').split(',').map((tag) => tag.trim().replace(/^['"]|['"]$/g, '')).filter(Boolean)];
        }
        return [key, value];
      }),
  );

  return {
    slug: values.slug || fallbackSlug,
    title: values.title || fallbackSlug.replace(/-/g, ' '),
    date: values.date || '',
    excerpt: values.excerpt || 'Technical notes by Abolfazl Abbasi.',
    tags: values.tags || [],
    body: rawBody,
  };
}

async function getPosts() {
  const files = (await readdir(postsDirectory)).filter((file) => file.endsWith('.md'));
  return Promise.all(files.map(async (file) => {
    const content = await readFile(path.join(postsDirectory, file), 'utf8');
    return parseFrontmatter(content, file.replace(/\.md$/, '').replace(/^\d{4}-\d{2}-\d{2}-/, ''));
  }));
}

function ensureTrailingSlash(url) {
  return url.endsWith('/') ? url : `${url}/`;
}

function renderSeo(metadata, hasFaTranslation = true) {
  const schema = JSON.stringify(metadata.schema || {}).replace(/</g, '\\u003c');
  const enUrl = ensureTrailingSlash(metadata.canonical || 'https://abolfazlabbasi.com/');
  const faUrl = ensureTrailingSlash(enUrl.replace('https://abolfazlabbasi.com', 'https://fa.abolfazlabbasi.com'));
  const canonicalUrl = siteLang === 'fa' && hasFaTranslation ? faUrl : enUrl;
  const hreflangTags = hasFaTranslation
    ? `    <link data-seo="hreflang-en" rel="alternate" hreflang="en" href="${escapeHtml(enUrl)}" />
    <link data-seo="hreflang-fa" rel="alternate" hreflang="fa" href="${escapeHtml(faUrl)}" />
    <link data-seo="hreflang-default" rel="alternate" hreflang="x-default" href="${escapeHtml(enUrl)}" />`
    : `    <link data-seo="hreflang-en" rel="alternate" hreflang="en" href="${escapeHtml(enUrl)}" />
    <link data-seo="hreflang-default" rel="alternate" hreflang="x-default" href="${escapeHtml(enUrl)}" />`;

  return `    <title data-seo="title">${escapeHtml(metadata.title)}</title>
    <meta data-seo="description" name="description" content="${escapeHtml(metadata.description)}" />
    <link data-seo="canonical" rel="canonical" href="${escapeHtml(canonicalUrl)}" />
${hreflangTags}

    <!-- Open Graph -->
    <meta data-seo="og:title" property="og:title" content="${escapeHtml(metadata.title)}" />
    <meta data-seo="og:description" property="og:description" content="${escapeHtml(metadata.description)}" />
    <meta data-seo="og:type" property="og:type" content="${escapeHtml(metadata.type || 'website')}" />
    <meta data-seo="og:site_name" property="og:site_name" content="Abolfazl Abbasi" />
    <meta data-seo="og:url" property="og:url" content="${escapeHtml(metadata.canonical)}" />
    <meta data-seo="og:image" property="og:image" content="${escapeHtml(metadata.image)}" />

    <!-- Twitter -->
    <meta data-seo="twitter:card" name="twitter:card" content="summary_large_image" />
    <meta data-seo="twitter:title" name="twitter:title" content="${escapeHtml(metadata.title)}" />
    <meta data-seo="twitter:description" name="twitter:description" content="${escapeHtml(metadata.description)}" />
    <meta data-seo="twitter:image" name="twitter:image" content="${escapeHtml(metadata.image)}" />
    <script data-seo="structured-data" type="application/ld+json">${schema}</script>`;
}

function injectSeoAndBody(template, metadata, bodyHtml, hasFaTranslation = true) {
  const seoPattern = /<!-- seo:meta:start -->[\s\S]*?<!-- seo:meta:end -->/;
  let output = template
    .replace(/<html lang="en" class="dark" data-theme="dark">/, `<html lang="${siteLang}" dir="${siteLang === 'fa' ? 'rtl' : 'ltr'}" class="dark" data-theme="dark">`)
    .replace(seoPattern, `<!-- seo:meta:start -->\n${renderSeo(metadata, hasFaTranslation)}\n    <!-- seo:meta:end -->`);
  
  if (bodyHtml) {
    // Replace <div id="root"></div> with crawler-friendly pre-rendered semantic HTML
    output = output.replace(
      /<div id="root">\s*<\/div>/,
      `<div id="root">${bodyHtml}</div>`
    );
  }
  return output;
}

// Semantic fallback HTML builders for search engines and crawlers
function buildHomeBody(allProjects, allPosts) {
  const isFa = siteLang === 'fa';
  return `
    <header style="padding: 2rem 1rem; max-width: 1200px; margin: auto;">
      <h1>${isFa ? 'ابوالفضل عباسی | مهندس سیستم‌های هوش مصنوعی و توسعه‌دهنده کوانت' : 'Abolfazl Abbasi | AI Systems Engineer &amp; Quant Developer'}</h1>
      <p>${isFa ? 'طراحی و پیاده‌سازی سیستم‌های هوش مصنوعی، LLM، RAG، زیرساخت داده‌های مالی و معاملات الگوریتمی.' : 'Building production LLM, RAG, market-data research infrastructure, and algorithmic trading systems.'}</p>
      <nav>
        <a href="/#about">${isFa ? 'درباره من' : 'About'}</a> | <a href="/#projects">${isFa ? 'پروژه‌ها' : 'Projects'}</a> | <a href="/blog/">${isFa ? 'وبلاگ' : 'Blog'}</a> | <a href="/links/">${isFa ? 'لینک‌ها' : 'Links'}</a> | <a href="/contact/">${isFa ? 'تماس' : 'Contact'}</a>
      </nav>
    </header>
    <main style="max-width: 1200px; margin: auto; padding: 1rem;">
      <section id="featured-projects">
        <h2>${isFa ? 'پروژه‌های مهندسی منتخب' : 'Featured Engineering Projects'}</h2>
        <ul>
          ${allProjects.map((p) => `
            <li>
              <h3><a href="/projects/${p.id}/">${escapeHtml(isFa && p.titleFa ? p.titleFa : p.title)}</a></h3>
              <p>${escapeHtml(isFa && p.descriptionFa ? p.descriptionFa : p.description)}</p>
              <small>Tech: ${escapeHtml(p.tags?.join(', ') || '')}</small>
            </li>
          `).join('')}
        </ul>
      </section>
      ${isFa ? '' : `<section id="recent-articles">
        <h2>Recent Technical Notes &amp; Articles</h2>
        <ul>
          ${allPosts.slice(0, 6).map((post) => `
            <li>
              <h3><a href="/blog/${post.slug}/">${escapeHtml(post.title)}</a></h3>
              <time datetime="${post.date}">${post.date}</time>
              <p>${escapeHtml(post.excerpt)}</p>
            </li>
          `).join('')}
        </ul>
      </section>`}
    </main>
  `;
}

function buildBlogIndexBody(allPosts) {
  return `
    <header style="padding: 2rem 1rem; max-width: 1000px; margin: auto;">
      <h1>Technical Notes &amp; Blog | Abolfazl Abbasi</h1>
      <p>In-depth technical articles on AI engineering, LLM systems, Persian NLP, audio AI, and quant systems.</p>
      <nav><a href="/">Home</a> | <a href="/blog">Blog</a> | <a href="/links">Links</a> | <a href="/contact">Contact</a></nav>
    </header>
    <main style="max-width: 1000px; margin: auto; padding: 1rem;">
      <section>
        <ul>
          ${allPosts.map((post) => `
            <li style="margin-bottom: 2rem;">
              <h2><a href="/blog/${post.slug}">${escapeHtml(post.title)}</a></h2>
              <time datetime="${post.date}">${post.date}</time>
              <p>${escapeHtml(post.excerpt)}</p>
              <small>Tags: ${escapeHtml(post.tags?.join(', ') || '')}</small>
            </li>
          `).join('')}
        </ul>
      </section>
    </main>
  `;
}

function buildPostDetailBody(post) {
  return `
    <article style="max-width: 800px; margin: auto; padding: 2rem 1rem;">
      <header>
        <p><a href="/blog">&larr; Back to all articles</a></p>
        <h1>${escapeHtml(post.title)}</h1>
        <p>Published: <time datetime="${post.date}">${post.date}</time> by Abolfazl Abbasi</p>
        <p>Tags: ${escapeHtml(post.tags?.join(', ') || '')}</p>
      </header>
      <div class="article-content">
        <p><strong>${escapeHtml(post.excerpt)}</strong></p>
        <hr />
        <div class="article-content-body">
          ${markdownToSemanticHtml(post.body)}
        </div>
      </div>
    </article>
  `;
}

function buildProjectDetailBody(project) {
  return `
    <article style="max-width: 900px; margin: auto; padding: 2rem 1rem;">
      <header>
        <p><a href="/#projects">&larr; Back to all projects</a></p>
        <h1>${escapeHtml(project.title)}</h1>
        <p>Category: ${escapeHtml(project.tech?.join(', ') || '')} | Year: ${project.year || '2026'}</p>
      </header>
      <main>
        <section>
          <h2>Overview</h2>
          <p>${escapeHtml(project.overview || project.description)}</p>
        </section>
        ${project.challenge ? `<section><h2>Engineering Challenge</h2><p>${escapeHtml(project.challenge)}</p></section>` : ''}
        ${project.solution ? `<section><h2>Architecture &amp; Solution</h2><p>${escapeHtml(project.solution)}</p></section>` : ''}
        ${project.role ? `<section><h2>Role &amp; Contribution</h2><p>${escapeHtml(project.role)}</p></section>` : ''}
        <section>
          <h2>Technologies Used</h2>
          <p>${escapeHtml(project.tags?.join(' • ') || '')}</p>
        </section>
        ${project.github ? `<p><a href="${project.github}" target="_blank" rel="noopener">View Source on GitHub</a></p>` : ''}
        ${project.demo ? `<p><a href="${project.demo}" target="_blank" rel="noopener">Live Demo</a></p>` : ''}
      </main>
    </article>
  `;
}

function buildContactBody() {
  return `
    <header style="padding: 2rem 1rem; max-width: 900px; margin: auto;">
      <nav><a href="/">&larr; Home</a> | <a href="/blog">Blog</a> | <a href="/links">Links</a></nav>
      <h1>Contact Abolfazl Abbasi | AI Systems Engineer &amp; Quant Developer</h1>
      <p>Direct contact and inquiry channels for engineering collaborations, AI systems consulting, and technical leadership.</p>
    </header>
    <main style="max-width: 900px; margin: auto; padding: 1rem;">
      <section>
        <h2>Direct Communication Channels</h2>
        <ul>
          <li><strong>Email:</strong> <a href="mailto:contact@abolfazlabbasi.com">contact@abolfazlabbasi.com</a></li>
          <li><strong>Phone / WhatsApp / Telegram:</strong> <a href="tel:+989334441301">+98 933 444 1301</a></li>
          <li><strong>GitHub:</strong> <a href="https://github.com/abbasi0abolfazl" target="_blank" rel="noopener">@abbasi0abolfazl</a></li>
          <li><strong>LinkedIn:</strong> <a href="https://www.linkedin.com/in/abbasi-abolfazl/" target="_blank" rel="noopener">abbasi-abolfazl</a></li>
          <li><strong>Location:</strong> Iran (Available for Remote Work Worldwide)</li>
        </ul>
      </section>
    </main>
  `;
}

function buildLinksBody() {
  return `
    <header style="padding: 2rem 1rem; max-width: 700px; margin: auto; text-align: center;">
      <nav><a href="/">&larr; Home</a> | <a href="/blog">Blog</a> | <a href="/contact">Contact</a></nav>
      <h1>Abolfazl Abbasi | Links &amp; Verified Profiles</h1>
      <p>AI Systems Engineer &amp; Quant Developer</p>
      <p><em>Unified links hub in development • Direct links active below</em></p>
    </header>
    <main style="max-width: 700px; margin: auto; padding: 1rem;">
      <ul>
        <li><a href="/">Official Portfolio &amp; Projects</a></li>
        <li><a href="/contact">Contact Page &amp; Message Relay</a></li>
        <li><a href="https://github.com/abbasi0abolfazl" target="_blank" rel="noopener">GitHub Profile</a></li>
        <li><a href="https://www.linkedin.com/in/abbasi-abolfazl/" target="_blank" rel="noopener">LinkedIn Network</a></li>
        <li><a href="/blog">Technical Notes &amp; Blog</a></li>
        <li><a href="/demos">Interactive AI Demos</a></li>
      </ul>
    </main>
  `;
}

async function writeRoute(template, pathname, metadata, bodyHtml, hasFaTranslation = true) {
  const relativeDirectory = pathname === '/' ? '' : pathname.replace(/^\//, '');
  const destination = path.join(outputDirectory, relativeDirectory, 'index.html');
  await mkdir(path.dirname(destination), { recursive: true });
  await writeFile(destination, injectSeoAndBody(template, metadata, bodyHtml, hasFaTranslation));
}

// Generate comprehensive sitemap.xml & robots.txt
async function generateSitemap(allPosts, allProjects) {
  const baseUrl = baseDomain;
  const today = new Date().toISOString().split('T')[0];

  const urls = [
    { loc: `${baseUrl}/`, priority: '1.0', changefreq: 'weekly', lastmod: today },
    { loc: `${baseUrl}/contact/`, priority: '0.9', changefreq: 'monthly', lastmod: today },
    { loc: `${baseUrl}/links/`, priority: '0.8', changefreq: 'monthly', lastmod: today },
    { loc: `${baseUrl}/blog/`, priority: '0.9', changefreq: 'weekly', lastmod: today },
    { loc: `${baseUrl}/demos/`, priority: '0.7', changefreq: 'monthly', lastmod: today },
  ];

  if (siteLang === 'en') {
    for (const post of allPosts) {
      urls.push({
        loc: `${baseUrl}/blog/${post.slug}/`,
        priority: '0.8',
        changefreq: 'monthly',
        lastmod: post.date || today,
      });
    }
  }

  for (const project of allProjects) {
    urls.push({
      loc: `${baseUrl}/projects/${project.id}/`,
      priority: '0.8',
      changefreq: 'monthly',
      lastmod: today,
    });
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`).join('\n')}
</urlset>
`;

  await writeFile(path.join(outputDirectory, 'sitemap.xml'), xml, 'utf8');
  await writeFile(path.join(outputDirectory, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${baseUrl}/sitemap.xml\n`, 'utf8');
  if (siteLang === 'en') {
    await writeFile(path.join(projectDirectory, 'public', 'sitemap.xml'), xml, 'utf8');
  }
  console.log(`[${siteLang}] Generated sitemap.xml with ${urls.length} URLs.`);
}

const template = await readFile(path.join(outputDirectory, 'index.html'), 'utf8');
const posts = await getPosts();

await writeRoute(template, '/', homeSeo(), buildHomeBody(projects, posts));
await writeRoute(template, '/contact', contactSeo(), buildContactBody());
await writeRoute(template, '/links', linksSeo(), buildLinksBody());
await writeRoute(template, '/blog', blogIndexSeo(), buildBlogIndexBody(posts));
await writeRoute(template, '/demos', demosSeo(), `
  <header style="padding: 2rem 1rem; max-width: 1000px; margin: auto;">
    <h1>Interactive AI Demos | Abolfazl Abbasi</h1>
    <p>Live interactive demonstrations of AI systems, LLM pipelines, and quantitative engineering tools.</p>
    <nav><a href="/">Home</a> | <a href="/blog">Blog</a> | <a href="/links">Links</a> | <a href="/contact">Contact</a></nav>
  </header>
`);

await Promise.all(projects.map((project) => writeRoute(template, `/projects/${project.id}`, projectSeo(project), buildProjectDetailBody(project), true)));
await Promise.all(posts.map((post) => writeRoute(template, `/blog/${post.slug}`, postSeo(post), buildPostDetailBody(post), false)));

await generateSitemap(posts, projects);

console.log(`Generated static SEO metadata & semantic body content for ${projects.length} project routes and ${posts.length} blog routes.`);
