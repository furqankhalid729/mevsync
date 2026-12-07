#!/usr/bin/env node
/**
 * One-off migration, step 1: reads the services, projects and blog posts from
 * mevsync.com and writes them to crm/seed/*.json in the CRM's (Strapi) shape.
 * Step 2 is import-to-crm.mjs. The website itself only reads the CRM.
 *
 *   node scripts/crm/extract-mevsync.mjs
 */
import fs from "node:fs/promises";
import path from "node:path";

const ORIGIN = "https://mevsync.com";
const OUT = path.resolve(import.meta.dirname, "../../crm/seed");

const SERVICES = [
  "website-design",
  "software-app-development",
  "ai-automation",
  "branding",
  "digital-marketing",
  "cloud-security",
  "ecommerce",
];

/** Blog topics on mevsync.com, used as CRM categories. */
const CATEGORIES = ["Web Design", "Software", "AI & Automation", "Cloud", "Branding", "Marketing", "eCommerce", "Startups"];

/** Testimonials from the mevsync.com home page, attached to matching case studies. */
const TESTIMONIALS = {
  iconaf: {
    quote: "The old site talked about a call centre and still left people unsure who to contact. MevSync rebuilt it in React and Next.js, and enquiries now land in the CRM instead of a shared inbox. That changed how the floor starts the day.",
    authorName: "ICONAF",
    authorTitle: "Web design & development",
    authorCompany: "ICONAF",
  },
  omnigig: {
    quote: "We did not need another brochure. Agents needed an app and organisations needed a dashboard that both talk to the same system. MevSync shipped the Flutter app, the Next.js dashboard, and the FastAPI side that keeps training, matching, and live work together.",
    authorName: "OmniGig",
    authorTitle: "Software & app development",
    authorCompany: "OmniGig",
  },
  "pas-mouille-point": {
    quote: "People were phoning for repeats, advice, and whether we deliver. The store MevSync built lets them shop by what they need, send a script, and choose delivery or collection at Mouille Point. It feels like the pharmacy, just online.",
    authorName: "Pharmacy at SPAR Mouille Point",
    authorTitle: "eCommerce",
    authorCompany: "Pharmacy at SPAR Mouille Point",
  },
  duralux: {
    quote: "The shop would crawl every time we added a range. MevSync moved the site onto hosting we can scale, and locked the admin side down properly. Updates go out without us worrying the store will fall over on a busy weekend.",
    authorName: "Duralux Shades",
    authorTitle: "Cloud & infrastructure",
    authorCompany: "Duralux Shades",
  },
};

const decode = (s) =>
  s
    .replace(/&amp;/g, "&")
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&nbsp;|&#160;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");

const slugify = (s) =>
  s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const meta = (html, name) =>
  decode((new RegExp(`<meta (?:name|property)="${name}" content="([^"]*)"`).exec(html) ?? [])[1] ?? "");

const pageTitle = (html) => decode(/<title>([^<]*)/.exec(html)[1]).replace(/\s*\|\s*MEVSYNC\s*$/, "").trim();

const abs = (src) => (src.startsWith("http") ? src : ORIGIN + encodeURI(src));

/** Flattens the page body into lines: "[h2] Heading", "[img alt | src]", "### SECTION", text. */
function lines(html) {
  let h = html
    .replace(/<script[\s\S]*?<\/script>/g, "")
    .replace(/<style[\s\S]*?<\/style>/g, "")
    .replace(/<svg[\s\S]*?<\/svg>/g, "")
    .replace(/<noscript[\s\S]*?<\/noscript>/g, "");
  h = h.replace(/<header[\s\S]*?<\/header>/, "").replace(/<footer[\s\S]*$/, "");
  h = h.replace(/<section\b[^>]*>/g, "\n### SECTION\n");
  h = h.replace(/<img\b[^>]*>/g, (t) => {
    const alt = /alt="([^"]*)"/.exec(t)?.[1];
    let src = /src="([^"]*)"/.exec(t)?.[1] ?? "";
    src = decodeURIComponent(decode(src).replace(/^\/_next\/image\?url=/, "").replace(/&w=.*$/, ""));
    return alt && !src.includes("/tech/") ? `\n[img ${decode(alt)} | ${src}]\n` : "";
  });
  h = h.replace(/<(h[1-6])\b[^>]*>/g, "\n[$1] ");
  h = h.replace(/<\/?(p|li|div|a|button|blockquote|br|ul|article|figure|figcaption|h[1-6])\b[^>]*>/g, "\n");
  h = decode(h.replace(/<[^>]+>/g, " "));
  const out = [];
  for (const l of h.split("\n").map((s) => s.replace(/\s+/g, " ").trim()).filter(Boolean)) {
    if (l !== out.at(-1)) out.push(l);
  }
  return out;
}

