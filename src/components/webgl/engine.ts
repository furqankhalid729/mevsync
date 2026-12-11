/**
 * WebGL engine (singleton, module-level state).
 *
 * Architecture: one WebGLRenderer per canvas. The plan allows <= 2 live scenes, so
 * a renderer per canvas is the simplest robust option: no scissor/viewport
 * bookkeeping, each canvas keeps its own DOM position and compositing, context
 * loss is isolated per scene, and postprocessing composers (which are bound to a
 * renderer) need no sharing tricks. The cost is a second GL context and duplicated
 * shader compilation, which is acceptable at this scale. Everything else IS shared:
 * a single clock + render loop driven by gsap.ticker.
 *
 * Only import this module through dynamic import() (see SceneHost) so three.js and
 * postprocessing stay out of the initial bundle.
 */
import {
  HalfFloatType,
  Material,
  Mesh,
  Points,
  Line,
  type BufferGeometry,
  type Object3D,
  type PerspectiveCamera,
  type Scene,
  Texture,
  Vector2,
  WebGLRenderer,
  type ColorRepresentation,
} from "three";
import {
  BloomEffect,
  EffectComposer,
  EffectPass,
  RenderPass,
  SMAAEffect,
  SMAAPreset,
  VignetteEffect,
} from "postprocessing";
import gsap from "gsap";
import { QUALITY, type QualityConfig, type QualityTier } from "./quality";
import { stats } from "./stats";

export type { QualityTier, QualityConfig } from "./quality";

export interface PostConfig {
  bloom?: { intensity: number; threshold: number; smoothing: number; radius: number };
  vignette?: { offset: number; darkness: number };
}

export interface SceneInitContext {
  renderer: WebGLRenderer;
  quality: QualityConfig;
  tier: Exclude<QualityTier, "none">;
}

export interface SceneUpdateState {
  /** Shared engine clock in seconds. */
  time: number;
  /** Page scroll in viewport heights (scrollY / innerHeight). */
  scroll: number;
  /** Raw pointer in host NDC (-1..1, y up). Scenes smooth it themselves. */
  mouse: Vector2;
  /** Host traversal through the viewport: 0 = entering at bottom, 1 = leaving at top. */
  progress: number;
}

/** A screen-projected caption the host draws as HTML over the canvas. */
export interface SceneLabel {
  /** Caption text. */
  text: string;
  /** Position in CSS pixels, relative to the host's top-left corner. */
  x: number;
  y: number;
  /** 0..1 — fades out as its anchor turns to the far side of the scene. */
  opacity: number;
}

export interface SceneModule {
  id: string;
  scene: Scene;
  camera: PerspectiveCamera;
  clearColor: ColorRepresentation;
  /** Solid geometry (e.g. terrain) needs a depth buffer; line/point scenes don't. */
  depth?: boolean;
  post: PostConfig;
  /** Labels the scene re-projects to screen space each frame, for the host to draw. */
  labels?: SceneLabel[];
  init(ctx: SceneInitContext): Promise<void> | void;
  resize(w: number, h: number, dpr: number): void;
  update(dt: number, state: SceneUpdateState): void;
  dispose(): void;
}

export interface SceneHandle {
  setVisible(visible: boolean): void;
  /** x/y in host NDC (-1..1, y up). */
  setPointer(x: number, y: number): void;
  resize(width: number, height: number): void;
  /** The scene's labels at their current screen positions (empty if it has none). */
  getLabels(): SceneLabel[];
  dispose(): void;
}

export interface RegisterOptions {
  tier: Exclude<QualityTier, "none">;
  onContextLost?: () => void;
}

interface Entry {
  mod: SceneModule;
  canvas: HTMLCanvasElement;
  renderer: WebGLRenderer;
  composer: EffectComposer | null;
  quality: QualityConfig;
  visible: boolean;
  lost: boolean;
  width: number;
  height: number;
  mouse: Vector2;
}

const entries = new Set<Entry>();
let tickerOn = false;
let time = 0;
let fpsEma = 60;

function disposeObject(root: Object3D) {
  root.traverse((obj) => {
    if (obj instanceof Mesh || obj instanceof Points || obj instanceof Line) {
      (obj.geometry as BufferGeometry).dispose();
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats as Material[]) {
        for (const value of Object.values(m)) {
          if (value instanceof Texture) value.dispose();
        }
        m.dispose();
      }
    }
  });
}

function sizeEntry(e: Entry) {
  const dpr = Math.min(window.devicePixelRatio || 1, e.quality.maxDpr);
  e.renderer.setPixelRatio(dpr);
  if (e.composer) e.composer.setSize(e.width, e.height, false);
  else e.renderer.setSize(e.width, e.height, false);
  e.mod.camera.aspect = e.width / Math.max(e.height, 1);
  e.mod.camera.updateProjectionMatrix();
  e.mod.resize(e.width, e.height, dpr);
}

