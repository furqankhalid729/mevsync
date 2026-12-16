# Rendering case studies in Next.js

How to fetch a case study from Strapi and render every section of its `body`, plus the HTML that CKEditor produces.

- Strapi: `https://crm.mevsync.com` (Strapi 5, REST API, local file uploads)
- Collection: `case-studies` (`api::case-study.case-study`)
- Rich text editor: CKEditor 5 via `@_sh/strapi-plugin-ckeditor`, preset `defaultHtml`

---

## 1. Data shape basics (Strapi 5)

- Responses are flat: `{ data: {...}, meta: {...} }`. There is no `data.attributes` wrapper (that was Strapi 4).
- `body` is an ordered array. Each item has `__component` (which section it is) and `id`, plus its own fields.
- Empty optional fields come back as `null`. Always guard.
- Nested components and media come back only when populated (section 3).
- **Media fields** (`file`, `poster`, `authorImage`, `coverImage`, …) look like this:

```json
{
  "id": 12,
  "url": "/uploads/pomelo_hero_3f2a.jpg",
  "alternativeText": "Pomelo app on two phones",
  "width": 2400,
  "height": 1600,
  "mime": "image/jpeg",
  "formats": {
    "thumbnail": { "url": "/uploads/thumbnail_pomelo_hero_3f2a.jpg", "width": 234, "height": 156 },
    "small":     { "url": "/uploads/small_pomelo_hero_3f2a.jpg",     "width": 500, "height": 333 },
    "medium":    { "url": "/uploads/medium_pomelo_hero_3f2a.jpg",    "width": 750, "height": 500 },
    "large":     { "url": "/uploads/large_pomelo_hero_3f2a.jpg",     "width": 1000, "height": 667 }
  }
}
```

- **Media URLs in JSON are relative** (`/uploads/...`) because Strapi uses local uploads. Prefix them with the Strapi URL.
- **Image URLs inside CKEditor HTML are already absolute** (`https://crm.mevsync.com/uploads/...`). The editor writes the full URL when inserting.

```ts
// lib/strapi-media.ts
export const STRAPI_URL = process.env.NEXT_PUBLIC_STRAPI_URL ?? 'https://crm.mevsync.com';

export const mediaUrl = (url?: string | null) =>
  !url ? null : url.startsWith('http') ? url : `${STRAPI_URL}${url}`;

export const isVideo = (m?: { mime?: string } | null) => !!m?.mime?.startsWith('video/');
```

`next.config.ts`: allow the Strapi host for `next/image`:

```ts
images: { remotePatterns: [{ protocol: 'https', hostname: 'crm.mevsync.com', pathname: '/uploads/**' }] },
```

---

## 2. Case study fields (outside `body`)

| Field | Type | Notes |
|---|---|---|
| `title` | string | Required |
| `slug` | string | Required, unique. Use for the route `/case-studies/[slug]` |
| `subtitle` | string \| null | |
| `excerpt` | string \| null | Max 200. Listing cards |
| `coverImage` | media \| null | Listing card image |
| `detailCover` | media \| null | Hero on the detail page. Fall back to `coverImage` if null |
| `gallery` | media[] \| null | |
| `videoUrl` | string \| null | |
| `clientName`, `clientWebsite`, `clientLocation` | string \| null | |
| `clientLogo` | media \| null | |
| `clientIndustry` | enum \| null | `E-commerce`, `SaaS`, `Healthcare`, `Education`, `Fintech`, `Other` |
| `clientSize` | enum \| null | `Startup`, `SMB`, `Enterprise` |
| `services` | relation[] | Services delivered |
| `techStack` | component[] | `{ name, icon, category }` |
| `projectDuration` | string \| null | |
| `projectYear` | number \| null | |
| `projectUrl` | string \| null | Live site |
| `challenge`, `solution`, `results` | HTML string \| null | **Being replaced by `body`**, see 2.1 |
| `keyMetrics` | component[] | Same shape as a stat (section 4.7) |
| `testimonial` | component \| null | `{ quote, authorName, authorTitle, authorCompany, authorImage, rating }` |
| `body` | section[] | The page builder. Section 4 |
| `featured` | boolean | |
| `publishedDate` | datetime \| null | Display date. Not Strapi's `publishedAt` |
| `seo` | component | Required. `metaTitle`, `metaDescription`, `metaImage`, `canonicalURL`, `metaRobots`, `structuredData`, `metaSocial[]`, `keywords` |