function sections(ls) {
  const out = [];
  let cur = null;
  for (const l of ls) {
    if (l === "### SECTION") out.push((cur = { lines: [] }));
    else cur?.lines.push(l);
  }
  return out.filter((s) => s.lines.length);
}

/** The site-wide contact form section at the bottom of every page. */
const FORM_HEADING = /right partner at the right moment/i;

const isImg = (l) => l.startsWith("[img ");
const img = (l) => {
  const [alt, src] = l.slice(5, -1).split(" | ");
  return { url: abs(src), alt };
};
const heading = (l, tag) => (l?.startsWith(`[${tag}] `) ? l.slice(tag.length + 3) : null);

async function get(url) {
  const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (content migration)" } });
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  return res.text();
}

/* ----- services ----- */

async function service(slug, order) {
  const html = await get(`${ORIGIN}/services/${slug}`);
  const secs = sections(lines(html));
  const title = pageTitle(html);
  const hero = secs[0].lines;
  const presence = secs.find((s) => s.lines.some((l) => l.startsWith("[h2]")) && s.lines.some(isImg));
  const byLabel = (label) => secs.find((s) => s.lines[0] === label);

  const features = [];
  const list = secs.find((s) => / Services$|^Services$/.test(s.lines[0]) && s.lines.filter((l) => l.startsWith("[h3]")).length > 3)
    ?? secs.find((s) => /^\d{2}$/.test(s.lines[1] ?? "") && s.lines.filter((l) => l.startsWith("[h3]")).length > 3);
  list?.lines.forEach((l, i) => {
    const t = heading(l, "h3");
    if (t) features.push({ title: t, description: list.lines[i + 1] ?? "" });
  });

  const process = [];
  const proc = byLabel("Our process");
  proc?.lines.forEach((l, i) => {
    const m = /^Step (\d+)$/.exec(l);
    const t = m && heading(proc.lines[i + 1], "h3");
    if (t) process.push({ step: Number(m[1]), title: t });
  });

  const faqs = [];
  const faq = byLabel("FAQ");
  faq?.lines.forEach((l, i) => {
    const m = /^\d{2} (.+?) \+$/.exec(l);
    if (m) faqs.push({ question: m[1], answer: faq.lines[i + 1] ?? "" });
  });

  const pl = presence?.lines ?? [];
  const h2 = pl.findIndex((l) => l.startsWith("[h2]"));
  const overview = [heading(pl[h2], "h2") ? `## ${heading(pl[h2], "h2")}` : null, ...pl.filter((l, i) => i > h2 && !isImg(l))]
    .filter(Boolean)
    .join("\n\n");

  const next = byLabel("What is next");
  const ctaBody = next?.lines.find((l, i) => i > 1 && !l.startsWith("[") && l !== "together!" && !/Schedule|pricing/.test(l));

  return {
    title,
    slug,
    order,
    shortDescription: hero[1] ?? "",
    overview: [`## ${heading(hero[0], "h1") ?? title}`, overview].join("\n\n"),
    heroImage: pl.filter(isImg).map(img)[0] ?? null,
    features,
    process,
    deliverables: features.map((f) => ({ text: f.title })),
    faqs,
    cta: { label: "Schedule a call", url: "/contact", style: "primary" },
    pricingNote: ctaBody ?? "",
    seo: { metaTitle: `${title} | MEVSYNC`, metaDescription: meta(html, "description") || hero[1] || title },
  };
}

