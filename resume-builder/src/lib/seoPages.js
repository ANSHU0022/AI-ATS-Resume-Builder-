// Builds the HTML that search engines and AI assistants read. Used only by vite.config.js.
import { SEO_ROUTES, HOME_SCHEMA } from "./seoRoutes.js";
import { portalPageMeta, portalAnswers } from "../pages/JobPortals/portalSeo.js";
import { getGuides } from "./guides.js";

export const SITE = "https://atsforge.co.in";
export const UPDATED = "2026-12-27"; // change when the text changes
const AUTHOR = { "@type": "Person", name: "Anshu Prasad", url: "https://anshuprasad.atsforge.co.in/" };

export const escape = (text) => String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const cell = (value) => (value.href ? `<a href="${escape(value.href)}">${escape(value.text)}</a>` : escape(value));
const list = (items, tag = "ul") => `<${tag}>${items.map((item) => `<li>${cell(item)}</li>`).join("")}</${tag}>`;
const table = ({ head, rows }) => `<div class="g-table"><table><thead><tr>${head.map((x) => `<th scope="col">${escape(x)}</th>`).join("")}</tr></thead><tbody>${rows.map((row) => `<tr>${row.map((x) => `<td>${cell(x)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
const section = (s) => `<section><h2>${escape(s.title)}</h2>${s.table ? table(s.table) : ""}${s.ordered ? list(s.ordered, "ol") : ""}${s.list ? list(s.list) : ""}${s.text ? `<p>${escape(s.text)}</p>` : ""}</section>`;
const faqHtml = (faqs) => `<section><h2>Common questions</h2>${faqs.map(([q, a]) => `<h3>${escape(q)}</h3><p>${escape(a)}</p>`).join("")}</section>`;
const crumbs = (items) => ({ "@type": "BreadcrumbList", itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE + path })) });

const TOOLS = [
  ["ATS resume builder", "/ats-resume-builder"], ["Job description match", "/jd-match"], ["Cover letter generator", "/cover-letter"],
  ["LaTeX resume editor", "/latex-editor"], ["Referral email and message writer", "/network-outreach"], ["Job portals by country", "/job-portals"], ["Guides", "/guides"],
];
const toolLinks = TOOLS.map(([text, href]) => ({ text, href }));

/** Every page: {path, title, description, schema, body, plain?}. `plain` pages do not load the app. */
export function getSeoPages(groups) {
  const guides = getGuides(groups);
  const pages = Object.entries(SEO_ROUTES).map(([path, meta]) => ({
    path, ...meta,
    schema: path === "/" ? HOME_SCHEMA : { "@context": "https://schema.org", ...crumbs([["Home", "/"], [meta.heading, path]]) },
    body: `<h1>${escape(meta.heading)}</h1><p>${escape(meta.description)}</p>${meta.points ? list(meta.points) : ""}<nav>${list(toolLinks)}</nav>`,
  }));

  for (const group of [null, ...groups]) {
    const meta = portalPageMeta(group, groups);
    const answers = portalAnswers(group, groups);
    pages.push({
      ...meta,
      body: `<h1>${escape(meta.heading)}</h1><p>${escape(meta.intro)}</p>${answers.map((text) => `<p>${escape(text)}</p>`).join("")}${group
        ? table({ head: ["Website", "Type"], rows: group.portals.map((portal) => [{ text: portal.name, href: portal.url }, portal.type]) }) + list(groups.filter((x) => x.region === group.region && x !== group).map((x) => ({ text: portalPageMeta(x, groups).heading, href: `/job-portals/${x.slug}` })))
        : table({ head: ["Country or topic", "Portals"], rows: groups.map((x) => [{ text: x.name, href: `/job-portals/${x.slug}` }, x.portals.length]) })}<nav>${list(toolLinks)}</nav>`,
    });
  }

  pages.push({
    path: "/guides", plain: true, title: "Resume and Job Search Guides",
    description: "Short, clear guides: ATS scores, matching a resume to a job, LaTeX resumes, government job portals by country and job sites for foreigners.",
    schema: { "@context": "https://schema.org", "@graph": [{ "@type": "ItemList", itemListElement: guides.map((g, i) => ({ "@type": "ListItem", position: i + 1, name: g.heading, url: `${SITE}/guides/${g.slug}` })) }, crumbs([["Home", "/"], ["Guides", "/guides"]])] },
    body: `<h1>Resume and job search guides</h1><ul class="g-list">${guides.map((g) => `<li><a href="/guides/${g.slug}">${escape(g.heading)}</a></li>`).join("")}</ul>`,
  });
  for (const g of guides) {
    const path = `/guides/${g.slug}`;
    pages.push({
      path, plain: true, title: g.title, description: g.description, type: "article",
      schema: { "@context": "https://schema.org", "@graph": [
        { "@type": "Article", headline: g.heading, description: g.description, url: SITE + path, mainEntityOfPage: SITE + path, image: `${SITE}/high-resolution-color-logo.png`, datePublished: UPDATED, dateModified: UPDATED, inLanguage: "en", author: AUTHOR, publisher: { "@type": "Organization", name: "ATSForge", url: `${SITE}/` } },
        { "@type": "FAQPage", mainEntity: g.faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
        crumbs([["Home", "/"], ["Guides", "/guides"], [g.heading, path]]),
      ] },
      body: `<p class="g-crumbs"><a href="/guides">Guides</a></p><h1>${escape(g.heading)}</h1><p class="g-answer">${escape(g.answer)}</p><p><a class="g-button" href="${g.tool[1]}">${escape(g.tool[0])}</a></p>${g.sections.map(section).join("")}${faqHtml(g.faqs)}<section><h2>More guides</h2>${list(guides.filter((x) => x !== g).map((x) => ({ text: x.heading, href: `/guides/${x.slug}` })))}</section><p class="g-by">By <a href="${AUTHOR.url}">${AUTHOR.name}</a>, updated <time datetime="${UPDATED}">27 December 2026</time></p>`,
    });
  }
  return pages;
}

const NOT_FOUND = { path: "/404", plain: true, noindex: true, title: "Page not found", description: "This page does not exist.", body: `<h1>Page not found</h1>${list(toolLinks)}` };

const GUIDE_CSS = `body{margin:0;background:#f9f9f9;color:#111;font:17px/1.65 'Faculty Glyphic',system-ui,sans-serif}.g-head{display:flex;align-items:center;justify-content:space-between;gap:16px;max-width:1080px;margin:0 auto;padding:18px 20px}.g-head img{height:32px;display:block}.g-head nav{display:flex;flex-wrap:wrap;gap:6px 20px;font-size:15px}.g-head a{color:#111;text-decoration:none}.g-main{max-width:760px;margin:0 auto;padding:32px 20px 88px}.g-main h1{font-size:clamp(32px,5vw,50px);line-height:1.12;font-weight:400;margin:8px 0 20px;text-wrap:balance}.g-main h2{font-size:27px;line-height:1.2;font-weight:400;margin:48px 0 14px}.g-main h3{font-size:18px;font-weight:600;margin:24px 0 4px}.g-main p{margin:0 0 14px}.g-main section a,.g-by a{color:#111;text-underline-offset:3px}.g-answer{font-size:19px}.g-crumbs,.g-by{font-size:15px;color:#6a6a66}.g-crumbs a{color:#6a6a66}.g-by{margin-top:48px!important}.g-main li{margin:6px 0}.g-main ul,.g-main ol{padding-left:22px}.g-button{display:inline-block;margin:8px 0;padding:12px 24px;border-radius:99px;background:#111;color:#fff;text-decoration:none}.g-table{overflow-x:auto;background:#fff;border:1px solid #ebebe9;border-radius:16px;margin:0 0 16px}.g-main table{width:100%;border-collapse:collapse;font-size:16px}.g-main th,.g-main td{text-align:left;padding:11px 18px;border-top:1px solid #ebebe9;vertical-align:top}.g-main thead th{border-top:0;color:#6a6a66;font-weight:400;font-size:14px}.g-main .g-list{list-style:none;padding:0}.g-list li{margin:0 0 12px}.g-list a{display:block;padding:20px 24px;background:#fff;border:1px solid #ebebe9;border-radius:16px;color:#111;text-decoration:none;font-size:20px}.g-list a:hover{border-color:#111}`;

/** Fill the built index.html with one page's head and text. */
export function renderPage(template, page) {
  const title = escape(`${page.title} | ATSForge`);
  const description = escape(page.description);
  const url = SITE + page.path;
  const image = `${SITE}/high-resolution-color-logo.png`;
  const head = [
    page.noindex ? `<meta name="robots" content="noindex" />` : `<link rel="canonical" href="${url}" />`,
    page.noindex ? "" : `<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:type" content="${page.type || "website"}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:site_name" content="ATSForge" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    page.schema ? `<script type="application/ld+json" id="atsforge-seo-schema">${JSON.stringify(page.schema).replace(/</g, "\\u003c")}</script>` : "",
    // The app replaces this text as soon as it starts; hidden meanwhile so it does not flash.
    page.plain ? `<style>${GUIDE_CSS}</style>` : `<script>document.documentElement.classList.add("js")</script><style>.js .seo-text{visibility:hidden}</style>`,
  ].filter(Boolean).join("\n    ");
  const html = template
    .replace(/<title>.*?<\/title>/s, () => `<title>${title}</title>\n    ${head}`)
    .replace(/<meta name="description"[^>]*>/, () => `<meta name="description" content="${description}" />`);
  if (!page.plain) return html.replace('<div id="root"></div>', () => `<div id="root"><main class="seo-text">${page.body}</main></div>`);
  return html
    .replace(/\s*<script type="module"[\s\S]*?<\/script>/g, "")
    .replace(/\s*<link rel="(modulepreload|stylesheet)"[^>]*>/g, "")
    .replace(/<body>[\s\S]*<\/body>/, () => `<body>\n    <header class="g-head"><a href="/"><img src="/atsforge-logo.svg" alt="ATSForge" /></a><nav><a href="/ats-resume-builder">Resume</a><a href="/jd-match">JD Match</a><a href="/job-portals">Job Portals</a><a href="/guides">Guides</a></nav></header>\n    <main class="g-main">${page.body}</main>\n  </body>`)
    .replace("</head>", () => `  <style>@font-face{font-family:'Faculty Glyphic';src:url('/fonts/FacultyGlyphic-Regular.woff2') format('woff2');font-weight:100 500;font-display:swap}@font-face{font-family:'Faculty Glyphic';src:url('/fonts/FacultyGlyphic-Bold.woff2') format('woff2');font-weight:600 900;font-display:swap}</style>\n  </head>`);
}

export const renderNotFound = (template) => renderPage(template, NOT_FOUND);

export const renderSitemap = (pages) => `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((page) => `  <url><loc>${SITE}${page.path}</loc><lastmod>${UPDATED}</lastmod></url>`).join("\n")}\n</urlset>\n`;

/** llms.txt: a short map of the site for AI assistants. llms-full.txt: the guides and all portals as text. */
export function renderLlms(groups) {
  const guides = getGuides(groups);
  const all = portalPageMeta(null, groups);
  const about = `ATSForge is a free web app for job seekers: a resume builder with a live ATS score, a resume and job description match, cover letters, a LaTeX resume editor, referral messages and a directory of job portals. It works without an account; an account is only needed to save a resume. Made by ${AUTHOR.name} (${AUTHOR.url}).`;
  const short = `# ATSForge\n\n> ${about}\n\n## Tools\n${Object.entries(SEO_ROUTES).filter(([, x]) => x.points).map(([path, x]) => `- [${x.heading}](${SITE}${path}): ${x.description}`).join("\n")}\n- [Job portals by country](${SITE}/job-portals): ${all.description}\n\n## Guides\n${guides.map((g) => `- [${g.heading}](${SITE}/guides/${g.slug}): ${g.description}`).join("\n")}\n\n## More\n- [Full text](${SITE}/llms-full.txt): all guides and every job portal in one file\n`;
  const text = (value) => (value.href ? `${value.text} (${value.href.startsWith("/") ? SITE + value.href : value.href})` : value);
  const full = `# ATSForge: full text\n\nUpdated: ${UPDATED}\n\n${about}\n\n${guides.map((g) => `## ${g.heading}\n\n${g.answer}\n\n${g.sections.filter((s) => !(s.table && s.table.rows.length > 20)).map((s) => `### ${s.title}\n${s.table ? s.table.rows.map((r) => `- ${r.map(text).join(" | ")}`).join("\n") : ""}${(s.ordered || s.list || []).map((x) => `- ${x}`).join("\n")}${s.text ? `\n${s.text}` : ""}`).join("\n\n")}\n\n${g.faqs.map(([q, a]) => `Q: ${q}\nA: ${a}`).join("\n\n")}`).join("\n\n")}\n\n## Job portals by country\n\n${groups.map((x) => `### ${x.name}\n${x.portals.map((p) => `- ${p.name} (${p.type}): ${p.url}`).join("\n")}`).join("\n\n")}\n`;
  return { short, full };
}