### 2.1 `challenge` / `solution` / `results` → `body`

Strapi copies these three fields into `body` as `blocks.text` sections on its next deploy, so editors can reorder them. During the switch:

```tsx
const hasBody = caseStudy.body?.length > 0;

{hasBody
  ? <BlockRenderer blocks={caseStudy.body} />
  : ['challenge', 'solution', 'results'].map((f) =>
      caseStudy[f] ? <RichText key={f} html={caseStudy[f]} /> : null)}
```

Once the site renders `body`, the three old fields will be removed from Strapi. Don't build new UI on them.

---

## 3. Fetching

### Detail page

```ts
// lib/strapi.ts
import qs from 'qs';

const bodyPopulate = {
  on: {
    'blocks.section-heading': true,
    'blocks.text': true,
    'blocks.divider': true,
    'blocks.bullet-list': { populate: { items: true } },
    'blocks.details-list': { populate: { rows: true } },
    'blocks.image-grid': { populate: { columns: { populate: { images: { populate: { file: true } } } } } },
    'blocks.quote': { populate: { authorImage: true } },
    'blocks.stats-row': { populate: { stats: true } },
    'blocks.video-embed': { populate: { poster: true } },
    'blocks.cta-banner': { populate: { cta: true } },
  },
};

export async function getCaseStudy(slug: string) {
  const query = qs.stringify(
    {
      filters: { slug: { $eq: slug } },
      populate: {
        coverImage: true,
        detailCover: true,
        gallery: true,
        clientLogo: true,
        services: { fields: ['title', 'slug'] },
        techStack: { populate: { icon: true } },
        keyMetrics: true,
        testimonial: { populate: { authorImage: true } },
        body: bodyPopulate,
        seo: { populate: { metaImage: true, metaSocial: { populate: { image: true } } } },
      },
    },
    { encodeValuesOnly: true },
  );

  const res = await fetch(`${process.env.STRAPI_URL}/api/case-studies?${query}`, {
    headers: { Authorization: `Bearer ${process.env.STRAPI_API_TOKEN}` },
    next: { tags: ['case-studies', `case-study:${slug}`] },
  });
  if (!res.ok) throw new Error(`Strapi ${res.status}`);
  const json = await res.json();
  return json.data?.[0] ?? null; // null → notFound()
}
```

- Every section type must be listed in `on`. A section missing from `on` comes back without its nested data.
- Image grids are 4 levels deep (`columns → images → file`). Populating one level returns columns without images.
- Only published entries are returned unless you pass `status=draft` (use that for preview mode only).

### Listing page

```ts
qs.stringify({
  fields: ['title', 'slug', 'subtitle', 'excerpt', 'clientName', 'clientIndustry', 'projectYear', 'featured'],
  populate: { coverImage: true },
  sort: ['publishedDate:desc'],
  pagination: { pageSize: 24 },
});
```

---

## 4. Sections in `body`

### 4.0 The renderer

```tsx
// components/case-study/BlockRenderer.tsx
import type { Block } from './types';

const registry = {
  'blocks.section-heading': SectionHeading,
  'blocks.text': TextBlock,
  'blocks.bullet-list': BulletList,
  'blocks.details-list': DetailsList,
  'blocks.image-grid': ImageGrid,
  'blocks.quote': Quote,
  'blocks.stats-row': StatsRow,
  'blocks.video-embed': VideoEmbed,
  'blocks.cta-banner': CtaBanner,
  'blocks.divider': Divider,
} as const;

export function BlockRenderer({ blocks }: { blocks: Block[] }) {
  return blocks.map((block) => {
    const Component = registry[block.__component as keyof typeof registry] as React.ComponentType<any>;
    if (!Component) {
      if (process.env.NODE_ENV !== 'production') console.warn('Unknown section', block.__component);
      return null; // never crash the page on a new section type
    }
    return <Component key={`${block.__component}-${block.id}`} {...block} />;
  });
}
```

