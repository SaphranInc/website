import type { WPPost } from "./wp-types";

export type Page =
  | "home"
  | "capabilities"
  | "contact"
  | "startup"
  | "quotebase"
  | "partbase"
  | "intelligencebase"
  | "saphranai"
  | "scenariopro"
  | "privacypolicy"
  | "termsofuse"
  | "about"
  | "casestudies"
  | "blog"
  | "blog-post";

export const SITE_URL = "https://saphran.com";
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.jpg`;

export const VALID_PAGES: Page[] = [
  "home",
  "capabilities",
  "contact",
  "startup",
  "quotebase",
  "partbase",
  "intelligencebase",
  "saphranai",
  "scenariopro",
  "privacypolicy",
  "termsofuse",
  "about",
  "casestudies",
  "blog",
  "blog-post",
];

export const STATIC_PAGES: Exclude<Page, "blog-post">[] = [
  "home",
  "capabilities",
  "partbase",
  "quotebase",
  "intelligencebase",
  "saphranai",
  "scenariopro",
  "casestudies",
  "about",
  "blog",
  "contact",
  "startup",
  "privacypolicy",
  "termsofuse",
];

export interface PageMeta {
  title: string;
  description: string;
  path: string;
  ogType?: string;
}

export const PAGE_META: Record<Page, PageMeta> = {
  home: {
    path: "/",
    title: "Saphran | Cost & Margin Management for ETO Manufacturers",
    description:
      "Saphran gives engineer-to-order manufacturers real-time visibility into cost and margin — from quote to delivery.",
  },
  capabilities: {
    path: "/capabilities/",
    title: "Platform Capabilities | Saphran",
    description:
      "One decision layer across every ERP, PLM, and CRM system you already run — unifying PartBase, QuoteBase, IntelligenceBase, SaphranAI, and ScenarioPro.",
  },
  partbase: {
    path: "/partbase/",
    title: "PartBase™ | Active Commercial & BOM Cost Management | Saphran",
    description:
      "PartBase maintains an integrated bill of materials and active commercial history across all programs and manufacturing plants, replacing manual snapshot forecasts.",
  },
  quotebase: {
    path: "/quotebase/",
    title: "QuoteBase™ | Costing & RFQ Quoting for ETO Manufacturers | Saphran",
    description:
      "QuoteBase accelerates RFQ turnaround and builds auditable cost and margin models during bidding across sales, engineering, procurement, and finance.",
  },
  intelligencebase: {
    path: "/intelligencebase/",
    title: "IntelligenceBase™ | Commercial Analytics & Data Cube | Saphran",
    description:
      "IntelligenceBase delivers executive-ready dashboards, automated margin walks, and multi-plant program reporting across global manufacturing operations.",
  },
  saphranai: {
    path: "/saphranai/",
    title: "SaphranAI™ | Predictive Forecasting & Margin Intelligence | Saphran",
    description:
      "SaphranAI detects systematic forecasting biases, anomaly risks, and cost deviations using historical ERP and program data.",
  },
  scenariopro: {
    path: "/scenariopro/",
    title: "ScenarioPro™ | What-If Cost & Margin Simulations | Saphran",
    description:
      "ScenarioPro lets ETO manufacturers simulate volume, material, and foreign-exchange shifts before committing to multi-year bids.",
  },
  casestudies: {
    path: "/casestudies/",
    title: "Case Studies | $46M+ Annual Impact | Saphran",
    description:
      "See how a $400M Tier 1 automotive supplier achieved 90%+ faster RFQ turnaround, $8.2M in freight savings, and $46M+ total annual value with Saphran.",
  },
  about: {
    path: "/about/",
    title: "About Saphran | Leadership & Mission",
    description:
      "Meet the leadership team building real-time cost forecasting and margin management software for engineer-to-order manufacturers worldwide.",
  },
  blog: {
    path: "/blog/",
    title: "Blog & Market Intelligence | Saphran",
    description:
      "Insights on ETO manufacturing, margin governance, predictive costing, and commercial intelligence from the Saphran team.",
  },
  "blog-post": {
    path: "/blog/",
    title: "Blog | Saphran",
    description:
      "Insights on ETO manufacturing, margin governance, predictive costing, and commercial intelligence from the Saphran team.",
    ogType: "article",
  },
  contact: {
    path: "/contact/",
    title: "Book a Discovery Call | Saphran",
    description:
      "Schedule a 30-minute discovery call to evaluate how Saphran connects to your ERP and PLM systems to protect program margins.",
  },
  startup: {
    path: "/startup/",
    title: "Startup Partner Program | Saphran",
    description:
      "Full Saphran platform access for high-growth Series A+ ETO manufacturers at startup pricing.",
  },
  privacypolicy: {
    path: "/privacypolicy/",
    title: "Privacy Policy | Saphran",
    description: "Privacy Policy for Saphran Inc. websites and services.",
  },
  termsofuse: {
    path: "/termsofuse/",
    title: "Terms of Use | Saphran",
    description: "Terms of Use for Saphran Inc. websites and services.",
  },
};

export interface InitialBlogData {
  posts?: WPPost[];
  featuredPost?: WPPost | null;
  post?: WPPost | null;
  slug?: string;
}

export function getPageHref(page: Page, slug?: string): string {
  if (page === "home") return "/";
  if (page === "blog-post" && slug) {
    return `/blog/${encodeURIComponent(slug)}/`;
  }
  return PAGE_META[page]?.path || "/";
}

export function parseRoute(
  pathname: string,
  hash = ""
): { page: Page; slug?: string; isLegacyHash: boolean } {
  const cleanPath = (pathname || "/").replace(/^\/+|\/+$/g, "");

  if (cleanPath) {
    if (cleanPath === "blog") {
      return { page: "blog", isLegacyHash: false };
    }
    if (cleanPath.startsWith("blog/")) {
      const rawSlug = cleanPath.slice("blog/".length).split("/")[0];
      const slug = decodeURIComponent(rawSlug || "");
      if (slug) {
        return { page: "blog-post", slug, isLegacyHash: false };
      }
      return { page: "blog", isLegacyHash: false };
    }
    if (VALID_PAGES.includes(cleanPath as Page) && cleanPath !== "blog-post") {
      return { page: cleanPath as Page, isLegacyHash: false };
    }
  }

  // Legacy hash URL compatibility (e.g. /#partbase, /#blog/my-slug)
  const rawHash = (hash || "").replace(/^#\/?/, "").replace(/\/+$/, "");
  if (rawHash) {
    if (rawHash.startsWith("blog/")) {
      const slug = decodeURIComponent(rawHash.slice("blog/".length).split("/")[0] || "");
      if (slug) {
        return { page: "blog-post", slug, isLegacyHash: true };
      }
    }
    if (VALID_PAGES.includes(rawHash as Page) && rawHash !== "blog-post") {
      return { page: rawHash as Page, isLegacyHash: true };
    }
  }

  return { page: "home", isLegacyHash: false };
}

export function stripHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&#8217;|&#8216;/g, "'")
    .replace(/&#8220;|&#8221;/g, '"')
    .replace(/&#8211;|&#8212;/g, "–")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function truncateAtWord(text: string, maxLength = 155): string {
  const clean = text.trim();
  if (clean.length <= maxLength) return clean;
  const slice = clean.slice(0, maxLength);
  const lastSpace = slice.lastIndexOf(" ");
  const cut = lastSpace > Math.floor(maxLength * 0.5) ? slice.slice(0, lastSpace) : slice;
  return `${cut.replace(/[,:;.\-–—\s]+$/, "")}...`;
}

export function formatAuthorName(rawName?: string | null): string {
  const trimmed = (rawName || "").trim();
  if (!trimmed || /^(saphran|admin|editor)$/i.test(trimmed)) {
    return "Saphran Editorial Team";
  }
  return trimmed;
}

export function sanitizePostContent(html: string): string {
  if (!html) return "";
  return html
    // Remove leftover editorial internal-link placeholders such as [INTERNAL LINK: ...]
    .replace(/\s*\[INTERNAL LINK:[^\]]*\]/gi, "")
    // Remove trailing editorial "External link suggestions:" block if present
    .replace(
      /(?:<hr[^>]*>\s*)?<p[^>]*>\s*(?:<strong>)?\s*External link suggestions:[\s\S]*?<\/p>/gi,
      ""
    )
    .trim();
}

export function getRouteMeta(
  page: Page,
  post?: WPPost | null,
  slug?: string
): {
  title: string;
  description: string;
  url: string;
  ogType: string;
  image: string;
  author?: string;
} {
  if (page === "blog-post") {
    const activeSlug = post?.slug || slug || "";
    const path = activeSlug ? `/blog/${encodeURIComponent(activeSlug)}/` : "/blog/";
    const cleanTitle = post?.title ? stripHtml(post.title) : "Blog Article";
    const cleanExcerpt = post?.excerpt
      ? truncateAtWord(stripHtml(post.excerpt), 155)
      : PAGE_META["blog-post"].description;
    return {
      title: `${cleanTitle} | Saphran Blog`,
      description: cleanExcerpt || PAGE_META["blog-post"].description,
      url: `${SITE_URL}${path}`,
      ogType: "article",
      image: post?.featuredImage?.node?.sourceUrl || DEFAULT_OG_IMAGE,
      author: formatAuthorName(post?.author?.node?.name),
    };
  }

  const meta = PAGE_META[page] || PAGE_META.home;
  return {
    title: meta.title,
    description: meta.description,
    url: `${SITE_URL}${meta.path}`,
    ogType: meta.ogType || "website",
    image: DEFAULT_OG_IMAGE,
  };
}

export interface FaqEntry {
  q: string;
  a: string;
}

export const HOME_FAQS: FaqEntry[] = [
  {
    q: "What is cost forecasting software for ETO manufacturers?",
    a: "Cost forecasting software for engineer-to-order manufacturers predicts material, labour, and program costs in volatile markets so sales, finance, and program teams can price bids and manage margin with current data instead of static spreadsheets. Saphran is built specifically for this use case.",
  },
  {
    q: "How is Saphran different from spreadsheet-based cost forecasting?",
    a: "Spreadsheets rely on manually updated, siloed data that goes stale as soon as costs shift. Saphran connects directly to a manufacturer's ERP, PLM, and market data sources to keep cost and margin models current in real time, replacing manual updates with a single always-current source of truth.",
  },
  {
    q: "Does Saphran replace our ERP or PLM system?",
    a: "No. Saphran is designed to sit on top of any existing ERP, CRM, or PLM system (including SAP, Oracle ERP, Salesforce CRM, Aras PLM, QAD, and proprietary internal databases), connecting their data into one decision layer without requiring a system migration or replacement.",
  },
  {
    q: "What industries use Saphran?",
    a: "Saphran is built for engineer-to-order manufacturers, including Tier 1, Tier 2, and Tier 3 automotive suppliers and other complex manufacturing businesses managing volatile input costs, custom program bids, and multi-plant operations.",
  },
];

export const CAPABILITIES_FAQS: FaqEntry[] = [
  {
    q: "What systems does Saphran integrate with?",
    a: "Saphran connects seamlessly to any ERP, CRM, or PLM system (including SAP, Oracle ERP, Salesforce CRM, Aras PLM, QAD, and custom databases) as well as live market data feeds. Integration does not require changes to existing systems or data migration.",
  },
  {
    q: "How does SaphranAI improve forecast accuracy?",
    a: "SaphranAI analyses historical program cost patterns, current market data, and input cost trends to identify and correct systematic forecast biases. In documented deployments this has improved forecast accuracy by +10% year-over-year.",
  },
  {
    q: "Can Saphran handle multi-plant, multi-currency operations?",
    a: "Yes. Saphran is architected for global ETO manufacturers with operations across multiple plants, geographies, and currencies. The platform supports 20+ countries and handles currency-adjusted cost modelling natively.",
  },
];

export const CONTACT_FAQS: FaqEntry[] = [
  {
    q: "What happens on the discovery call?",
    a: "A 30-minute walkthrough of your specific use case: cost forecasting, RFQ response, or margin management. We'll show how Saphran connects to your existing ERP or PLM and what a deployment looks like for your operation.",
  },
  {
    q: "Do I need to prepare anything?",
    a: "No preparation required. It helps to share a rough description of your current cost forecasting process and which systems you run, but we can gather that on the call.",
  },
  {
    q: "Is this a sales pitch or a real evaluation?",
    a: "It's a real evaluation. We don't run generic product demos. Every call is scoped to your manufacturing context. If Saphran isn't the right fit, we'll tell you.",
  },
  {
    q: "How long does a Saphran deployment take?",
    a: "A typical initial deployment (connecting your primary ERP and activating QuoteBase and PartBase) takes 8–12 weeks. Full platform rollout including SaphranAI depends on the number of systems and plants involved.",
  },
];

const SOFTWARE_APPLICATIONS: Partial<
  Record<Page, { name: string; description: string; featureList?: string[] }>
> = {
  home: {
    name: "Saphran",
    description: PAGE_META.home.description,
    featureList: [
      "PartBase active commercial and BOM cost management",
      "QuoteBase RFQ costing and bidding workflows",
      "IntelligenceBase commercial analytics and margin walks",
      "SaphranAI predictive forecasting and bias detection",
      "ScenarioPro what-if cost and margin simulation",
    ],
  },
  capabilities: {
    name: "Saphran Platform",
    description:
      "Real-time cost forecasting and margin management decision layer unifying ERP, PLM, CRM, and MES data for engineer-to-order manufacturers.",
    featureList: [
      "PartBase active commercial and BOM cost management",
      "QuoteBase RFQ costing and bidding workflows",
      "IntelligenceBase commercial analytics and margin walks",
      "SaphranAI predictive forecasting and bias detection",
      "ScenarioPro what-if cost and margin simulation",
    ],
  },
  partbase: {
    name: "Saphran PartBase",
    description: PAGE_META.partbase.description,
  },
  quotebase: {
    name: "Saphran QuoteBase",
    description: PAGE_META.quotebase.description,
  },
  intelligencebase: {
    name: "Saphran IntelligenceBase",
    description: PAGE_META.intelligencebase.description,
  },
  saphranai: {
    name: "SaphranAI",
    description: PAGE_META.saphranai.description,
  },
  scenariopro: {
    name: "Saphran ScenarioPro",
    description: PAGE_META.scenariopro.description,
  },
};

export function getStructuredData(
  page: Page,
  post?: WPPost | null,
  slug?: string
): Record<string, unknown> {
  const orgId = `${SITE_URL}/#organization`;
  const meta = getRouteMeta(page, post, slug);

  const graph: Record<string, unknown>[] = [
    {
      "@type": "Organization",
      "@id": orgId,
      name: "Saphran",
      legalName: "Saphran Inc.",
      url: SITE_URL,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/favicon.png`,
      },
      image: DEFAULT_OG_IMAGE,
      description: PAGE_META.home.description,
      email: "atrivedi@saphran.com",
    },
  ];

  if (page === "home") {
    graph.push({
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: "Saphran",
      url: SITE_URL,
      publisher: { "@id": orgId },
    });
  }

  const appInfo = SOFTWARE_APPLICATIONS[page];
  if (appInfo) {
    graph.push({
      "@type": "SoftwareApplication",
      name: appInfo.name,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      url: meta.url,
      description: appInfo.description,
      ...(appInfo.featureList ? { featureList: appInfo.featureList } : {}),
      publisher: { "@id": orgId },
    });
  }

  const faqList =
    page === "home"
      ? HOME_FAQS
      : page === "capabilities"
        ? CAPABILITIES_FAQS
        : page === "contact"
          ? CONTACT_FAQS
          : null;

  if (faqList) {
    graph.push({
      "@type": "FAQPage",
      mainEntity: faqList.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.a,
        },
      })),
    });
  }

  if (page === "casestudies") {
    graph.push({
      "@type": "WebPage",
      "@id": `${meta.url}#webpage`,
      url: meta.url,
      name: meta.title,
      description: meta.description,
      about: { "@id": orgId },
      mentions: [
        {
          "@type": "Thing",
          name: "$46M+ Annual Value Delivered (Tier 1 Automotive Supplier Case Study)",
          description:
            "Global $400M Tier 1 ETO automotive supplier across 20+ countries achieved $46M+ total annual impact, $8.2M emergency freight reduction, 90%+ faster RFQ turnaround, and +10% forecast accuracy improvement.",
        },
        {
          "@type": "Thing",
          name: "~$5.3M–$6.1M/year Representative Baseline Impact",
          description:
            "Representative single-deployment annual baseline across margin visibility ($2.5M), forecasting and freight ($1.2M), engineering recovery ($800K), and scenario speed ($800K).",
        },
      ],
    });
  }

  if (page === "blog-post" && post) {
    const cleanTitle = post.title ? stripHtml(post.title) : meta.title;
    const cleanDescription = post.excerpt
      ? truncateAtWord(stripHtml(post.excerpt), 155)
      : meta.description;
    const authorName = formatAuthorName(post.author?.node?.name);
    const isOrgAuthor = authorName === "Saphran Editorial Team";
    graph.push({
      "@type": "Article",
      headline: cleanTitle,
      description: cleanDescription,
      url: meta.url,
      mainEntityOfPage: {
        "@type": "WebPage",
        "@id": meta.url,
      },
      datePublished: post.date,
      dateModified: post.modified || post.date,
      image: post.featuredImage?.node?.sourceUrl || DEFAULT_OG_IMAGE,
      author: {
        "@type": isOrgAuthor ? "Organization" : "Person",
        name: authorName,
      },
      publisher: { "@id": orgId },
    });
  }

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}