/* ----- case studies ----- */

async function project(slug, indexTags) {
  const html = await get(`${ORIGIN}/projects/web-design/${slug}`);
  const secs = sections(lines(html));
  const top = secs[0].lines;
  const cover = top.find(isImg);
  const h1 = top.findIndex((l) => l.startsWith("[h1]"));
  const name = heading(top[h1], "h1");
  const [excerpt, subtitle = "", website = ""] = top.slice(h1 + 1);
  const blocks = secs.slice(1).map((s) => ({
    heading: heading(s.lines.find((l) => l.startsWith("[h2]")), "h2") ?? "",
    lines: s.lines.filter((l) => !l.startsWith("[h") && !isImg(l)),
    image: s.lines.filter(isImg).map(img)[0] ?? null,
  }));
  const qa = blocks.find((b) => /^Questions/.test(b.heading));
  const story = blocks.filter(
    (b) => b.heading && b !== qa && !FORM_HEADING.test(b.heading) && !/Read the article|All projects/.test(b.lines.join(" ")),
  );
  const shop = /e-?commerce|shopify|store|shop/i.test(`${subtitle} ${indexTags.join(" ")} ${excerpt}`);
  const services = ["website-design"];
  if (shop) services.push("ecommerce");
  if (/app|dashboard|software|platform/i.test(excerpt)) services.push("software-app-development");

  // "Facts" lines under the first story block ("Where South Africa", "Platform Shopify") are dropped
  // from the prose; they read as a list on mevsync.com, not as sentences.
  const prose = (b) => b.lines.filter((l) => /[.!?]$/.test(l));
  return {
    title: name,
    slug,
    subtitle,
    excerpt: excerpt ?? "",
    clientName: name,
    clientWebsite: website.includes(".") ? `https://${website.replace(/^https?:\/\//, "")}` : "",
    clientIndustry: shop ? "E-commerce" : "Other",
    clientLocation: subtitle.includes(",") ? subtitle.split(",").slice(-1)[0].trim() : "",
    projectYear: 2026,
    projectUrl: website.includes(".") ? `https://${website.replace(/^https?:\/\//, "")}` : "",
    challenge: story[0] ? `## ${story[0].heading}\n\n${prose(story[0]).join("\n\n")}` : "",
    solution: story.slice(1).map((b) => `## ${b.heading}\n\n${prose(b).join("\n\n")}`).join("\n\n"),
    coverImage: cover ? img(cover) : null,
    gallery: story.map((b) => b.image).filter(Boolean),
    testimonial: TESTIMONIALS[slug] ?? null,
    featured: true,
    categories: indexTags.some((t) => CATEGORIES.includes(t))
      ? indexTags.filter((t) => CATEGORIES.includes(t)).map(slugify)
      : shop ? ["web-design", "ecommerce"] : ["web-design"],
    tags: indexTags.filter((t) => !CATEGORIES.includes(t)),
    services,
    seo: { metaTitle: `${name} | MEVSYNC`, metaDescription: meta(html, "description") || excerpt || name },
  };
}

/* ----- blogs ----- */

const MONTHS = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };

