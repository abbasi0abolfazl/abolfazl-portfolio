import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const projectDirectory = path.resolve(scriptDirectory, '..');
const siteLang = process.env.SITE_LANG === 'fa' ? 'fa' : 'en';
const isFa = siteLang === 'fa';
const outputDirectory = path.resolve(projectDirectory, process.env.OUT_DIR || 'dist');
const baseDomain = isFa ? 'https://fa.abolfazlabbasi.com' : 'https://abolfazlabbasi.com';
const enDomain = 'https://abolfazlabbasi.com';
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

function getGitLastMod(relativePath, fallback = '2026-12-19') {
  try {
    const out = execFileSync('git', ['log', '-1', '--format=%cs', '--', relativePath], {
      cwd: projectDirectory,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    return /^\d{4}-\d{2}-\d{2}$/.test(out) ? out : fallback;
  } catch {
    return fallback;
  }
}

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

function parseFrontmatter(markdown, fallbackSlug, fileName) {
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
    fileName,
    excerpt: values.excerpt || 'Technical notes by Abolfazl Abbasi.',
    tags: values.tags || [],
    body: rawBody,
  };
}

async function getPosts() {
  const files = (await readdir(postsDirectory)).filter((file) => file.endsWith('.md')).sort();
  return Promise.all(files.map(async (file) => {
    const content = await readFile(path.join(postsDirectory, file), 'utf8');
    return parseFrontmatter(content, file.replace(/\.md$/, '').replace(/^\d{4}-\d{2}-\d{2}-/, ''), file);
  }));
}

function renderSeo(metadata) {
  const schema = JSON.stringify(metadata.schema || {}).replace(/</g, '\\u003c');
  const enUrl = metadata.enUrl;
  const faUrl = metadata.faUrl;
  const activeCanonical = metadata.canonical;
  const hasFaTranslation = Boolean(metadata.hasFaTranslation && faUrl);

  const hreflangTags = hasFaTranslation
    ? `    <link data-seo="hreflang-en" rel="alternate" hreflang="en" href="${escapeHtml(enUrl)}" />
    <link data-seo="hreflang-fa" rel="alternate" hreflang="fa" href="${escapeHtml(faUrl)}" />
    <link data-seo="hreflang-default" rel="alternate" hreflang="x-default" href="${escapeHtml(enUrl)}" />`
    : `    <link data-seo="hreflang-en" rel="alternate" hreflang="en" href="${escapeHtml(enUrl)}" />
    <link data-seo="hreflang-default" rel="alternate" hreflang="x-default" href="${escapeHtml(enUrl)}" />`;

  return `    <title data-seo="title">${escapeHtml(metadata.title)}</title>
    <meta data-seo="description" name="description" content="${escapeHtml(metadata.description)}" />
    <link data-seo="canonical" rel="canonical" href="${escapeHtml(activeCanonical)}" />
${hreflangTags}

    <!-- Open Graph -->
    <meta data-seo="og:title" property="og:title" content="${escapeHtml(metadata.title)}" />
    <meta data-seo="og:description" property="og:description" content="${escapeHtml(metadata.description)}" />
    <meta data-seo="og:type" property="og:type" content="${escapeHtml(metadata.type || 'website')}" />
    <meta data-seo="og:site_name" property="og:site_name" content="${escapeHtml(isFa ? 'ابوالفضل عباسی' : 'Abolfazl Abbasi')}" />
    <meta data-seo="og:url" property="og:url" content="${escapeHtml(activeCanonical)}" />
    <meta data-seo="og:image" property="og:image" content="${escapeHtml(metadata.image)}" />

    <!-- Twitter -->
    <meta data-seo="twitter:card" name="twitter:card" content="summary_large_image" />
    <meta data-seo="twitter:title" name="twitter:title" content="${escapeHtml(metadata.title)}" />
    <meta data-seo="twitter:description" name="twitter:description" content="${escapeHtml(metadata.description)}" />
    <meta data-seo="twitter:image" name="twitter:image" content="${escapeHtml(metadata.image)}" />
    <script data-seo="structured-data" type="application/ld+json">${schema}</script>`;
}

function injectSeoAndBody(template, metadata, bodyHtml, { noindex = false } = {}) {
  const seoPattern = /<!-- seo:meta:start -->[\s\S]*?<!-- seo:meta:end -->/;
  const seoBlock = noindex
    ? `    <title data-seo="title">${escapeHtml(metadata.title)}</title>
    <meta data-seo="description" name="description" content="${escapeHtml(metadata.description)}" />
    <meta name="robots" content="noindex, nofollow" />`
    : renderSeo(metadata);

  let output = template
    .replace(/<html[^>]*>/, `<html lang="${siteLang}" dir="${isFa ? 'rtl' : 'ltr'}" class="dark" data-theme="dark">`)
    .replace(seoPattern, `<!-- seo:meta:start -->\n${seoBlock}\n    <!-- seo:meta:end -->`);

  if (bodyHtml) {
    output = output.replace(
      /<div id="root">\s*<\/div>/,
      `<div id="root">${bodyHtml}</div>`
    );
  }
  return output;
}

function buildNav() {
  if (isFa) {
    return `<nav><a href="/">صفحه اصلی</a> | <a href="/#about">درباره من</a> | <a href="/#projects">پروژه‌ها</a> | <a href="/blog/">وبلاگ</a> | <a href="/demos/">دموها</a> | <a href="/links/">لینک‌ها</a> | <a href="/contact/">تماس</a></nav>`;
  }
  return `<nav><a href="/">Home</a> | <a href="/#about">About</a> | <a href="/#projects">Projects</a> | <a href="/blog/">Blog</a> | <a href="/demos/">Demos</a> | <a href="/links/">Links</a> | <a href="/contact/">Contact</a></nav>`;
}

function buildHomeBody(allProjects, allPosts) {
  return `
    <header style="padding: 2rem 1rem; max-width: 1200px; margin: auto;">
      <h1>${isFa ? 'ابوالفضل عباسی | مهندس سیستم‌های هوش مصنوعی و توسعه‌دهنده کوانت' : 'Abolfazl Abbasi | AI Systems Engineer &amp; Quant Developer'}</h1>
      <p>${isFa ? 'معماری و پیاده‌سازی سیستم‌های پروداکشن هوش مصنوعی، LLM، RAG، پردازش زبان طبیعی فارسی، زیرساخت داده‌های مالی و معاملات الگوریتمی.' : 'Building production LLM, RAG, market-data research infrastructure, and algorithmic trading systems.'}</p>
      ${buildNav()}
    </header>
    <main style="max-width: 1200px; margin: auto; padding: 1rem;">
      <section id="featured-projects">
        <h2>${isFa ? 'پروژه‌های مهندسی منتخب' : 'Featured Engineering Projects'}</h2>
        <ul>
          ${allProjects.map((p) => `
            <li>
              <h3><a href="/projects/${p.id}/">${escapeHtml(isFa && p.titleFa ? p.titleFa : p.title)}</a></h3>
              <p>${escapeHtml(isFa && p.descriptionFa ? p.descriptionFa : p.description)}</p>
              <small>${isFa ? 'فناوری‌ها' : 'Tech'}: ${escapeHtml(p.tags?.join(', ') || '')}</small>
            </li>
          `).join('')}
        </ul>
      </section>
      <section id="recent-articles">
        <h2>${isFa ? 'یادداشت‌های فنی اخیر (به زبان انگلیسی)' : 'Recent Technical Notes &amp; Articles'}</h2>
        <ul>
          ${allPosts.slice(0, 6).map((post) => `
            <li>
              <h3><a href="${isFa ? `${enDomain}/blog/${post.slug}/` : `/blog/${post.slug}/`}"${isFa ? ' hreflang="en"' : ''}>${escapeHtml(post.title)}</a></h3>
              <time datetime="${post.date}">${post.date}</time>
              <p>${escapeHtml(post.excerpt)}</p>
            </li>
          `).join('')}
        </ul>
      </section>
    </main>
  `;
}

function buildBlogIndexBody(allPosts) {
  if (isFa) {
    return `
    <header style="padding: 2rem 1rem; max-width: 1000px; margin: auto;">
      <h1>یادداشت‌های فنی و وبلاگ | ابوالفضل عباسی</h1>
      <p>مقالات تخصصی درباره معماری‌های هوش مصنوعی، LLM، RAG، پردازش زبان طبیعی فارسی، پردازش صوت و سیستم‌های کوانت.</p>
      <p><em>توجه: متن کامل مقالات فنی در حال حاضر به زبان انگلیسی منتشر شده است و هر مقاله از دامنه اصلی انگلیسی بارگذاری می‌شود.</em></p>
      ${buildNav()}
    </header>
    <main style="max-width: 1000px; margin: auto; padding: 1rem;">
      <section>
        <ul>
          ${allPosts.map((post) => `
            <li style="margin-bottom: 2rem;">
              <h2 dir="ltr"><a href="${enDomain}/blog/${post.slug}/" hreflang="en">${escapeHtml(post.title)}</a></h2>
              <time datetime="${post.date}">${post.date}</time>
              <p dir="ltr">${escapeHtml(post.excerpt)}</p>
              <small dir="ltr">Tags: ${escapeHtml(post.tags?.join(', ') || '')}</small>
            </li>
          `).join('')}
        </ul>
      </section>
    </main>
  `;
  }

  return `
    <header style="padding: 2rem 1rem; max-width: 1000px; margin: auto;">
      <h1>Technical Notes &amp; Blog | Abolfazl Abbasi</h1>
      <p>In-depth technical articles on AI engineering, LLM systems, Persian NLP, audio AI, and quant systems.</p>
      ${buildNav()}
    </header>
    <main style="max-width: 1000px; margin: auto; padding: 1rem;">
      <section>
        <ul>
          ${allPosts.map((post) => `
            <li style="margin-bottom: 2rem;">
              <h2><a href="/blog/${post.slug}/">${escapeHtml(post.title)}</a></h2>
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
        <p><a href="/blog/">&larr; Back to all articles</a></p>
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
  const title = isFa && project.titleFa ? project.titleFa : project.title;
  const overview = isFa && project.overviewFa ? project.overviewFa : (project.overview || project.description);
  const challenge = isFa && project.challengeFa ? project.challengeFa : project.challenge;
  const solution = isFa && project.solutionFa ? project.solutionFa : project.solution;
  const role = isFa && project.roleFa ? project.roleFa : project.role;
  const results = isFa && project.resultsFa ? project.resultsFa : project.results;
  const lessons = isFa && project.lessonsFa ? project.lessonsFa : project.lessons;

  return `
    <article style="max-width: 900px; margin: auto; padding: 2rem 1rem;">
      <header>
        <p><a href="/#projects">${isFa ? 'بازگشت به فهرست سیستم‌ها &rarr;' : '&larr; Back to all projects'}</a></p>
        <h1>${escapeHtml(title)}</h1>
        <p>${isFa ? 'حوزه' : 'Category'}: ${escapeHtml(project.tech?.join(', ') || '')} | ${isFa ? 'سال' : 'Year'}: ${escapeHtml(project.year || '2026')}</p>
      </header>
      <main>
        <section>
          <h2>${isFa ? 'شناسنامه و نمای کلی سیستم' : 'Overview'}</h2>
          <p>${escapeHtml(overview)}</p>
        </section>
        ${challenge ? `<section><h2>${isFa ? 'چالش مهندسی' : 'Engineering Challenge'}</h2><p>${escapeHtml(challenge)}</p></section>` : ''}
        ${solution ? `<section><h2>${isFa ? 'معماری راهکار و پیاده‌سازی' : 'Architecture &amp; Solution'}</h2><p>${escapeHtml(solution)}</p></section>` : ''}
        ${role ? `<section><h2>${isFa ? 'نقش معماری و مسئولیت' : 'Role &amp; Contribution'}</h2><p>${escapeHtml(role)}</p></section>` : ''}
        ${Array.isArray(results) && results.length > 0 ? `<section><h2>${isFa ? 'نتایج کلیدی' : 'Key Results'}</h2><ul>${results.map((r) => `<li>${escapeHtml(r)}</li>`).join('')}</ul></section>` : ''}
        ${lessons ? `<section><h2>${isFa ? 'درس‌آموخته‌ها' : 'Lessons Learned'}</h2><p>${escapeHtml(lessons)}</p></section>` : ''}
        <section>
          <h2>${isFa ? 'فناوری‌های به‌کاررفته' : 'Technologies Used'}</h2>
          <p>${escapeHtml(project.tags?.join(' • ') || '')}</p>
        </section>
        ${project.github ? `<p><a href="${escapeHtml(project.github)}" target="_blank" rel="noopener">${isFa ? 'مشاهده سورس کد در گیت‌هاب' : 'View Source on GitHub'}</a></p>` : ''}
        ${project.demo ? `<p><a href="${escapeHtml(project.demo)}" target="_blank" rel="noopener">${isFa ? 'مشاهده دمو' : 'Live Demo'}</a></p>` : ''}
      </main>
    </article>
  `;
}

function buildContactBody() {
  if (isFa) {
    return `
    <header style="padding: 2rem 1rem; max-width: 900px; margin: auto;">
      ${buildNav()}
      <h1>تماس با ابوالفضل عباسی | مهندس سیستم‌های هوش مصنوعی و توسعه‌دهنده کوانت</h1>
      <p>راه‌های ارتباط مستقیم جهت همکاری‌های مهندسی، مشاوره معماری سیستم‌های هوش مصنوعی و طراحی سیستم‌های کوانت.</p>
    </header>
    <main style="max-width: 900px; margin: auto; padding: 1rem;">
      <section>
        <h2>پل‌های ارتباط مستقیم</h2>
        <ul>
          <li><strong>ایمیل:</strong> <a href="mailto:contact@abolfazlabbasi.com" dir="ltr">contact@abolfazlabbasi.com</a></li>
          <li><strong>تلفن / واتس‌اپ / تلگرام:</strong> <a href="tel:+989334441301" dir="ltr">+98 933 444 1301</a></li>
          <li><strong>گیت‌هاب:</strong> <a href="https://github.com/abbasi0abolfazl" target="_blank" rel="noopener" dir="ltr">@abbasi0abolfazl</a></li>
          <li><strong>لینکدین:</strong> <a href="https://www.linkedin.com/in/abbasi-abolfazl/" target="_blank" rel="noopener" dir="ltr">abbasi-abolfazl</a></li>
          <li><strong>موقعیت:</strong> ایران (آماده همکاری ریموت در سطح بین‌المللی)</li>
        </ul>
      </section>
    </main>
  `;
  }

  return `
    <header style="padding: 2rem 1rem; max-width: 900px; margin: auto;">
      ${buildNav()}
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
  if (isFa) {
    return `
    <header style="padding: 2rem 1rem; max-width: 700px; margin: auto; text-align: center;">
      ${buildNav()}
      <h1>ابوالفضل عباسی | لینک‌ها و پروفایل‌های رسمی</h1>
      <p>مهندس سیستم‌های هوش مصنوعی و توسعه‌دهنده کوانت</p>
      <p><em>تمامی کانال‌های ارتباطی و مخازن رسمی در زیر فعال هستند.</em></p>
    </header>
    <main style="max-width: 700px; margin: auto; padding: 1rem;">
      <ul>
        <li><a href="/">پورتفولیو و پروژه‌های رسمی</a></li>
        <li><a href="/contact/">صفحه تماس و ارسال پیام مستقیم</a></li>
        <li><a href="https://github.com/abbasi0abolfazl" target="_blank" rel="noopener">پروفایل گیت‌هاب</a></li>
        <li><a href="https://www.linkedin.com/in/abbasi-abolfazl/" target="_blank" rel="noopener">شبکه حرفه‌ای لینکدین</a></li>
        <li><a href="/blog/">یادداشت‌های فنی و وبلاگ</a></li>
        <li><a href="/demos/">دموهای تعاملی هوش مصنوعی</a></li>
      </ul>
    </main>
  `;
  }

  return `
    <header style="padding: 2rem 1rem; max-width: 700px; margin: auto; text-align: center;">
      ${buildNav()}
      <h1>Abolfazl Abbasi | Links &amp; Verified Profiles</h1>
      <p>AI Systems Engineer &amp; Quant Developer</p>
      <p><em>Unified links hub in development • Direct links active below</em></p>
    </header>
    <main style="max-width: 700px; margin: auto; padding: 1rem;">
      <ul>
        <li><a href="/">Official Portfolio &amp; Projects</a></li>
        <li><a href="/contact/">Contact Page &amp; Message Relay</a></li>
        <li><a href="https://github.com/abbasi0abolfazl" target="_blank" rel="noopener">GitHub Profile</a></li>
        <li><a href="https://www.linkedin.com/in/abbasi-abolfazl/" target="_blank" rel="noopener">LinkedIn Network</a></li>
        <li><a href="/blog/">Technical Notes &amp; Blog</a></li>
        <li><a href="/demos/">Interactive AI Demos</a></li>
      </ul>
    </main>
  `;
}

function buildDemosBody() {
  if (isFa) {
    return `
    <header style="padding: 2rem 1rem; max-width: 1000px; margin: auto;">
      <h1>دموهای تعاملی هوش مصنوعی | ابوالفضل عباسی</h1>
      <p>کیس‌استادی‌های تعاملی سیستم‌های LLM/RAG، بات معاملاتی الگوریتمی و ارزیابی شفاف مدل بینایی ماشین YOLOv8.</p>
      ${buildNav()}
    </header>
    <main style="max-width: 1000px; margin: auto; padding: 1rem;">
      <ul>
        <li>دستیار حقوقی مبتنی بر RAG و بازیابی معنایی</li>
        <li>شبیه‌ساز رابط کاربری بات معاملاتی الگوریتمی EUR/USD</li>
        <li>گزارش شفاف کیس‌استادی تشخیص الگوهای نموداری با YOLOv8</li>
      </ul>
    </main>
  `;
  }

  return `
    <header style="padding: 2rem 1rem; max-width: 1000px; margin: auto;">
      <h1>Interactive AI Demos | Abolfazl Abbasi</h1>
      <p>Interactive case studies covering LLM/RAG pipelines, quantitative workflows, and a transparent YOLOv8 evaluation.</p>
      ${buildNav()}
    </header>
    <main style="max-width: 1000px; margin: auto; padding: 1rem;">
      <ul>
        <li>Legal Reasoning RAG Chatbot simulation</li>
        <li>Algorithmic EUR/USD Trading Bot UI simulation</li>
        <li>Transparent YOLOv8 Chart Pattern Detection case study</li>
      </ul>
    </main>
  `;
}

function buildNotFoundBody() {
  if (isFa) {
    return `
    <main style="max-width: 700px; margin: 4rem auto; padding: 2rem 1rem; text-align: center;">
      <h1>۴۰۴ — صفحه مورد نظر یافت نشد</h1>
      <p>صفحه‌ای که به دنبال آن هستید وجود ندارد یا آدرس آن تغییر یافته است.</p>
      <p><a href="/">بازگشت به صفحه اصلی</a></p>
    </main>
  `;
  }
  return `
    <main style="max-width: 700px; margin: 4rem auto; padding: 2rem 1rem; text-align: center;">
      <h1>404 — Page Not Found</h1>
      <p>The page you are looking for does not exist or has been moved.</p>
      <p><a href="/">Back to Home</a></p>
    </main>
  `;
}

async function writeRoute(template, pathname, metadata, bodyHtml, options = {}) {
  const relativeDirectory = pathname === '/' ? '' : pathname.replace(/^\/|\/$/g, '');
  const destination = path.join(outputDirectory, relativeDirectory, 'index.html');
  await mkdir(path.dirname(destination), { recursive: true });
  await writeFile(destination, injectSeoAndBody(template, metadata, bodyHtml, options));
}

async function generateSitemap(allPosts, allProjects) {
  const coreMod = {
    '/': getGitLastMod('src/pages/Home.jsx'),
    '/contact/': getGitLastMod('src/pages/ContactPage.jsx'),
    '/links/': getGitLastMod('src/pages/LinksPage.jsx'),
    '/blog/': getGitLastMod('src/pages/Blog.jsx'),
    '/demos/': getGitLastMod('src/pages/Demos.jsx'),
  };
  const projectsMod = getGitLastMod('src/data/projectsData.js');

  const urls = [
    { loc: `${baseDomain}/`, priority: '1.0', changefreq: 'weekly', lastmod: coreMod['/'] },
    { loc: `${baseDomain}/contact/`, priority: '0.9', changefreq: 'monthly', lastmod: coreMod['/contact/'] },
    { loc: `${baseDomain}/links/`, priority: '0.8', changefreq: 'monthly', lastmod: coreMod['/links/'] },
    { loc: `${baseDomain}/blog/`, priority: '0.9', changefreq: 'weekly', lastmod: coreMod['/blog/'] },
    { loc: `${baseDomain}/demos/`, priority: '0.7', changefreq: 'monthly', lastmod: coreMod['/demos/'] },
  ];

  if (!isFa) {
    for (const post of allPosts) {
      urls.push({
        loc: `${baseDomain}/blog/${post.slug}/`,
        priority: '0.8',
        changefreq: 'monthly',
        lastmod: post.date || getGitLastMod(`src/content/blog/posts/${post.fileName}`),
      });
    }
  }

  for (const project of allProjects) {
    urls.push({
      loc: `${baseDomain}/projects/${project.id}/`,
      priority: '0.8',
      changefreq: 'monthly',
      lastmod: projectsMod,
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
  await writeFile(
    path.join(outputDirectory, 'robots.txt'),
    `User-agent: *\nAllow: /\n\nSitemap: ${baseDomain}/sitemap.xml\n`,
    'utf8'
  );
  if (!isFa) {
    await writeFile(path.join(projectDirectory, 'public', 'sitemap.xml'), xml, 'utf8');
  }
  console.log(`[${siteLang}] Generated sitemap.xml with ${urls.length} URLs.`);
}

const template = await readFile(path.join(outputDirectory, 'index.html'), 'utf8');
const posts = await getPosts();

await writeRoute(template, '/', homeSeo(siteLang), buildHomeBody(projects, posts));
await writeRoute(template, '/contact/', contactSeo(siteLang), buildContactBody());
await writeRoute(template, '/links/', linksSeo(siteLang), buildLinksBody());
await writeRoute(template, '/blog/', blogIndexSeo(siteLang), buildBlogIndexBody(posts));
await writeRoute(template, '/demos/', demosSeo(siteLang), buildDemosBody());

await Promise.all(
  projects.map((project) =>
    writeRoute(template, `/projects/${project.id}/`, projectSeo(project, siteLang), buildProjectDetailBody(project))
  )
);

// Only generate static blog post HTML for the English build until articles are translated into Persian.
if (!isFa) {
  await Promise.all(
    posts.map((post) =>
      writeRoute(template, `/blog/${post.slug}/`, postSeo(post), buildPostDetailBody(post))
    )
  );
}

// Generate real 404.html with noindex for Cloudflare Workers Static Assets (404-page) and Nginx ErrorDocument 404.
await writeFile(
  path.join(outputDirectory, '404.html'),
  injectSeoAndBody(
    template,
    {
      title: isFa ? '۴۰۴ - صفحه پیدا نشد | ابوالفضل عباسی' : '404 - Page Not Found | Abolfazl Abbasi',
      description: isFa ? 'صفحه مورد نظر یافت نشد.' : 'The requested page could not be found.',
    },
    buildNotFoundBody(),
    { noindex: true }
  ),
  'utf8'
);

await generateSitemap(posts, projects);

console.log(
  `[${siteLang}] Generated static SEO metadata & semantic body content for 5 core routes, ${projects.length} project routes, ${isFa ? 0 : posts.length} blog routes, and 404.html.`
);