Rules for every section:
- Render in array order. Order is the editor's choice.
- Skip unknown `__component` values silently in production.
- A section with nothing to show (all content fields empty) renders `null`, not an empty wrapper.
- Keys use `__component` + `id`. `id` is unique per component type, not across types.

---

### 4.1 Section Heading — `blocks.section-heading`

The "/ Details · The context behind the challenge · intro" opener.

| Field | Type | Required |
|---|---|---|
| `eyebrow` | string \| null | |
| `heading` | string | ✔ |
| `intro` | string \| null | Plain text, may contain line breaks |

Rendering:
- `eyebrow` → small label above the heading. Show a leading `/` in the accent color. If the editor already typed a slash (`"/ Details"`), don't add a second: `eyebrow.replace(/^\/\s*/, '')`, then render your own slash.
- `heading` → `<h2>`. The page's only `<h1>` is the case-study title.
- `intro` → `<p>`. Keep the editor's line breaks: `white-space: pre-line`.
- Optional: a trailing accent dot after the heading, as in the design.

---

### 4.2 Text — `blocks.text`

| Field | Type | Required |
|---|---|---|
| `body` | HTML string | ✔ |

Render with the shared `<RichText html={body} />` from section 5. Skip the section if the HTML has no visible text and no images or embeds:

```ts
const isEmptyHtml = (html?: string | null) =>
  !html || (!/<(img|iframe|oembed|video|table)/i.test(html) && html.replace(/<[^>]*>|&nbsp;/g, '').trim() === '');
```

---

### 4.3 Bullet List — `blocks.bullet-list`

| Field | Type | Required |
|---|---|---|
| `eyebrow` | string \| null | |
| `heading` | string \| null | |
| `intro` | string \| null | |
| `style` | `'bullets' \| 'numbers' \| 'checks'` | Default `bullets` |
| `items` | `{ id, title: string, description: string \| null }[]` | ✔, at least 1 |

Rendering:
- Header (`eyebrow`, `heading`, `intro`): same treatment as Section Heading, each part only if set. No heading → no `<h2>`; never render empty tags.
- `style`:
  - `bullets` → `<ul>` with a dot/dash marker
  - `numbers` → `<ol>`. Show `01`, `02`… if the design wants padded numbers: `String(i + 1).padStart(2, '0')`
  - `checks` → `<ul>` with a check icon per item (icon decorative: `aria-hidden`)
- Each item: `title` in bold or `<h3>`-sized text, `description` below it as `<p>` if present.
- Unknown or null `style` → treat as `bullets`.

---

### 4.4 Details List — `blocks.details-list`

The two-column PROGRAM / SERVICES / INDUSTRY / … / LINK table.

| Field | Type | Required |
|---|---|---|
| `eyebrow`, `heading`, `intro` | string \| null | |
| `rows` | `DetailRow[]` | ✔, at least 1 |

`DetailRow`:

| Field | Type | Notes |
|---|---|---|
| `label` | string | Required. Displayed uppercase, muted |
| `value` | string | Required |
| `url` | string \| null | Makes `value` a link |
| `openInNewTab` | boolean | Default `true` |

Rendering:
- Use a `<dl>`: `<dt>` = label, `<dd>` = value. Grid with a fixed label column (`grid-template-columns: 200px 1fr`); on mobile stack label above value.
- Label: `text-transform: uppercase` in CSS. Don't uppercase in JS, so screen readers don't spell it out.
- If `url` is set:
  - Internal (`url.startsWith('/')`) → `next/link`, same tab.
  - External → `<a href target={openInNewTab ? '_blank' : undefined} rel={openInNewTab ? 'noopener noreferrer' : undefined}>`.
  - Add the `↗` arrow icon and the accent underline only for links.
