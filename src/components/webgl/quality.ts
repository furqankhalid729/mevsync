/**
 * Capability detection + quality table. Must stay free of three.js imports so it
 * can live in the initial bundle (it only decides whether three is ever loaded).
 */
export type QualityTier = "high" | "medium" | "low" | "none";
export type SmaaLevel = "low" | "high" | null;

export interface QualityConfig {
  /** Upper bound for the renderer pixel ratio. */
  maxDpr: number;
  /** Multiplier on particle count (1 = full). */
  density: number;
  bloom: boolean;
  smaa: SmaaLevel;
}

export const QUALITY: Record<Exclude<QualityTier, "none">, QualityConfig> = {
  high: { maxDpr: 1.5, density: 1, bloom: true, smaa: "high" },
  medium: { maxDpr: 1.5, density: 0.45, bloom: true, smaa: "low" },
  low: { maxDpr: 1, density: 0.18, bloom: false, smaa: null },
};

interface NavigatorExtras {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
}

/**
 * Probe WebGL2 and return the unmasked GPU renderer string ("" if hidden),
 * or null when WebGL2 is unavailable.
 */
function probeWebGL2(): string | null {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2", {
      failIfMajorPerformanceCaveat: true,
    });
    if (!gl) return null;
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
    // Release the probe context immediately so we do not burn a context slot.
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return renderer;
  } catch {
    return null;
  }
}

/** Software rasterisers: never run the scenes on these. */
const SOFTWARE_GPU = /swiftshader|llvmpipe|software|basic render/i;
/**
 * Integrated / mobile GPUs. Measured: Intel UHD at 1900x936 ran the hero at
 * ~17fps on the "high" tier (bloom + SMAA), so these start at "low".
 */
const WEAK_GPU = /intel|mali|adreno|powervr|videocore/i;

export function detectQuality(): QualityTier {
  if (typeof window === "undefined") return "none";
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return "none";
  const nav = navigator as Navigator & NavigatorExtras;
  if (nav.connection?.saveData) return "none";
  const gpu = probeWebGL2();
  if (gpu === null || SOFTWARE_GPU.test(gpu)) return "none";

  const mem = nav.deviceMemory ?? 4;
  const cores = navigator.hardwareConcurrency ?? 4;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  if (coarse || mem <= 2 || cores <= 4 || WEAK_GPU.test(gpu)) return "low";
  if (mem <= 4) return "medium";
  return "high";
}

let cached: QualityTier | undefined;

/** Memoised detectQuality (the probe creates a GL context, so run it once). */
export function getQuality(): QualityTier {
  cached ??= detectQuality();
  return cached;
}
