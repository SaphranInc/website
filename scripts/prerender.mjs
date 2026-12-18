import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const distDir = path.join(rootDir, "dist");
const ssrDir = path.join(rootDir, "dist-ssr");
const publicDir = path.join(rootDir, "public");

const PINNED_FEATURED_SLUG = "saphran-appoints-sean-lefever-as-ceo";

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    let val = trimmed.slice(eqIndex + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnvFile(path.join(rootDir, ".env"));
loadEnvFile(path.join(rootDir, ".env.local"));

const GET_ALL_POSTS_FULL_QUERY = `
  query GetAllPostsForPrerender($first: Int = 50, $after: String) {
    posts(
      first: $first
      after: $after
      where: {
        orderby: { field: DATE, order: DESC }
        status: PUBLISH
      }
    ) {
      pageInfo {
        hasNextPage
        endCursor
      }
      nodes {
        id
        databaseId
        title
        slug
        date
        modified
        excerpt
        content
        author {
          node {
            name
            avatar {
              url
            }
          }
        }
        featuredImage {
          node {
            sourceUrl
            altText
          }
        }
        categories {
          nodes {
            id
            name
            slug
          }
        }
        tags {
          nodes {
            id
            name
            slug
          }
        }
      }
    }
  }
`;

async function fetchAllWordPressPosts(fallbackPosts) {
  const apiUrl = process.env.VITE_WORDPRESS_API_URL;
  if (!apiUrl || !apiUrl.startsWith("http") || apiUrl.includes("[YOUR_WP_DOMAIN_HERE]")) {
    console.warn("[prerender] VITE_WORDPRESS_API_URL not configured; using fallback posts.");
    return fallbackPosts;
  }

  try {
    const all = [];
    let after = null;
    let hasNextPage = true;

    while (hasNextPage) {
      const res = await fetch(apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          query: GET_ALL_POSTS_FULL_QUERY,
          variables: { first: 50, after },
        }),
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const json = await res.json();
      if (json.errors?.length) {
        throw new Error(json.errors[0]?.message || "GraphQL error");
      }

      const nodes = json.data?.posts?.nodes || [];
      all.push(...nodes);
      hasNextPage = Boolean(
        json.data?.posts?.pageInfo?.hasNextPage && json.data?.posts?.pageInfo?.endCursor
      );
      after = json.data?.posts?.pageInfo?.endCursor ?? null;
    }

    if (all.length === 0) {
      console.warn("[prerender] WordPress returned 0 posts; using fallback posts.");
      return fallbackPosts;
    }

    console.log(`[prerender] Fetched ${all.length} published WordPress posts.`);
    return all;
  } catch (err) {
    console.warn(`[prerender] Failed to fetch WordPress posts (${err.message}); using fallback posts.`);
    return fallbackPosts;
  }
}

