#!/usr/bin/env node
/**
 * One-off migration, step 2: uploads crm/seed/*.json (made by
 * extract-mevsync.mjs) into the Strapi CRM. Safe to re-run: entries are
 * matched by slug and updated, images are matched by file name and reused.
 *
 * Needs a token with create/update/publish and upload rights:
 *   node --env-file=.env.local scripts/crm/import-to-crm.mjs [--only=blogs,services]
 */
import fs from "node:fs/promises";
import path from "node:path";

const BASE = (process.env.NEXT_PUBLIC_STRAPI_URL ?? "").replace(/\/$/, "");
const TOKEN = process.env.STRAPI_WRITE_TOKEN;
if (!BASE || !TOKEN) {
  console.error("Set NEXT_PUBLIC_STRAPI_URL and STRAPI_WRITE_TOKEN (e.g. node --env-file=.env.local ...)");
  process.exit(1);
}
const SEED = path.resolve(import.meta.dirname, "../../crm/seed");
const only = process.argv.find((a) => a.startsWith("--only="))?.slice(7).split(",");
const want = (name) => !only || only.includes(name);

const seed = async (name) => JSON.parse(await fs.readFile(path.join(SEED, `${name}.json`), "utf8"));

async function api(method, url, body) {
  const res = await fetch(`${BASE}/api${url}`, {
    method,
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      ...(body && !(body instanceof FormData) ? { "Content-Type": "application/json" } : {}),
    },
    body: body instanceof FormData ? body : body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => null);
  if (!res.ok) throw new Error(`${method} ${url}: ${res.status} ${JSON.stringify(json?.error ?? json).slice(0, 400)}`);
  return json;
}

/* ----- rich text: "## heading" / "### heading" / paragraphs -> Strapi blocks ----- */