function buildComposer(e: Entry): EffectComposer {
  const { renderer, mod, quality } = e;
  const composer = new EffectComposer(renderer, {
    frameBufferType: HalfFloatType,
    multisampling: 0,
  });
  composer.addPass(new RenderPass(mod.scene, mod.camera));

  const effects = [];
  if (quality.bloom && mod.post.bloom) {
    const b = mod.post.bloom;
    effects.push(
      new BloomEffect({
        intensity: b.intensity,
        luminanceThreshold: b.threshold,
        luminanceSmoothing: b.smoothing,
        radius: b.radius,
        mipmapBlur: true,
      }),
    );
  }
  if (mod.post.vignette) {
    effects.push(new VignetteEffect(mod.post.vignette));
  }
  if (effects.length) composer.addPass(new EffectPass(mod.camera, ...effects));
  if (quality.smaa) {
    const preset = quality.smaa === "high" ? SMAAPreset.HIGH : SMAAPreset.LOW;
    composer.addPass(new EffectPass(mod.camera, new SMAAEffect({ preset })));
  }
  return composer;
}

function render(e: Entry, dt: number) {
  const rect = e.canvas.getBoundingClientRect();
  const vh = window.innerHeight || 1;
  const progress = Math.min(1, Math.max(0, (vh - rect.top) / (vh + rect.height)));
  e.mod.update(dt, {
    time,
    scroll: window.scrollY / vh,
    mouse: e.mouse,
    progress,
  });
  if (e.composer) e.composer.render(dt);
  else e.renderer.render(e.mod.scene, e.mod.camera);
}

function tick(_t: number, deltaMs: number) {
  if (document.hidden) return;
  const dt = Math.min(deltaMs / 1000, 0.05);
  time += dt;

  let live = 0;
  for (const e of entries) {
    if (!e.visible || e.lost) continue;
    live++;
    render(e, dt);
  }
  stats.live = live;
  if (live > 0 && deltaMs > 0) {
    fpsEma += (1000 / deltaMs - fpsEma) * 0.05;
    stats.fps = Math.round(fpsEma);
  } else if (live === 0) {
    stats.fps = 0;
  }
}

function ensureTicker() {
  if (tickerOn) return;
  tickerOn = true;
  gsap.ticker.add(tick);
}

function maybeStopTicker() {
  if (entries.size > 0 || !tickerOn) return;
  tickerOn = false;
  gsap.ticker.remove(tick);
  stats.fps = 0;
  stats.live = 0;
}

async function register(
  canvas: HTMLCanvasElement,
  mod: SceneModule,
  { tier, onContextLost }: RegisterOptions,
): Promise<SceneHandle> {
  const quality = QUALITY[tier];
  const usePost = quality.bloom || quality.smaa !== null;

  const renderer = new WebGLRenderer({
    canvas,
    // Postprocessing antialiases via SMAA; the low tier renders directly so use MSAA.
    antialias: !usePost,
    alpha: false,
    depth: mod.depth ?? false,
    stencil: false,
    powerPreference: "high-performance",
  });
  renderer.setClearColor(mod.clearColor, 1);

  const entry: Entry = {
    mod,
    canvas,
    renderer,
    composer: null,
    quality,
    visible: false,
    lost: false,
    width: Math.max(canvas.clientWidth, 1),
    height: Math.max(canvas.clientHeight, 1),
    mouse: new Vector2(0, 0),
  };

  const onLost = (ev: Event) => {
    ev.preventDefault();
    entry.lost = true;
    onContextLost?.();
  };
  canvas.addEventListener("webglcontextlost", onLost);

  let disposed = false;
  const dispose = () => {
    if (disposed) return;
    disposed = true;
    entries.delete(entry);
    canvas.removeEventListener("webglcontextlost", onLost);
    mod.dispose();
    disposeObject(mod.scene);
    mod.scene.clear();
    entry.composer?.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    maybeStopTicker();
  };

  try {
    await mod.init({ renderer, quality, tier });
    if (usePost) entry.composer = buildComposer(entry);
    sizeEntry(entry);
  } catch (err) {
    dispose();
    throw err;
  }

  entries.add(entry);
  ensureTicker();
  // Draw one frame immediately so the canvas is never blank when it fades in.
  render(entry, 0);

  return {
    setVisible(visible) {
      entry.visible = visible;
    },
    setPointer(x, y) {
      entry.mouse.set(x, y);
    },
    getLabels() {
      return mod.labels ?? [];
    },
    resize(width, height) {
      if (disposed || width < 1 || height < 1) return;
      entry.width = width;
      entry.height = height;
      sizeEntry(entry);
      if (!entry.visible) render(entry, 0);
    },
    dispose,
  };
}

export const engine = { register };
