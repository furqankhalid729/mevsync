# nk.studio Clone — Technical Analysis & Implementation Plan

> Reference site: https://www.nk.studio/
> Target project: `Mevsync/web` (Next.js 16.4.6 · React 19.3 · Tailwind CSS 4.3)
> Analysis date: 2026-12-03

This document covers how the reference site is built (verified by inspecting its HTML, all 46 JS/CSS chunks, the lazy-loaded 3D engine and a live browser session), which libraries we need, and a phased plan to rebuild the structure, interactions and motion before rebranding it.

---

## Table of contents

1. [Scope & ground rules](#1-scope--ground-rules)
2. [Reference stack (what nk.studio uses)](#2-reference-stack-what-nkstudio-uses)
3. [Design tokens](#3-design-tokens)
4. [Site map & page anatomy](#4-site-map--page-anatomy)
5. [Interaction & motion inventory](#5-interaction--motion-inventory)
6. [WebGL / 3D system](#6-webgl--3d-system)
7. [Our stack & dependencies](#7-our-stack--dependencies)
8. [Architecture & folder structure](#8-architecture--folder-structure)
9. [Implementation guide per building block](#9-implementation-guide-per-building-block)
10. [Phased roadmap](#10-phased-roadmap)
11. [Performance & accessibility](#11-performance--accessibility)
12. [Content / CMS strategy](#12-content--cms-strategy)
13. [Risks & open questions](#13-risks--open-questions)
14. [Definition of done](#14-definition-of-done)

---

## 1. Scope & ground rules

**In scope:** layout, section structure, typography system, scroll/motion behaviour, hover interactions, WebGL hero/background scenes, responsive behaviour, page routing.

**Out of scope / must replace before launch** (these are nk.studio's property; copying them would impersonate the studio):

| Asset | Replace with |
|---|---|
| `/nk` logo + `nklight.lottie` / `nkdark.lottie` | Our own logo (SVG or our own Lottie) |
| `nk_world.glb` and textures under `/assets/textures/*` | Our own Blender model / generated geometry |
| Client logos, award logos, team photos | Our own clients / placeholders |
| Vimeo showreel and case-study videos | Our own videos / stock placeholders |
| All copy ("Move the needle.", stats, testimonials, case studies) | Our own copy |
| Brand accent `#00ffc2` | Our own brand colour (token is swappable) |

During development, use neutral placeholders (e.g. picsum images, lorem copy), **never hot-link their Prismic/Vimeo assets.**

---

## 2. Reference stack (what nk.studio uses)

| Layer | Technology | Evidence |
|---|---|---|
| Framework | **Next.js 16** (App Router, Turbopack build), React 19 | `/_next/static/chunks/turbopack-*.js`, React `startViewTransition` code |
| Hosting | **Vercel** | `?dpl=dpl_…` query, `/_vercel/insights` |
| Styling | **Tailwind CSS v4** + CSS Modules | `lab()` colours, `--default-font-family`, `*.module__*` class names |
| Font | **DM Sans** variable (100–1000) via `next/font` | `@font-face{font-family:DM Sans;font-weight:100 1000}` + metric-adjusted fallback |
| Smooth scroll | **Lenis** (`autoRaf:false`, `anchors:true`) | `lenis` class on `<html>` |
| Animation | **GSAP 3** + **ScrollTrigger**, **SplitText**, **Flip**, **Observer** | `registerPlugin(ScrollTrigger, SplitText)` |
| 3D | **Three.js r167** (vanilla, *not* React Three Fiber) | `__THREE__="167"`, lazy 1.5 MB chunk |
| Post-processing | **pmndrs `postprocessing`** — Bloom, SMAA, Vignette, ChromaticAberration | class names in engine chunk |
| 3D loaders | GLTFLoader, DRACOLoader, KTX2Loader, MeshoptDecoder | engine chunk |
| 3D extras | Water + Sky shaders, InstancedMesh, Points particles, simplex/fbm noise | engine chunk |
| Offscreen rendering | Web Worker + `OffscreenCanvas` (`transferControlToOffscreen`) for Lottie | blob Worker in chunk |
| Logo animation | **dotLottie** (`@lottiefiles/dotlottie-web` 0.79, WASM) | `/lottie/dotlottie-player.wasm` |
| Video | **Vimeo** embeds (blurred thumbnail placeholder) | `player.vimeo.com`, `i.vimeocdn.com` |
| CMS | **Prismic** (`@prismicio/client`), slice-based pages | `nkstudio.cdn.prismic.io`, `data-slice-type` |
| i18n | EN (default) + ES (`/es`) | prefetch of `/es` |
| Analytics | GTM, Vercel Analytics, Ahrefs | network requests |

### 3D loading strategy they use
- The main bundle only does capability detection (`webgl2`, `failIfMajorPerformanceCaveat`, `MAX_TEXTURE_SIZE`, `saveData`, reduced motion, `navigator.webdriver`).
- The 1.5 MB Three.js engine chunk is **dynamically imported only when a scene section enters the viewport** (~2 min into a passive session it was not yet loaded).
- Assets requested after load: `nk_world.glb`, `textures/particles/4.png`, `textures/particles/smoke.png`, `textures/alphas/hemisphere.jpg`.

---

## 3. Design tokens

Extracted from their compiled CSS. Use these as the starting point in `@theme`, then swap brand colours.

### Colours

| Token | Value | Notes |
|---|---|---|
| `--color-accent` | `#00ffc2` | Brand mint (replace) |
| `--color-accent-muted` | `#20e7b7` | Accent on light surfaces |
| `--color-accent-teal` | `#32b293` | |
| `--color-accent-sage` | `#70aa97` | |
| `--color-accent-dark` | `#00634b` | |
| `--color-accent-pink` | `#e61e66` | Secondary accent |
| `--color-ink-navy` | `#080c21` | |
| `--color-tint-cream` | `#fdfdf9` | |
| `--color-tint-warm` | `#f6f1ea` | |
| `--color-gray-cool` | `#b1b5c0` | |
| `--color-gray-50…900` | `#f7f7f7`, `#f5f5f5`, `#e4e4e4`, `#d9d9d9`, `#aaa`, `#929292`, `#737373`, `#545454`, `#393939`, `#141414` | |
| black / white | `#000` / `#fff` | Sections alternate between white and black backgrounds |

### Motion

| Token | Value |
|---|---|
| `--ease-default` (and almost every other ease) | `cubic-bezier(.18, 1, .32, 1)` (strong expo-out) |
| `--ease-linear` | `cubic-bezier(0, 0, 1, 1)` |
| `--duration-fast` / `--duration-arrow` | `0.22s` |
| `--duration-paragraph` | `0.42s` |
| `--duration-card` | `0.52s` |
| `--duration-title` | `0.6s` |
| `--duration-hero` | `0.66s` |
| `--duration-default` | `0.72s` |

GSAP equivalent of the ease: `CustomEase.create("nk", ".18,1,.32,1")` (or `"expo.out"` is visually close).

### Layout

| Token | Value |
|---|---|
| `--breakpoint-md` | `768px` |
| `--breakpoint-lg` | `1024px` |
| `--breakpoint-footer` | `1330px` |
| `--card-grid-columns` | `2` (mobile) → `4` (desktop) |
| `--card-grid-gap-x` | `16px` → `28px` |
| `--blur-xl` | `24px` |
| `--backdrop-blur-bg-sm` | `15px` |
| Section spacer heights | 72 / 100 / 152 / 200 / 256 px (`vertical_spacing` slice) |

### Typography
- Single family: **DM Sans** variable. Display weights for huge headlines (hero ~15–18vw), body ~16–18px.
- Headlines end with an accent-coloured full stop: `Move the needle<span class="text-accent">.</span>`.
- Eyebrows use a slash prefix: `/ The difference our work makes…`.
- Nav and CTAs: uppercase, small, tracking normal.

---

## 4. Site map & page anatomy

### Routes

```
/                      Home
/impact                Outcomes / stats
/work                  Case-study index
/work/[slug]           Case study (pomelo, unicef, ikea, untold, veritran-brand, vista-energy, …)
/services              Branding, Digital, Labs, Boost
/programs              Foundation, Investor Readiness, Global Launch, Digital Reset, Product Discovery
/method
/insights              Articles index
/insights/[slug]       Article
/studio                About / team
/awards
/contact               "Let's talk"
/es/...                Spanish mirror
(Footer also: testimonials, FAQs, clients, careers, archive)
```

### Homepage section order (Prismic slices, measured heights at 1536px wide)

| # | Slice type | Height | Background | Content |
|---|---|---|---|---|
| 0 | Header (fixed) | — | transparent | Logo (Lottie) · nav: Impact, Work, Services, Programs, Method, Insights, Studio · CTA "LET'S TALK" · Menu button (mobile) |
| 1 | `display_text` (hero) | 727 | white | Giant "Move the needle." on top of a full-screen WebGL canvas, intro paragraph, "See our impact" CTA |
| 2 | `marquee` (clients) | 59 | white | Infinite logo strip; some logos link to `/work/*` |
| 3 | `display_text` (showreel) | 1501 | white → video | Vimeo reel that scales from full-bleed to inset card on scroll; textured `trama.svg` overlay; "See the outcomes" CTA |
| 4 | `marquee` (stats) | 75 | white | "40% FASTER DELIVERY · 35%+ Better retention · Weeks, not months · 1,500+ deliverables per year · 3x longer user sessions · 240+ awards" |
| 5 | `display_text` (Empower brands) | 630 | black | WebGL scene + "Empower brands." headline + paragraph |
| 6 | `marquee` (awards) | 98 | black | Award logos with counts `(119)`, `(48)`, … → `/awards` |
| 7 | `scroll_anchor` | 0 | — | In-page anchor target |
| 8 | `card_grid` (Work) | 2243 | black | "Work. what we build." · 6 case cards (tag, client, industry, one-liner, video/image) · "View all work" |
| 9 | `display_text` (Align what matters) | 727 | black | WebGL scene + "Discover our method" CTA |
| 10 | `card_grid_small` (Insights) | 957 | black | "Insights. Ideas, stories and perspectives." · 4 article cards with parallax images · "Explore all insights" |
| 11 | `leader_voices` | 1081 | white | "Voices. From ambitious leaders." · testimonial carousel, ~17 avatar buttons as tabs |
| 12 | `inspired_by_people` | 1273 | white | "Inspired by people." · 6-image parallax gallery with controls |
| 13 | Footer | — | black | Tagline paragraph, newsletter signup ("YOUR EMAIL HERE →"), 5 link columns (Company, Services, Programs, Discover, Learn), membership line, social icons (Awwwards, Instagram, LinkedIn, X, Behance, Facebook, YouTube), language switch "ENG ↓", legal line |

`vertical_spacing` slices (72–256px) sit between most sections. Total document height ≈ 11,900px.

---

## 5. Interaction & motion inventory

| # | Interaction | Where | How (reference) | Our implementation |
|---|---|---|---|---|
| M1 | Smooth scroll | Global | Lenis driven by GSAP ticker | `lenis` + `gsap.ticker.add` |
| M2 | Header enter animation | Header | `s-header-enter-pending` class → fades/slides in after hero | GSAP timeline on mount |
| M3 | Header hide/show + theme swap | Header | Hides on scroll down, appears on scroll up; colour flips over black sections | ScrollTrigger `onUpdate` direction + section `data-theme` |
| M4 | Rolling nav links | Nav, CTAs | Each label rendered 3× in a mask; hover slides it up | CSS `translateY` with `--duration-fast` |
| M5 | Underline CTA | "LET'S TALK", text links | 2px underline (`--cta-underline-height`) with mask wipe | CSS `scaleX` / `clip-path` transition |
| M6 | Hero text reveal | Hero | Display text fades/rises in after `startDelay`; WebGL text ("webglCopy" module) | SplitText lines + GSAP, optional WebGL text later |
| M7 | Text reveal on scroll | All headlines & paragraphs | SplitText lines, `toggleActions`, `once:true`; title 0.6s, paragraph 0.42s | `<RevealText>` |
| M8 | Infinite marquees | Clients, stats, awards | Horizontal loop | GSAP `horizontalLoop` helper or CSS keyframes + velocity skew |
| M9 | Showreel scale | Section 3 | Pinned section, video scales full-bleed → inset; blurred thumbnail until play | ScrollTrigger `pin` + `scrub` on `clip-path`/`scale` |
| M10 | Card grid media scroll + drag | Work grid | `useCardGridMediaScroll`, `useCardGridDrag` | ScrollTrigger scrub on media `y`; GSAP `Draggable`/`Observer` for drag |
| M11 | Card hover | Work/Insights cards | Media scale + video play, arrow nudge (`--duration-arrow`) | CSS + `video.play()` on `pointerenter` |
| M12 | Image parallax | `.js-s-image-parallax` | Image inside overflow-hidden frame, scaled ~1.15, y scrubbed | `<ParallaxImage>` |
| M13 | Testimonial switcher | Leader voices | Avatar buttons swap quote/person | GSAP Flip / crossfade, keyboard accessible tabs |
| M14 | Gallery | Inspired by people | Parallax images + prev/next buttons | Embla or custom GSAP slider |
| M15 | Custom cursor | Global (desktop) | Cursor element present | `gsap.quickTo` follower, grows on `[data-cursor]` |
| M16 | Lottie logo | Header | dotLottie light/dark versions in a Worker | `@lottiefiles/dotlottie-react` |
| M17 | Page transitions | Route changes | React View Transitions | `next/link` + View Transitions API (`experimental.viewTransition`) |
| M18 | Mobile menu | < lg | Full-screen overlay, "Menu / Close" | GSAP timeline, focus trap, scroll lock (`lenis.stop()`) |
| M19 | Reduced motion | Global | `prefersReducedMotion()` → `gsap.set(opacity:1)` | Same: every primitive has a no-motion branch |

---

## 6. WebGL / 3D system

### What the reference does
- One engine with a **section registry** (`NKSection`): each WebGL section (hero, "Empower brands", "Align what matters", and one more at the bottom) registers a scene; `stage.maxLive` (1–2) scenes render at once and `maxResident` (2–3) stay in memory, with a per-frame `budgetMs` (4–6 ms).
- **Quality tiers** `high → medium → low → none` with a runtime FPS "governor" (`governorFloor` 1 / 0.75 / 0.6) that downgrades if frames drop:

| Setting | high | medium | low |
|---|---|---|---|
| pixelRatio | device | reduced | 1 |
| point/particle density | 1 / 1 | 0.45 / 0.6 | 0.18 / 0.25 |
| heightmap size | 512 | 256 | 128 |
| water, weather, fog, flares, electricity | on | partial | off |
| SMAA | high | low | off |
| reflections | 0.5 scale | 0.34 | off |

- Scene ingredients: **point terrain** (heightmap → points), **point sphere**, soft particles (smoke sprite), water, sky dome, "solar system", ground fog noise, reveal animation, mouse interactivity.
- Post FX: Bloom, SMAA, Vignette, Chromatic Aberration.

### Our approach (simplified first, upgradeable)

**v1 (MVP):** one shared renderer, a hero scene with:
- `THREE.Points` on a plane grid displaced by simplex noise in the vertex shader (point terrain look)
- uniforms: `uTime`, `uMouse`, `uScroll`, `uReveal`
- additive blending, soft round point sprite in the fragment shader
- `postprocessing` `EffectComposer` → `BloomEffect` + `SMAAEffect` + `VignetteEffect`

**v2:** reuse the same engine for the black "Empower/Align" sections with different presets (point sphere, fog particles), our own `.glb` via GLTFLoader + Draco/Meshopt.

**v3 (optional):** quality governor, worker/OffscreenCanvas rendering, water/sky.

### Engine contract

```ts
// components/webgl/engine.ts
export type QualityTier = 'high' | 'medium' | 'low' | 'none';

export interface SceneModule {
  id: string;
  init(ctx: { renderer: THREE.WebGLRenderer; quality: QualityConfig }): Promise<void>;
  resize(w: number, h: number, dpr: number): void;
  update(dt: number, state: { scroll: number; mouse: THREE.Vector2; progress: number }): void;
  dispose(): void;
}
```

- `SceneHost` (React client component) owns a `<canvas>` per section and registers with the engine.
- The engine is imported with `next/dynamic(..., { ssr: false })` **and** an `IntersectionObserver` gate, so Three.js never loads for users who don't scroll to a scene, or for tier `none`.
- Render loop is driven by `gsap.ticker` (same clock as Lenis + ScrollTrigger) and pauses when no scene is visible or `document.hidden`.

### Capability detection (`quality.ts`)

```ts
export function detectQuality(): QualityTier {
  if (typeof window === 'undefined') return 'none';
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return 'none';
  if ((navigator as any).connection?.saveData) return 'none';
  const gl = document.createElement('canvas')
    .getContext('webgl2', { failIfMajorPerformanceCaveat: true });
  if (!gl) return 'none';
  const mem = (navigator as any).deviceMemory ?? 4;
  const cores = navigator.hardwareConcurrency ?? 4;
  const mobile = matchMedia('(pointer: coarse)').matches;
  if (mobile || mem <= 2 || cores <= 4) return 'low';
  if (mem <= 4) return 'medium';
  return 'high';
}
```

Tier `none` renders a static poster image (pre-rendered frame of the scene).

---

## 7. Our stack & dependencies

Already in `web/package.json`: `next@16.4.6`, `react@19.3.0`, `tailwindcss@4.3.3`, TypeScript.

> Per `AGENTS.md`: this Next.js version has breaking changes, so read `node_modules/next/dist/docs/` before writing routing/config code.

### Install

```bash
# Phase 0–2 (core)
npm i gsap @gsap/react lenis clsx

# Phase 3 (WebGL)
npm i three postprocessing
npm i -D @types/three vite-plugin-glsl   # or raw-loader / turbopack rule for .glsl

# Logo / video
npm i @lottiefiles/dotlottie-react
npm i @vimeo/player                       # only if we keep Vimeo; otherwise native <video> / Mux

# Optional, by phase
npm i next-intl                           # EN/ES
npm i react-hook-form zod                 # contact + newsletter
npm i @prismicio/client @prismicio/react @prismicio/next   # if we choose Prismic
npm i embla-carousel-react                # if we don't hand-roll sliders
```

### Library decisions

| Need | Choice | Why |
|---|---|---|
| Smooth scroll | **Lenis** | Same as reference; tiny; integrates with ScrollTrigger |
| Animation | **GSAP** (+ ScrollTrigger, SplitText, Flip, Observer, CustomEase) | Same as reference; all plugins are now free |
| React bindings | **@gsap/react** `useGSAP` | Automatic context cleanup in React 19 / StrictMode |
| 3D | **three** (vanilla) | Matches reference; fine control over render loop & tiers. R3F is a valid alternative but adds reconciler overhead and fights a shared multi-canvas engine |
| Post FX | **postprocessing** (pmndrs) | Same as reference; faster than three/examples `EffectComposer` |
| Lottie | **@lottiefiles/dotlottie-react** | Same runtime as reference |
| i18n | **next-intl** | First-class App Router support |
| CMS | Local TS content → Prismic/Sanity later | Lower friction while we iterate on design |
| Class merging | **clsx** (+ `tailwind-merge` if needed) | |

**Not needed:** Framer Motion (GSAP covers it), Locomotive Scroll (Lenis replaces it), Swiper (marquees are custom).

---

## 8. Architecture & folder structure

```
web/
├─ public/
│  ├─ brand/               our logo (.svg / .lottie)
│  ├─ webgl/               our .glb, textures, poster fallbacks
│  └─ svgs/                texture overlays (our own "trama"-style grain)
├─ src/
│  ├─ app/
│  │  ├─ layout.tsx        font, <Providers>, Header, Footer, Cursor
│  │  ├─ globals.css       @theme tokens, base styles
│  │  ├─ page.tsx          Home: renders sections from content/home.ts
│  │  ├─ work/page.tsx, work/[slug]/page.tsx
│  │  ├─ insights/page.tsx, insights/[slug]/page.tsx
│  │  ├─ impact/ services/ programs/ method/ studio/ awards/ contact/
│  │  └─ (later) [locale]/ for next-intl
│  ├─ components/
│  │  ├─ layout/           Header, MobileMenu, Footer, NewsletterForm, Cursor
│  │  ├─ motion/           RevealText, RollingLink, CtaLink, Marquee, ParallaxImage, MagneticButton
│  │  ├─ sections/         Hero, LogoMarquee, ShowreelScale, StatsMarquee, StatementScene,
│  │  │                    AwardsMarquee, WorkGrid, InsightsGrid, LeaderVoices, PeopleGallery, Spacer
│  │  ├─ cards/            WorkCard, InsightCard
│  │  └─ webgl/            SceneHost.tsx, engine.ts, quality.ts, scenes/hero.ts,
│  │                       scenes/sphere.ts, shaders/*.glsl
│  ├─ providers/           SmoothScrollProvider.tsx, MotionProvider.tsx
│  ├─ lib/                 gsap.ts (plugin registration, eases), media.ts, cn.ts
│  ├─ content/             home.ts, work.ts, insights.ts, voices.ts, nav.ts (typed)
│  └─ types/               content.ts (Slice union types)
└─ docs/
   └─ nk-studio-clone-plan.md
```

### Slice-driven rendering (mirrors Prismic, CMS-ready)

```ts
// types/content.ts
export type Slice =
  | { type: 'display_text'; variant: 'hero' | 'showreel' | 'statement'; data: DisplayText }
  | { type: 'marquee'; variant: 'logos' | 'stats' | 'awards'; items: MarqueeItem[] }
  | { type: 'card_grid'; title: string; cards: WorkCard[]; cta: Link }
  | { type: 'card_grid_small'; title: string; cards: InsightCard[]; cta: Link }
  | { type: 'leader_voices'; title: string; voices: Voice[] }
  | { type: 'inspired_by_people'; title: string; images: Img[] }
  | { type: 'vertical_spacing'; size: 72 | 100 | 152 | 200 | 256 }
  | { type: 'scroll_anchor'; id: string };
```

```tsx
// app/page.tsx
import { home } from '@/content/home';
import { SliceZone } from '@/components/sections/SliceZone';
export default function Home() { return <SliceZone slices={home.slices} />; }
```

Swapping to Prismic later = replace `content/home.ts` with a `client.getSingle('home')` mapper; components stay the same.

### Server vs client components
- Sections are **server components** that render markup; motion is attached by small **client wrappers** (`<RevealText>`, `<Marquee>`, `<SceneHost>`), so most HTML stays static and SEO-friendly.
- One `SmoothScrollProvider` at the root (client).

---

## 9. Implementation guide per building block

### 9.1 Tokens (`globals.css`)

```css
@import "tailwindcss";

@theme {
  --font-sans: var(--font-dm-sans), system-ui, sans-serif;

  --color-accent: #00ffc2;          /* swap for our brand */
  --color-accent-muted: #20e7b7;
  --color-accent-dark: #00634b;
  --color-ink-navy: #080c21;
  --color-gray-50: #f7f7f7;  --color-gray-100: #f5f5f5; --color-gray-200: #e4e4e4;
  --color-gray-300: #d9d9d9; --color-gray-400: #aaa;    --color-gray-500: #929292;
  --color-gray-600: #737373; --color-gray-700: #545454; --color-gray-800: #393939;
  --color-gray-900: #141414;

  --ease-default: cubic-bezier(.18, 1, .32, 1);
  --duration-fast: .22s;
  --duration-paragraph: .42s;
  --duration-card: .52s;
  --duration-title: .6s;
  --duration-hero: .66s;
  --duration-default: .72s;

  --breakpoint-footer: 1330px;
}

html.lenis, html.lenis body { height: auto; }
.lenis.lenis-smooth { scroll-behavior: auto !important; }
.lenis.lenis-stopped { overflow: clip; }
```

### 9.2 GSAP setup (`lib/gsap.ts`)

```ts
'use client';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { Flip } from 'gsap/Flip';
import { CustomEase } from 'gsap/CustomEase';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, SplitText, Flip, CustomEase, useGSAP);
CustomEase.create('nk', '.18,1,.32,1');
gsap.defaults({ ease: 'nk', duration: 0.72 });

export const REVEAL_START = 'top 85%';
export { gsap, ScrollTrigger, SplitText, Flip, useGSAP };
```

### 9.3 Smooth scroll provider

```tsx
'use client';
import Lenis from 'lenis';
import { createContext, useContext, useEffect, useState } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap';

const LenisCtx = createContext<Lenis | null>(null);
export const useLenis = () => useContext(LenisCtx);

export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const l = new Lenis({ autoRaf: false, anchors: true, lerp: 0.1 });
    l.on('scroll', ScrollTrigger.update);
    const tick = (t: number) => l.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    setLenis(l);
    return () => { gsap.ticker.remove(tick); l.destroy(); };
  }, []);
  return <LenisCtx.Provider value={lenis}>{children}</LenisCtx.Provider>;
}
```

### 9.4 `<RevealText>`

- Wait for fonts (`document.fonts.ready`) before splitting.
- `SplitText.create(el, { type: 'lines', mask: 'lines', autoSplit: true, onSplit: (self) => gsap.from(self.lines, { yPercent: 100, stagger: 0.08, duration: 0.6, scrollTrigger: { trigger: el, start: REVEAL_START, once: true } }) })`
- Hero variant: no ScrollTrigger, `delay` = hero start delay.
- Reduced motion → `gsap.set(el, { opacity: 1 })` only.

### 9.5 `<RollingLink>` (pure CSS)

```tsx
<a className="group relative inline-flex overflow-hidden">
  <span className="block transition-transform duration-(--duration-fast) ease-(--ease-default) group-hover:-translate-y-full">{label}</span>
  <span aria-hidden className="absolute inset-0 translate-y-full transition-transform duration-(--duration-fast) ease-(--ease-default) group-hover:translate-y-0">{label}</span>
</a>
```

### 9.6 `<Marquee>`
- Duplicate children until width ≥ 2× viewport.
- `gsap.to(track, { xPercent: -50, repeat: -1, ease: 'none', duration })`.
- Optional: `ScrollTrigger.create({ onUpdate: s => tl.timeScale(1 + Math.abs(s.getVelocity()) / 1000) })` with decay back to 1.
- Pause on hover; `aria-hidden` on the duplicate set.

### 9.7 `<ShowreelScale>`
- Section is `h-[200vh]`; inner frame is `sticky top-0 h-screen` (or ScrollTrigger `pin`).
- Timeline scrubbed 0→1: `clipPath: 'inset(0% 0% 0% 0% round 0px)'` → `'inset(12% 8% 12% 8% round 16px)'` (or reverse, depending on the direction we choose).
- Video: `<video muted playsInline loop preload="none" poster>`; play when in view (IntersectionObserver). Blurred poster (`blur-xl scale-[1.15]`) underneath until `canplay`.
- Click → fullscreen player with sound (separate modal).

### 9.8 `<WorkGrid>` / `<WorkCard>`
- CSS grid: `grid-cols-[repeat(var(--card-grid-columns),1fr)] gap-x-(--card-grid-gap-x)`.
- Card: tag ("Investor Readiness"), client name, `( Industry )`, one-liner, media.
- Hover: media `scale(1.04)` over `--duration-card`, video `play()`, arrow translate.
- Media scroll: each media wrapper gets a scrubbed `yPercent` offset (parallax), staggered per column.
- Mobile: horizontal drag carousel (GSAP `Observer` or Embla).

### 9.9 `<LeaderVoices>`
- Avatar buttons = `role="tab"`; quote panel = `role="tabpanel"`.
- On change: `Flip.getState(activeIndicator)` → move indicator → `Flip.from`; quote text crossfades with `RevealText` lines.
- Auto-advance (paused on hover/focus).

### 9.10 `<ParallaxImage>`

```tsx
useGSAP(() => {
  gsap.fromTo(img.current, { yPercent: -8 }, {
    yPercent: 8, ease: 'none',
    scrollTrigger: { trigger: frame.current, start: 'top bottom', end: 'bottom top', scrub: true },
  });
}, { scope: frame });
// frame: overflow-hidden; img: scale-[1.15] object-cover, rendered with next/image
```

### 9.11 Header
- `fixed inset-x-0 top-0 z-50`, grid: logo | centered nav (lg+) | CTA + menu button.
- Hide/show: `ScrollTrigger.create({ start: 0, end: 'max', onUpdate: s => s.direction === 1 ? hide() : show() })`.
- Theme: sections declare `data-header-theme="dark|light"`; a ScrollTrigger per section toggles header colour at `top top+=60`.
- Mobile menu: overlay timeline, `lenis.stop()` while open, focus trap, `Esc` closes.

### 9.12 Custom cursor
- Desktop only (`(pointer: fine)`), hidden for reduced motion.
- `const x = gsap.quickTo(dot, 'x', { duration: .35, ease: 'power3' })`.
- `[data-cursor="view"]` on cards → cursor grows and shows label "View".

### 9.13 Footer & newsletter
- 5 link columns collapse to accordions under `--breakpoint-footer`.
- Newsletter: `react-hook-form` + `zod` email validation → Server Action posting to our ESP (Resend/Mailchimp/etc.).
- Language switch → `next-intl` locale link.

### 9.14 WebGL hero shader sketch

```glsl
// hero.vert
uniform float uTime; uniform vec2 uMouse; uniform float uReveal;
attribute vec3 position; varying float vAlpha;
// #include snoise3
void main() {
  vec3 p = position;
  float n = snoise(vec3(p.xz * 0.35, uTime * 0.08));
  p.y += n * 1.2 * uReveal;
  p.y += smoothstep(1.5, 0.0, distance(p.xz, uMouse * 6.0)) * 0.6;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = (2.0 + n) * (8.0 / -mv.z);
  gl_Position = projectionMatrix * mv;
  vAlpha = smoothstep(-1.0, 1.0, n) * uReveal;
}
```

```glsl
// hero.frag
uniform vec3 uColor; varying float vAlpha;
void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  gl_FragColor = vec4(uColor, smoothstep(0.5, 0.0, d) * vAlpha);
}
```

Hero headline sits in the DOM above the canvas (`pointer-events-none` canvas, `mix-blend` as needed) so it stays accessible and indexable.

---

## 10. Phased roadmap

Estimates assume one developer familiar with Next.js and GSAP.

| Phase | Goal | Tasks | Est. |
|---|---|---|---|
| **0. Foundation** | Project ready for motion work | Install core deps · tokens in `@theme` · DM Sans via `next/font` · `lib/gsap.ts` · `SmoothScrollProvider` · base layout · `SliceZone` + content types · placeholder content | 1–2 d |
| **1. Motion primitives** | Reusable building blocks | `RevealText`, `RollingLink`, `CtaLink`, `Marquee`, `ParallaxImage`, `Cursor`, header hide/show + theme swap, mobile menu | 2–3 d |
| **2. Homepage (static + motion, no WebGL)** | Full homepage parity minus 3D | Hero (DOM only + gradient fallback), logo/stats/awards marquees, showreel scale, Statement sections, Work grid, Insights grid, Leader voices, People gallery, Footer + newsletter, responsive pass | 4–6 d |
| **3. WebGL** | Hero + statement scenes | Engine + `SceneHost` + lazy loading · quality tiers · hero point-terrain shader · post FX · sphere/fog preset for black sections · poster fallbacks · our own `.glb` (Blender → gltf-transform) | 5–10 d |
| **4. Inner pages** | Remaining routes | `/work` index + `[slug]` template · `/insights` + `[slug]` · `/impact`, `/services`, `/programs`, `/method`, `/studio`, `/awards`, `/contact` (form) | 5–8 d |
| **5. Platform** | Production concerns | View-transition page transitions · next-intl EN/ES · CMS (optional) · SEO metadata, OG images, sitemap, JSON-LD · analytics | 3–5 d |
| **6. Polish & QA** | Ship-ready | Lighthouse ≥ 90 mobile, reduced-motion audit, keyboard/a11y audit, cross-browser (Safari WebGL!), low-end Android test | 2–3 d |
| **7. Rebrand** | Make it ours | Swap logo, palette, copy, media, 3D model; remove every reference asset | ongoing |

**Recommended order:** 0 → 1 → 2 gets a polished, fast site without 3D. Then 3 (hero first). Then 4–6.

### Milestone checklist

- [ ] M0 — `npm run dev` shows tokenised layout with smooth scroll
- [ ] M1 — Primitives demo page (`/lab`) shows every motion component
- [ ] M2 — Homepage complete without WebGL, responsive at 375 / 768 / 1024 / 1440 / 1920
- [ ] M3 — Hero WebGL live with tier fallback; Lighthouse perf still ≥ 85
- [ ] M4 — All routes exist with real templates
- [ ] M5 — EN/ES, metadata, transitions
- [ ] M6 — QA sign-off
- [ ] M7 — All reference assets replaced

---

## 11. Performance & accessibility

### Performance budget
| Metric | Target |
|---|---|
| LCP (mobile) | < 2.5 s (hero text is DOM → LCP is text, not canvas) |
| CLS | < 0.05 (fixed media aspect ratios, font `size-adjust` fallback) |
| INP | < 200 ms |
| Initial JS (excluding Three) | < 180 KB gzip |
| Three.js + scene chunk | lazy; only after hero idle or on scroll |

Techniques:
- `next/image` with AVIF/WebP and explicit `sizes`; `priority` only for the first viewport.
- Videos: `preload="none"`, poster, play only in view, pause when out of view.
- One WebGL renderer, DPR clamp (`Math.min(devicePixelRatio, tier.maxDpr)`), pause loop when hidden.
- `gltf-transform optimize` (Meshopt + KTX2) for models; textures ≤ 1024px on low tier.
- Kill all ScrollTriggers on route change (`useGSAP` context does this); `ScrollTrigger.refresh()` after fonts/images load.

### Accessibility
- `prefers-reduced-motion`: no Lenis, no scrubbed transforms, no WebGL (poster instead), marquees paused (static list).
- All split text keeps original text for screen readers (SplitText `aria: 'auto'`).
- Rolling links: duplicate labels `aria-hidden`.
- Marquee duplicates `aria-hidden`; provide a pause control for auto-moving content (WCAG 2.2.2).
- Testimonials use proper tab semantics; gallery buttons have labels (reference has empty `<button>`s; fix this).
- Visible focus rings with the accent colour; cursor follower never hides the real cursor for keyboard users.
- Colour contrast: accent `#00ffc2` on white fails for text; use `--color-accent-dark` for text on light backgrounds.

---

## 12. Content / CMS strategy

| Stage | Approach |
|---|---|
| Now | Typed TS files in `src/content/` matching the `Slice` union. Fast iteration, type-safe. |
| Later | Choose a headless CMS. **Prismic** mirrors the reference's slice model 1:1 (Slice Machine generates types). **Sanity** is a good alternative (Portable Text, free tier). Both work with RSC + ISR / on-demand revalidation. |
| Media | Images in CMS (Imgix-style URLs) or `/public`; videos on Mux / Vimeo / Cloudflare Stream. |
| i18n | `next-intl` messages for UI strings; CMS locales for page content. |

---

## 13. Risks & open questions

| Risk | Impact | Mitigation |
|---|---|---|
| WebGL scope creep (their engine is ~1.5 MB of custom work) | Weeks of time | Ship the simplified point-terrain hero first; treat water/sky/governor as v3 |
| Safari / iOS WebGL2 & performance | Jank, crashes | Tier detection, DPR clamp, test on real iPhone early |
| Lenis + ScrollTrigger + pinned sections + Next route changes | Wrong trigger positions | Single provider, `ScrollTrigger.refresh()` on route change & image load, `useGSAP` cleanup |
| SplitText before fonts load | Wrong line breaks | `document.fonts.ready` + `autoSplit` |
| Next.js 16.4 breaking changes | Build/config errors | Read `node_modules/next/dist/docs/` per `AGENTS.md` before config/routing work |
| Copyright / impersonation | Legal | Placeholders only during dev; Phase 7 rebrand is mandatory before going public |

**Open questions for the team:**
1. Does the clone replace the current homepage of `Mevsync/web`, or live under a separate route (e.g. `/clone`) first?
2. Do we need EN/ES (or other languages) at launch?
3. CMS now or later? Which one?
4. Video hosting: Vimeo, Mux, or self-hosted MP4?
5. Who creates the 3D asset (Blender model) and brand Lottie?

---

## 14. Definition of done

- Homepage matches the reference's **structure and motion feel** at all breakpoints, using our own brand and content.
- All interactions in §5 implemented, each with a reduced-motion fallback.
- WebGL hero runs at ≥ 55 fps on a mid-range laptop, degrades to `low`/`none` gracefully on weak devices.
- Lighthouse mobile: Performance ≥ 90 (WebGL lazy), Accessibility ≥ 95, SEO 100.
- No asset, copy, logo, video or model from nk.studio remains in the repo or in network requests.