- Header as in 4.1.

---

### 4.5 Image Grid — `blocks.image-grid`

Columns side by side; each column stacks its own images.

```
columns: ImageColumn[]  (1–4)
  ImageColumn: { width, images: GridImage[] (≥1) }
    GridImage:  { file: Media, aspectRatio, alt, caption }
```

| Field | Values | Meaning |
|---|---|---|
| `column.width` | `equal` | Shares the space left over by fixed-width columns |
| | `one-third` | 33.3% |
| | `half` | 50% |
| | `two-thirds` | 66.6% |
| `image.aspectRatio` | `original` | The file's own ratio (`file.width / file.height`) |
| | `square` | 1 : 1 |
| | `portrait` | 3 : 4 |
| | `landscape` | 4 : 3 |
| | `wide` | 16 : 9 |
| | `fill` | Stretches to the height of the tallest column, cropped (`object-fit: cover`) |
| `image.file` | media | Image **or video** (check `mime`) |
| `image.alt` | string \| null | Fall back to `file.alternativeText`, then `''` |
| `image.caption` | string \| null | Shown under the image |

**Column widths.** Use CSS grid with `fr` units on a 3-unit scale, so gaps never overflow:

```ts
const FIXED = { 'one-third': 1, half: 1.5, 'two-thirds': 2 } as const; // 3 units = full width

export function gridTemplate(columns: { width: string }[]) {
  const fixedSum = columns.reduce((s, c) => s + (FIXED[c.width as keyof typeof FIXED] ?? 0), 0);
  const equalCount = columns.filter((c) => !(c.width in FIXED)).length;
  const equalShare = equalCount ? Math.max(3 - fixedSum, 0) / equalCount || 1 : 0;
  return columns.map((c) => `${FIXED[c.width as keyof typeof FIXED] ?? equalShare}fr`).join(' ');
}
// two halves → "1.5fr 1.5fr"; one-third + two-thirds → "1fr 2fr"; three equal → "1fr 1fr 1fr"
```

**Layout CSS:**

```css
.image-grid       { display: grid; gap: 24px; align-items: stretch; }  /* grid-template-columns set inline */
.image-grid__col  { display: flex; flex-direction: column; gap: 24px; min-width: 0; }
.grid-img         { position: relative; overflow: hidden; border-radius: 8px; }
.grid-img img,
.grid-img video   { width: 100%; height: 100%; object-fit: cover; display: block; }
.grid-img--square    { aspect-ratio: 1 / 1; }
.grid-img--portrait  { aspect-ratio: 3 / 4; }
.grid-img--landscape { aspect-ratio: 4 / 3; }
.grid-img--wide      { aspect-ratio: 16 / 9; }
.grid-img--original  { /* aspect-ratio set inline from file.width / file.height */ }
.grid-img--fill      { flex: 1 1 0; min-height: 240px; }

@media (max-width: 767px) {
  .image-grid { grid-template-columns: 1fr !important; }
  .grid-img--fill { flex: none; aspect-ratio: var(--ratio, 4 / 3); } /* no neighbour to match on mobile */
}
```