async function blog(slug, serviceTitles) {
  const html = await get(`${ORIGIN}/blog/${slug}`);
  const ls = lines(html);
  const title = pageTitle(html);
  const h1 = ls.findIndex((l) => l.startsWith("[h1]"));
  const category = ls.slice(0, h1).reverse().find((l) => l.startsWith("/ "))?.slice(2) ?? "";
  const byline = ls.slice(h1, h1 + 6).find((l) => /min read/.test(l)) ?? "";
  const tagLine = ls[ls.indexOf(byline) + 1] ?? "";
  const minutes = /(\d+) min read/.exec(byline)?.[1];
  const d = /(\d{1,2}) (\w{3}) (\d{4})/.exec(byline);
  const date = d ? new Date(Date.UTC(+d[3], MONTHS[d[2]], +d[1])).toISOString() : null;
  const related = ls.filter((l) => l.startsWith("→ ")).map((l) => l.slice(2)).filter((t) => serviceTitles.has(t));

  const body = [];
  for (const s of sections(ls)) {
    if (!s.lines.some((l) => l.startsWith("[h2]"))) continue;
    if (/Read the article|Explore more/.test(s.lines.join(" ")) || s.lines.some((l) => FORM_HEADING.test(l))) break;
    for (const l of s.lines) {
      if (isImg(l)) continue;
      body.push(l.startsWith("[h2] ") ? `## ${l.slice(5)}` : l.startsWith("[h3] ") ? `### ${l.slice(5)}` : l);
    }
  }
  const cover = meta(html, "og:image");
  return {
    title,
    slug,
    excerpt: meta(html, "description"),
    body: body.join("\n\n"),
    readingTime: minutes ? Number(minutes) : null,
    publishedDate: date,
    featured: false,
    coverImage: cover ? { url: cover, alt: title } : null,
    coverImageAlt: title,
    categories: CATEGORIES.includes(category) ? [slugify(category)] : [],
    tags: tagLine && tagLine.length < 30 && !/Subscribe|On this page/.test(tagLine) ? [tagLine] : [],
    relatedServices: related,
    seo: { metaTitle: `${title} | MEVSYNC`, metaDescription: meta(html, "description") || title },
  };
}

/* ----- run ----- */

const services = [];
for (const [i, slug] of SERVICES.entries()) services.push(await service(slug, i + 1));
console.log(`services: ${services.length}`);

const sitemap = await get(`${ORIGIN}/sitemap.xml`);
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).filter((u) => !/\/(ar|fr|es)\//.test(u));
const projectSlugs = [...new Set(locs.map((u) => /\/projects\/web-design\/([^/]+)$/.exec(u)?.[1]).filter(Boolean))];
const blogSlugs = [...new Set(locs.map((u) => /\/blog\/([^/]+)$/.exec(u)?.[1]).filter(Boolean))];

// Tags per project come from the projects index ("Web Design eCommerce").
const projectsIndex = lines(await get(`${ORIGIN}/projects`));
const VOCAB = ["Web Design", "eCommerce", "UX/UI", "Branding", "Software", "Mobile", "Marketing", "Cloud", "AI & Automation"];
const indexTags = (name) => {
  const i = projectsIndex.indexOf(`[h2] ${name}`);
  const line = i >= 0 ? projectsIndex[i + 2] ?? "" : "";
  return VOCAB.filter((t) => line.includes(t));
};

const caseStudies = [];
for (const slug of projectSlugs) {
  const html = await get(`${ORIGIN}/projects/web-design/${slug}`);
  const name = heading(lines(html).find((l) => l.startsWith("[h1]")), "h1");
  caseStudies.push(await project(slug, indexTags(name)));
}
console.log(`case-studies: ${caseStudies.length}`);

const serviceTitles = new Map(services.map((s) => [s.title, s.slug]));
const blogs = [];
for (const slug of blogSlugs) {
  const b = await blog(slug, serviceTitles);
  b.relatedServices = b.relatedServices.map((t) => serviceTitles.get(t));
  blogs.push(b);
}
console.log(`blogs: ${blogs.length}`);

const categories = CATEGORIES.map((name) => ({ name, slug: slugify(name) }));
const tags = [...new Set([...caseStudies.flatMap((c) => c.tags), ...blogs.flatMap((b) => b.tags)])].map((name) => ({
  name,
  slug: slugify(name),
}));

await fs.mkdir(OUT, { recursive: true });
for (const [name, data] of Object.entries({ services, "case-studies": caseStudies, blogs, categories, tags })) {
  await fs.writeFile(path.join(OUT, `${name}.json`), JSON.stringify(data, null, 2) + "\n");
}
console.log(`written to ${path.relative(process.cwd(), OUT)}`);