function escapeAttr(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeText(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function serializeDataScript(data) {
  if (!data) return "";
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return `<script id="__SAPHRAN_DATA__" type="application/json">${json}</script>`;
}

function serializeJsonLd(structuredData) {
  if (!structuredData) return "";
  const json = JSON.stringify(structuredData).replace(/</g, "\\u003c");
  return `      <script id="saphran-structured-data" type="application/ld+json">${json}</script>`;
}

function injectPageHtml(template, { appHtml, meta, structuredData, initialBlogData }) {
  let html = template;

  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeText(meta.title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
    `<meta name="description" content="${escapeAttr(meta.description)}" />`
  );
  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/,
    `<link rel="canonical" href="${escapeAttr(meta.url)}" />`
  );

  // Open Graph tags
  html = html.replace(
    /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:type" content="${escapeAttr(meta.ogType)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:url" content="${escapeAttr(meta.url)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:title" content="${escapeAttr(meta.title)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:description" content="${escapeAttr(meta.description)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:image" content="${escapeAttr(meta.image)}" />`
  );

  // Twitter Card tags
  html = html.replace(
    /<meta\s+name="twitter:url"\s+content="[^"]*"\s*\/?>/,
    `<meta name="twitter:url" content="${escapeAttr(meta.url)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/,
    `<meta name="twitter:title" content="${escapeAttr(meta.title)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/,
    `<meta name="twitter:description" content="${escapeAttr(meta.description)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/,
    `<meta name="twitter:image" content="${escapeAttr(meta.image)}" />`
  );

  const authorTag = meta.author
    ? `      <meta name="author" content="${escapeAttr(meta.author)}" />\n`
    : "";
  const jsonLdScript = serializeJsonLd(structuredData);
  const headExtras = `${authorTag}${jsonLdScript ? `${jsonLdScript}\n` : ""}`;
  if (headExtras) {
    html = html.replace("</head>", `${headExtras}    </head>`);
  }

  const dataScript = serializeDataScript(initialBlogData);
  html = html.replace(
    '<div id="root"></div>',
    `<div id="root">${appHtml}</div>${dataScript}`
  );

  return html;
}

function decodeEntities(str) {
  return String(str)
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#039;|&#8217;|&#8216;/g, "'")
    .replace(/&#8220;|&#8221;/g, '"')
    .replace(/&#8211;|&#8212;/g, "–")
    .replace(/&nbsp;/g, " ")
    .replace(/&middot;/g, "·");
}

function htmlToMarkdown(appHtml, meta) {
  let body = String(appHtml || "");
  // Remove site chrome header/footer and inline SVGs
  body = body.replace(/<header\b[^>]*>[\s\S]*?<\/header>/gi, "");
  body = body.replace(/<footer\b[^>]*>[\s\S]*?<\/footer>/gi, "");
  body = body.replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, "");
  body = body.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
  body = body.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "");

  // Links -> Markdown links
  body = body.replace(/<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi, (_, href, inner) => {
    const label = decodeEntities(inner.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
    if (!label) return "";
    if (!href || href.startsWith("javascript:")) return label;
    return `[${label}](${href})`;
  });

  // Headings, summaries, list items, breaks, paragraphs
  body = body.replace(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi, (_, t) => `\n\n# ${t.replace(/<[^>]+>/g, " ").trim()}\n\n`);
  body = body.replace(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi, (_, t) => `\n\n## ${t.replace(/<[^>]+>/g, " ").trim()}\n\n`);
  body = body.replace(/<h3\b[^>]*>([\s\S]*?)<\/h3>/gi, (_, t) => `\n\n### ${t.replace(/<[^>]+>/g, " ").trim()}\n\n`);
  body = body.replace(/<h4\b[^>]*>([\s\S]*?)<\/h4>/gi, (_, t) => `\n\n#### ${t.replace(/<[^>]+>/g, " ").trim()}\n\n`);
  body = body.replace(/<summary\b[^>]*>([\s\S]*?)<\/summary>/gi, (_, t) => `\n\n### ${t.replace(/<[^>]+>/g, " ").trim()}\n\n`);
  body = body.replace(/<li\b[^>]*>([\s\S]*?)<\/li>/gi, (_, t) => `\n- ${t.replace(/<[^>]+>/g, " ").trim()}`);
  body = body.replace(/<br\s*\/?>/gi, "\n");
  body = body.replace(/<\/(p|div|section|article|tr|blockquote|details)>/gi, "\n\n");
  body = body.replace(/<[^>]+>/g, " ");

  body = decodeEntities(body)
    .split("\n")
    .map((line) => line.replace(/[ \t]+/g, " ").trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  const headerLines = [
    `# ${meta.title}`,
    "",
    `> ${meta.description}`,
    "",
    `Canonical: ${meta.url}`,
    "",
    "---",
    "",
  ];
  return `${headerLines.join("\n")}${body}\n`;
}

function writeRouteHtml(routePath, html) {
  const clean = routePath.replace(/^\/+|\/+$/g, "");
  const outFile = clean
    ? path.join(distDir, clean, "index.html")
    : path.join(distDir, "index.html");
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, html, "utf8");
}

function writeRouteMarkdown(routePath, markdown) {
  const clean = routePath.replace(/^\/+|\/+$/g, "");
  const outFile = clean
    ? path.join(distDir, clean, "index.md")
    : path.join(distDir, "index.md");
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, markdown, "utf8");
}

function formatDateYMD(dateStr) {
  const d = dateStr ? new Date(dateStr) : new Date();
  if (Number.isNaN(d.getTime())) {
    return new Date().toISOString().slice(0, 10);
  }
  return d.toISOString().slice(0, 10);
}

function buildSitemapXml(entries) {
  const urls = entries
    .map(
      ({ loc, lastmod, changefreq, priority }) => `  <url>
    <loc>${escapeText(loc)}</loc>
    <lastmod>${escapeText(lastmod)}</lastmod>
    <changefreq>${escapeText(changefreq)}</changefreq>
    <priority>${escapeText(priority)}</priority>
  </url>`
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}

async function main() {
  const entryServerPath = path.join(ssrDir, "entry-server.js");
  const {
    render,
    STATIC_PAGES,
    getPageHref,
    getRouteMeta,
    getStructuredData,
    sanitizePostContent,
    SITE_URL,
    MOCK_BLOG_POSTS,
  } = await import(entryServerPath);

  const templatePath = path.join(distDir, "index.html");
  const template = fs.readFileSync(templatePath, "utf8");

  // Save clean SPA shell as 404.html for GitHub Pages dynamic fallback
  fs.writeFileSync(path.join(distDir, "404.html"), template, "utf8");

  const rawPosts = await fetchAllWordPressPosts(MOCK_BLOG_POSTS);
  const posts = rawPosts.map((p) =>
    p?.content ? { ...p, content: sanitizePostContent(p.content) } : p
  );
  const featuredPost =
    posts.find((p) => p.slug === PINNED_FEATURED_SLUG) ?? posts[0] ?? null;

  const today = new Date().toISOString().slice(0, 10);
  const sitemapEntries = [];

  // 1. Pre-render all static pages
  for (const page of STATIC_PAGES) {
    const routePath = getPageHref(page);
    const meta = getRouteMeta(page);
    const structuredData = getStructuredData(page);
    const initialBlogData =
      page === "blog" ? { posts, featuredPost } : undefined;
    const appHtml = render(routePath, initialBlogData);
    const fullHtml = injectPageHtml(template, {
      appHtml,
      meta,
      structuredData,
      initialBlogData,
    });
    writeRouteHtml(routePath, fullHtml);
    writeRouteMarkdown(routePath, htmlToMarkdown(appHtml, meta));

    if (page !== "privacypolicy" && page !== "termsofuse") {
      sitemapEntries.push({
        loc: `${SITE_URL}${routePath}`,
        lastmod: today,
        changefreq: page === "home" || page === "blog" ? "weekly" : "monthly",
        priority: page === "home" ? "1.0" : page === "partbase" || page === "casestudies" ? "0.9" : "0.8",
      });
    } else {
      sitemapEntries.push({
        loc: `${SITE_URL}${routePath}`,
        lastmod: today,
        changefreq: "yearly",
        priority: "0.3",
      });
    }
  }

  // 2. Pre-render every WordPress blog post
  for (const post of posts) {
    if (!post?.slug) continue;
    const routePath = getPageHref("blog-post", post.slug);
    const meta = getRouteMeta("blog-post", post, post.slug);
    const structuredData = getStructuredData("blog-post", post, post.slug);
    const initialBlogData = { post, slug: post.slug };
    const appHtml = render(routePath, initialBlogData);
    const fullHtml = injectPageHtml(template, {
      appHtml,
      meta,
      structuredData,
      initialBlogData,
    });
    writeRouteHtml(routePath, fullHtml);
    writeRouteMarkdown(routePath, htmlToMarkdown(appHtml, meta));

    sitemapEntries.push({
      loc: `${SITE_URL}${routePath}`,
      lastmod: formatDateYMD(post.date),
      changefreq: "monthly",
      priority: "0.7",
    });
  }

  // 3. Write sitemap.xml to dist/ (and sync public/sitemap.xml)
  const sitemapXml = buildSitemapXml(sitemapEntries);
  fs.writeFileSync(path.join(distDir, "sitemap.xml"), sitemapXml, "utf8");
  fs.writeFileSync(path.join(publicDir, "sitemap.xml"), sitemapXml, "utf8");

  // 4. Clean up temporary SSR build folder
  fs.rmSync(ssrDir, { recursive: true, force: true });

  console.log(
    `[prerender] Pre-rendered ${STATIC_PAGES.length} pages and ${posts.length} blog posts into dist/ and wrote ${sitemapEntries.length} URLs to sitemap.xml.`
  );
}

main().catch((err) => {
  console.error("[prerender] Failed:", err);
  process.exit(1);
});