Rules:
- `original`: set `style={{ aspectRatio: `${file.width} / ${file.height}` }}`. If width or height is missing, fall back to `4 / 3`.
- `fill`: the image takes all remaining height in its column. On mobile it falls back to its own ratio (pass `--ratio` from the file's size).
- If **every** image in **every** column is `fill`, nothing gives the row a height. Treat the first image as `original` in that case.
- One column → full-width image(s).
- Videos (`mime` starts with `video/`): `<video src autoPlay muted loop playsInline preload="metadata" />`. Decorative, so no controls.
- `next/image`: use `fill` with `sizes` from the column width, e.g. `sizes="(max-width: 767px) 100vw, 50vw"` for a half column.
- Skip images whose `file` is null. Skip columns left with no images. Skip the grid if no columns remain.
- Caption: `<figure>` + `<figcaption>` below the image, small and muted.

---

### 4.6 Quote — `blocks.quote`

| Field | Type | Required |
|---|---|---|
| `quote` | string | ✔ |
| `authorName` | string \| null | |
| `authorRole` | string \| null | |
| `authorCompany` | string \| null | |
| `authorImage` | media \| null | |

Rendering:
- `<figure>` with `<blockquote><p>{quote}</p></blockquote>`. Keep line breaks (`white-space: pre-line`). Add the curly quote marks in CSS or as decorative glyphs, not in the text.
- `<figcaption>`: name on the first line; `[authorRole, authorCompany].filter(Boolean).join(', ')` on the second.
- No name, role or company → no figcaption.
- `authorImage` → small round avatar beside the caption; `alt=""` (the name is already there).

---

### 4.7 Stats Row — `blocks.stats-row`

| Field | Type | Required |
|---|---|---|
| `heading` | string \| null | |
| `stats` | `Stat[]` | |

`Stat`:

| Field | Type | Example |
|---|---|---|
| `value` | string (required) | `"100"`, `"91 → 97"`, `"60"` |
| `suffix` | string \| null | `"%"`, `"/100"`, `"+"`, `"×"` |
| `label` | string (required) | `"SEO score"` |
| `description` | string \| null | Short line under the label |

Rendering:
- Display: `{value}{suffix}` large, `label` small uppercase, `description` muted under it.
- `value` is a **string**. Don't parse it as a number. If you add a count-up animation, run it only when `/^\d+$/.test(value)` and respect `prefers-reduced-motion`.
- Grid: `repeat(auto-fit, minmax(200px, 1fr))`; 4 across on desktop, 2 on tablet, 1 on mobile.
- No `stats` → render nothing, even if `heading` is set.

---

### 4.8 Video Embed — `blocks.video-embed`

| Field | Type | Required |
|---|---|---|
| `url` | string | ✔ YouTube, Vimeo, or a direct `.mp4`/`.webm` URL |
| `caption` | string \| null | |
| `poster` | media \| null | Thumbnail before play |

```ts
export function toEmbed(url: string) {
  const yt = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/);
  if (yt) return { kind: 'iframe', src: `https://www.youtube-nocookie.com/embed/${yt[1]}` } as const;
  const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeo) return { kind: 'iframe', src: `https://player.vimeo.com/video/${vimeo[1]}` } as const;
  if (/\.(mp4|webm|ogg)(\?|$)/i.test(url)) return { kind: 'video', src: url } as const;
  return null; // unknown host → render nothing (or a plain link)
}
```

Rendering:
- Wrapper `aspect-ratio: 16 / 9`, iframe/video `width: 100%; height: 100%`.
- iframe: `title={caption ?? 'Video'}`, `allow="autoplay; fullscreen; picture-in-picture"`, `loading="lazy"`.
- With `poster`: show the image with a play button first and load the iframe on click (lighter page). For `<video>`, pass `poster={mediaUrl(poster.url)}` and `controls`.
- `caption` → `<figcaption>` under it.

---

### 4.9 CTA Banner — `blocks.cta-banner`

| Field | Type | Required |
|---|---|---|
| `heading` | string | ✔ |
| `subheading` | string \| null | |
| `cta` | `{ label, url, style }` \| null | `style`: `primary` \| `secondary` \| `ghost`, default `primary` |

Rendering:
- `heading` → `<h2>`, `subheading` → `<p>`.
- `cta` button: internal URL (`/…` or `#…`) → `next/link`; external → `<a target="_blank" rel="noopener noreferrer">`. `#anchor` scrolls on the same page.
- Map `style` to your button variants; unknown → `primary`.
- No `cta` → render the heading and text without a button.

---

### 4.10 Divider — `blocks.divider`

| Field | Values |
|---|---|
| `style` | `line` (default): `<hr>` with section spacing · `space`: empty spacer, e.g. `<div aria-hidden style={{ height: 96 }} />` |

---

## 5. CKEditor HTML (`blocks.text.body`, `challenge`, `solution`, `results`)