function blocks(text) {
  return (text ?? "")
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter((p) => p && !/^(Contact us|Read the article|Explore more) ?→$/.test(p))
    .map((p) => {
      const h = /^(#{2,3}) (.+)$/.exec(p);
      return h
        ? { type: "heading", level: h[1].length, children: [{ type: "text", text: h[2] }] }
        : { type: "paragraph", children: [{ type: "text", text: p }] };
    });
}

/* ----- field limits (from the CRM schema) ----- */

/** Shortens to max chars: whole sentences if they fit, else whole words + ellipsis. */
function fit(text, max) {
  const t = (text ?? "").trim();
  if (t.length <= max) return t;
  let out = "";
  for (const sentence of t.match(/[^.!?]+[.!?]+\s*/g) ?? []) {
    if ((out + sentence).trim().length > max) break;
    out += sentence;
  }
  if (out.trim()) return out.trim();
  return t.slice(0, max - 1).replace(/\s+\S*$/, "").replace(/[,;:\s]+$/, "") + "…";
}

const seo = (s, title) => ({
  metaTitle: s.metaTitle.length <= 60 ? s.metaTitle : fit(title, 60),
  metaDescription: fit(s.metaDescription, 160),
});

/* ----- media ----- */

const uploaded = new Map();

async function upload(image) {
  if (!image?.url) return null;
  if (uploaded.has(image.url)) return uploaded.get(image.url);
  const name = decodeURIComponent(new URL(image.url).pathname.split("/").pop());
  const found = await api("GET", `/upload/files?filters[name][$eq]=${encodeURIComponent(name)}`);
  let id = found?.[0]?.id;
  if (!id) {
    const res = await fetch(image.url);
    if (!res.ok) {
      console.warn(`  ! image ${image.url}: ${res.status}`);
      return null;
    }
    const form = new FormData();
    form.append("files", new Blob([await res.arrayBuffer()], { type: res.headers.get("content-type") ?? "image/jpeg" }), name);
    form.append("fileInfo", JSON.stringify({ name, alternativeText: image.alt ?? "" }));
    id = (await api("POST", "/upload", form))[0].id;
  }
  uploaded.set(image.url, id);
  return id;
}

/* ----- upsert by slug ----- */

async function upsert(collection, data, { publish = true } = {}) {
  const q = `filters[slug][$eq]=${encodeURIComponent(data.slug)}${publish ? "&status=draft" : ""}`;
  const existing = (await api("GET", `/${collection}?${q}`)).data?.[0];
  const status = publish ? "?status=published" : "";
  const res = existing
    ? await api("PUT", `/${collection}/${existing.documentId}${status}`, { data })
    : await api("POST", `/${collection}${status}`, { data });
  console.log(`  ${existing ? "updated" : "created"} ${collection}/${data.slug}`);
  return res.data.documentId;
}

const ids = { categories: new Map(), tags: new Map(), services: new Map(), caseStudies: new Map() };
const pick = (map, keys) => ({ set: (keys ?? []).map((k) => map.get(k)).filter(Boolean) });

/* ----- run ----- */

console.log("categories");
for (const c of await seed("categories")) ids.categories.set(c.slug, await upsert("categories", c, { publish: false }));

console.log("tags");
for (const t of await seed("tags")) ids.tags.set(t.slug, await upsert("tags", t, { publish: false }));
const tagSlug = (name) => name.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

console.log("author");
const author = await upsert(
  "authors",
  { name: "MEVSYNC Studio", slug: "mevsync-studio", role: "Studio" },
  { publish: false },
);

const caseStudies = await seed("case-studies");
if (want("case-studies")) {
  console.log("case studies");
  for (const c of caseStudies) {
    const testimonial = c.testimonial ? { ...c.testimonial } : null;
    const gallery = [];
    for (const g of c.gallery) {
      const id = await upload(g);
      if (id) gallery.push(id);
    }
    ids.caseStudies.set(
      c.slug,
      await upsert("case-studies", {
        title: c.title,
        slug: c.slug,
        subtitle: c.subtitle,
        excerpt: fit(c.excerpt, 200),
        clientName: c.clientName,
        clientWebsite: c.clientWebsite || null,
        clientIndustry: c.clientIndustry,
        clientLocation: c.clientLocation || null,
        projectYear: c.projectYear,
        projectUrl: c.projectUrl || null,
        challenge: blocks(c.challenge),
        solution: blocks(c.solution),
        coverImage: await upload(c.coverImage),
        gallery,
        testimonial,
        featured: c.featured,
        author,
        categories: pick(ids.categories, c.categories),
        tags: pick(ids.tags, c.tags.map(tagSlug)),
        seo: seo(c.seo, c.title),
      }),
    );
  }
} else {
  for (const c of caseStudies) {
    const found = (await api("GET", `/case-studies?filters[slug][$eq]=${c.slug}&status=draft`)).data?.[0];
    if (found) ids.caseStudies.set(c.slug, found.documentId);
  }
}

if (want("services")) {
  console.log("services");
  for (const s of await seed("services")) {
    const related = caseStudies.filter((c) => c.services.includes(s.slug)).map((c) => c.slug);
    ids.services.set(
      s.slug,
      await upsert("services", {
        title: s.title,
        slug: s.slug,
        order: s.order,
        shortDescription: fit(s.shortDescription, 200),
        overview: blocks(s.overview),
        heroImage: await upload(s.heroImage),
        features: s.features,
        process: s.process,
        deliverables: s.deliverables,
        faqs: s.faqs.map((f) => ({ question: f.question, answer: blocks(f.answer) })),
        cta: s.cta,
        pricingNote: s.pricingNote || null,
        relatedCaseStudies: pick(ids.caseStudies, related),
        seo: seo(s.seo, s.title),
      }),
    );
  }
}

if (want("blogs")) {
  console.log("blogs");
  for (const b of await seed("blogs")) {
    await upsert("blogs", {
      title: fit(b.title, 100),
      slug: b.slug,
      excerpt: fit(b.excerpt, 200),
      body: blocks(b.body),
      readingTime: b.readingTime,
      publishedDate: b.publishedDate,
      featured: b.featured,
      coverImage: await upload(b.coverImage),
      coverImageAlt: b.coverImageAlt,
      author,
      categories: pick(ids.categories, b.categories),
      tags: pick(ids.tags, b.tags.map(tagSlug)),
      seo: seo(b.seo, b.title),
    });
  }
}

console.log("done");