### 5.1 What the editor can produce

| Feature | HTML saved |
|---|---|
| Paragraph, headings | `<p>`, `<h1>`–`<h4>` |
| Bold / italic / underline / strike | `<strong>`, `<i>`, `<u>`, `<s>` |
| Superscript / subscript / inline code | `<sup>`, `<sub>`, `<code>` |
| Font size | `<span style="font-size:18px">` (any value allowed) |
| Font family | `<span style="font-family:…">` |
| Text / background color | `<span style="color:…">`, `<span style="background-color:…">` |
| Alignment | `<p style="text-align:center">` |
| Indent | `<p style="margin-left:40px">` |
| Lists | `<ul>`, `<ol>`; with options `style="list-style-type:lower-roman"`, `start="3"`, `reversed` |
| To-do list | `<ul class="todo-list"><li><label class="todo-list__label"><input type="checkbox" disabled checked><span class="todo-list__label__description">…</span></label></li></ul>` |
| Link | `<a href="…">`; "Downloadable" adds `download="file"` |
| Block quote | `<blockquote><p>…</p></blockquote>` |
| Horizontal line | `<hr>` |
| Page break | `<div class="page-break" style="page-break-after:always;"><span style="display:none;">&nbsp;</span></div>` |
| Code block | `<pre><code class="language-javascript">…</code></pre>` |
| Table | `<figure class="table"><table>…</table><figcaption>…</figcaption></figure>`; cell/table colors and borders as inline `style` |
| Image (block) | `<figure class="image image-style-align-center image_resized" style="width:50%;"><img src="https://crm.mevsync.com/uploads/…" srcset="… 500w, … 1000w" width="2400" height="1600" alt="…"><figcaption>…</figcaption></figure>` |
| Image (inline) | `<img class="image_resized image-style-align-left" style="width:30%;" src="…">` inside a `<p>` |
| Image styles | classes `image-style-side`, `image-style-align-left`, `image-style-align-right`, `image-style-align-center`, `image-style-block-align-left`, `image-style-block-align-right` |
| Media embed (YouTube/Vimeo) | `<figure class="media"><oembed url="https://www.youtube.com/watch?v=…"></oembed></figure>` ⚠ |
| HTML embed | The raw HTML the editor pasted, as-is |
| Old Blocks content (migrated) | Only `<h2>`, `<p>`, `<strong>`, `<i>`, lists, links: all covered above |

⚠ **`<oembed>` does not play in a browser**, and DOMPurify deletes it by default. It must be converted to an iframe before sanitizing (5.2).

### 5.2 Rendering component

```bash
npm i isomorphic-dompurify
```

```tsx
// components/RichText.tsx (server component)
import DOMPurify from 'isomorphic-dompurify';
import { toEmbed } from './case-study/video';

const EMBED_HOSTS = /^https:\/\/(www\.youtube-nocookie\.com|www\.youtube\.com|player\.vimeo\.com)\//;

function prepare(html: string) {
  return (
    html
      // 1. <oembed url="…"> → responsive iframe
      .replace(/<oembed url="([^"]+)"><\/oembed>/g, (_, url) => {
        const e = toEmbed(url.replace(/&amp;/g, '&'));
        return e?.kind === 'iframe'
          ? `<div class="ck-embed"><iframe src="${e.src}" loading="lazy" allowfullscreen allow="autoplay; fullscreen; picture-in-picture"></iframe></div>`
          : `<a href="${url}">${url}</a>`;
      })
      // 2. One <h1> per page: demote editor H1s to H2
      .replace(/<(\/?)h1(\s|>)/g, '<$1h2$2')
  );
}

DOMPurify.addHook('uponSanitizeElement', (node, data) => {
  // Allow iframes only from video hosts
  if (data.tagName === 'iframe' && !EMBED_HOSTS.test((node as Element).getAttribute('src') ?? '')) {
    node.parentNode?.removeChild(node);
  }
});

DOMPurify.addHook('afterSanitizeAttributes', (node) => {
  // External links open in a new tab, safely
  if (node.tagName === 'A') {
    const href = node.getAttribute('href') ?? '';
    if (/^https?:\/\//.test(href) && !href.startsWith(process.env.NEXT_PUBLIC_SITE_URL ?? 'https://mevsync.com')) {
      node.setAttribute('target', '_blank');
      node.setAttribute('rel', 'noopener noreferrer');
    }
  }
});

export function RichText({ html, className = '' }: { html?: string | null; className?: string }) {
  if (!html) return null;
  const clean = DOMPurify.sanitize(prepare(html), {
    ADD_TAGS: ['iframe'],
    ADD_ATTR: ['allow', 'allowfullscreen', 'loading', 'target', 'srcset', 'sizes'],
    FORBID_TAGS: ['style', 'form'], // <script> is always removed; checkbox <input> stays for to-do lists
  });
  return <div className={`ck-content ${className}`} dangerouslySetInnerHTML={{ __html: clean }} />;
}
```

Notes:
- Sanitize on the server (server component), so nothing unsafe ever reaches the browser.
- DOMPurify keeps `style` and `class` attributes by default. Font sizes, colors, alignment and image sizing survive.
- To-do list checkboxes stay `disabled`, so visitors can't tick them.
- HTML embeds containing `<script>` are stripped. If a third-party widget needs a script, add it as a dedicated section instead.
- Images in the HTML use plain `<img>` with `srcset` but no `sizes`, not `next/image`. Add `sizes="(max-width: 767px) 100vw, 800px"` and `loading="lazy"` in the `afterSanitizeAttributes` hook so browsers pick the right size.

### 5.3 Content styles

The editor and the site must style `.ck-content` the same way, or content looks different after publishing.

**Option A (exact match):** import CKEditor's own content stylesheet, same major version as the plugin (`ckeditor5` 48.x):

```bash
npm i ckeditor5@~48.4.0   # only the CSS is used; tree-shaken from JS bundles
```

```ts
// app/layout.tsx
import 'ckeditor5/ckeditor5-content.css';
```

Then override fonts and colors under `.ck-content` to match your design.

**Option B (own styles):** at minimum cover:

```css
.ck-content { line-height: 1.7; overflow-wrap: break-word; }
.ck-content > * + * { margin-top: 1em; }
.ck-content h2 { font-size: 2rem; } .ck-content h3 { font-size: 1.5rem; } .ck-content h4 { font-size: 1.25rem; }
.ck-content ul { list-style: disc; padding-left: 1.5em; } .ck-content ol { list-style: decimal; padding-left: 1.5em; }
.ck-content ul.todo-list { list-style: none; padding-left: 0; }
.ck-content a { text-decoration: underline; }
.ck-content blockquote { border-left: 3px solid currentColor; padding-left: 1em; font-style: italic; }
.ck-content pre { overflow-x: auto; padding: 1em; border-radius: 6px; background: #0b1020; color: #e6e6e6; }
.ck-content hr { border: 0; border-top: 1px solid #e5e5e5; }
.ck-content .page-break { display: none; }

/* images */
.ck-content img { max-width: 100%; height: auto; }
.ck-content figure.image { display: table; margin: 1.5em auto; }
.ck-content figure.image img { width: 100%; }
.ck-content .image_resized { max-width: 100%; }
.ck-content .image-style-align-left,  .ck-content .image-style-side { float: left;  margin: 0 1.5em 1em 0; }
.ck-content .image-style-align-right { float: right; margin: 0 0 1em 1.5em; }
.ck-content .image-style-side { float: right; margin: 0 0 1em 1.5em; max-width: 50%; }
.ck-content .image-style-align-center { margin-left: auto; margin-right: auto; }
.ck-content .image-style-block-align-left  { margin-left: 0; margin-right: auto; }
.ck-content .image-style-block-align-right { margin-left: auto; margin-right: 0; }
.ck-content figcaption { font-size: .875rem; color: #6b7280; text-align: center; margin-top: .5em; }
.ck-content::after { content: ''; display: table; clear: both; } /* contain floats */

/* tables */
.ck-content figure.table { overflow-x: auto; margin: 1.5em 0; }
.ck-content table { border-collapse: collapse; width: 100%; }
.ck-content td, .ck-content th { border: 1px solid #e5e5e5; padding: .5em .75em; }

/* video embeds */
.ck-content .ck-embed { aspect-ratio: 16 / 9; }
.ck-content .ck-embed iframe { width: 100%; height: 100%; border: 0; }

@media (max-width: 767px) {
  .ck-content .image-style-align-left, .ck-content .image-style-align-right, .ck-content .image-style-side {
    float: none; margin: 1em auto; max-width: 100%;
  }
}
```

---

## 6. TypeScript types

```ts
// components/case-study/types.ts
export interface StrapiMedia {
  id: number;
  url: string;
  alternativeText: string | null;
  width: number | null;
  height: number | null;
  mime: string;
  formats?: Record<'thumbnail' | 'small' | 'medium' | 'large', { url: string; width: number; height: number }> | null;
}

type Base<T extends string> = { __component: T; id: number };

export type SectionHeading = Base<'blocks.section-heading'> & { eyebrow: string | null; heading: string; intro: string | null };
export type TextBlock = Base<'blocks.text'> & { body: string };
export type BulletList = Base<'blocks.bullet-list'> & {
  eyebrow: string | null; heading: string | null; intro: string | null;
  style: 'bullets' | 'numbers' | 'checks' | null;
  items: { id: number; title: string; description: string | null }[];
};
export type DetailsList = Base<'blocks.details-list'> & {
  eyebrow: string | null; heading: string | null; intro: string | null;
  rows: { id: number; label: string; value: string; url: string | null; openInNewTab: boolean | null }[];
};
export type GridImage = {
  id: number; file: StrapiMedia | null;
  aspectRatio: 'original' | 'square' | 'portrait' | 'landscape' | 'wide' | 'fill';
  alt: string | null; caption: string | null;
};
export type ImageGrid = Base<'blocks.image-grid'> & {
  columns: { id: number; width: 'equal' | 'one-third' | 'half' | 'two-thirds'; images: GridImage[] }[];
};
export type Quote = Base<'blocks.quote'> & {
  quote: string; authorName: string | null; authorRole: string | null; authorCompany: string | null; authorImage: StrapiMedia | null;
};
export type StatsRow = Base<'blocks.stats-row'> & {
  heading: string | null;
  stats: { id: number; value: string; suffix: string | null; label: string; description: string | null }[];
};
export type VideoEmbed = Base<'blocks.video-embed'> & { url: string; caption: string | null; poster: StrapiMedia | null };
export type CtaBanner = Base<'blocks.cta-banner'> & {
  heading: string; subheading: string | null;
  cta: { id: number; label: string; url: string; style: 'primary' | 'secondary' | 'ghost' | null } | null;
};
export type Divider = Base<'blocks.divider'> & { style: 'line' | 'space' | null };

export type Block =
  | SectionHeading | TextBlock | BulletList | DetailsList | ImageGrid
  | Quote | StatsRow | VideoEmbed | CtaBanner | Divider;
```

---

## 7. Checklist

- [ ] `NEXT_PUBLIC_STRAPI_URL`, `STRAPI_URL`, `STRAPI_API_TOKEN` (read-only token) set on the host
- [ ] `next.config` allows `crm.mevsync.com/uploads/**` for images
- [ ] `getCaseStudy` populates every section in `on` (section 3)
- [ ] `BlockRenderer` registry has all 10 sections and skips unknown ones
- [ ] `RichText` converts `<oembed>`, sanitizes, demotes `<h1>`
- [ ] `.ck-content` styles added (5.3)
- [ ] Image grid stacks to one column on mobile; `fill` falls back to its own ratio
- [ ] Fallback to `challenge` / `solution` / `results` while `body` is empty (2.1)
- [ ] `/api/revalidate` accepts the Strapi webhook's `Authorization: Bearer …` header and revalidates the `case-studies` tag
