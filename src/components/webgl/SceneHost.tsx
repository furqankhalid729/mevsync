"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { getQuality, type QualityTier } from "./quality";
import type { SceneHandle, SceneModule } from "./engine";

export type SceneName = "heroGrid" | "heroTerrain" | "pointSphere" | "pointKnot" | "aurora" | "flowField" | "globe";

export interface SceneHostProps {
  scene: SceneName;
  className?: string;
  /** Static image shown for tier `none`, on failure, and until the canvas is ready. */
  poster?: string;
  /** Accent colour (CSS hex) passed to the scene. */
  color?: string;
}

type SceneFactory = (opts: { color?: string }) => SceneModule;

// Dynamic imports keep three.js + postprocessing out of the initial bundle.
const sceneLoaders: Record<SceneName, () => Promise<SceneFactory>> = {
  heroGrid: () => import("./scenes/heroGrid").then((m) => m.createHeroGrid),
  heroTerrain: () => import("./scenes/heroTerrain").then((m) => m.createHeroTerrain),
  pointSphere: () => import("./scenes/pointSphere").then((m) => m.createPointSphere),
  pointKnot: () => import("./scenes/pointKnot").then((m) => m.createPointKnot),
  aurora: () => import("./scenes/aurora").then((m) => m.createAurora),
  flowField: () => import("./scenes/flowField").then((m) => m.createFlowField),
  globe: () => import("./scenes/globe").then((m) => m.createGlobe),
};

const FALLBACK_GRADIENT: Record<SceneName, string> = {
  heroGrid:
    "#fff",
  heroTerrain:
    "radial-gradient(ellipse 80% 55% at 50% 100%, rgba(194,164,252,0.22), transparent 70%), #fff",
  pointSphere:
    "radial-gradient(circle at 50% 50%, rgba(194,164,252,0.18), transparent 45%), #000",
  pointKnot:
    "radial-gradient(circle at 50% 50%, rgba(20,20,20,0.10), transparent 55%), #fff",
  aurora:
    "radial-gradient(ellipse 90% 45% at 50% 30%, rgba(194,164,252,0.28), transparent 70%), linear-gradient(#0a0618, #050308)",
  globe:
    "radial-gradient(circle at 50% 50%, rgba(0,0,0,0.9) 38%, rgba(194,164,252,0.22) 41%, transparent 52%), #000",
  flowField:
    "radial-gradient(ellipse 70% 30% at 50% 50%, rgba(194,164,252,0.18), transparent 70%), #020104",
};

const subscribeNoop = () => () => {};
const getServerTier = (): QualityTier | null => null;

/** Detected tier on the client; null during SSR/hydration. */
export function useQualityTier(): QualityTier | null {
  return useSyncExternalStore(subscribeNoop, getQuality, getServerTier);
}

export default function SceneHost({ scene, className, poster, color }: SceneHostProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tier = useQualityTier();
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  const enabled = tier !== null && tier !== "none";

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!enabled || !host || !canvas) return;

    let cancelled = false;
    let started = false;
    let visible = false;
    let handle: SceneHandle | null = null;
    let lastW = 0;
    let lastH = 0;

    const start = async () => {
      started = true;
      try {
        const [{ engine }, create] = await Promise.all([
          import("./engine"),
          sceneLoaders[scene](),
        ]);
        if (cancelled) return;
        const h = await engine.register(canvas, create({ color }), {
          tier,
          onContextLost: () => setFailed(true),
        });
        if (cancelled) {
          h.dispose();
          return;
        }
        handle = h;
        handle.setVisible(visible);
        if (lastW > 0) handle.resize(lastW, lastH);
        setReady(true);
      } catch (err) {
        console.warn("[webgl] scene failed, using fallback", err);
        if (!cancelled) setFailed(true);
      }
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        handle?.setVisible(visible);
        if (visible && !started) void start();
      },
      { rootMargin: "200px 0px" },
    );
    io.observe(host);

    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      lastW = Math.round(width);
      lastH = Math.round(height);
      handle?.resize(lastW, lastH);
    });
    ro.observe(host);

    // The canvas is pointer-events-none, so track the pointer on window and map it
    // into host space.
    const onPointer = (ev: PointerEvent) => {
      if (!handle || !visible) return;
      const r = host.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return;
      const x = ((ev.clientX - r.left) / r.width) * 2 - 1;
      const y = -(((ev.clientY - r.top) / r.height) * 2 - 1);
      handle.setPointer(Math.max(-1.5, Math.min(1.5, x)), Math.max(-1.5, Math.min(1.5, y)));
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    return () => {
      cancelled = true;
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onPointer);
      handle?.dispose();
      handle = null;
      setReady(false);
    };
  }, [enabled, tier, scene, color]);

  const showCanvas = enabled && ready && !failed;

  return (
    <div
      ref={hostRef}
      // Only default to `relative` when the caller didn't choose a position:
      // with both `relative` and `absolute`, Tailwind's CSS order lets
      // `relative` win and the host collapses to 0px height.
      className={`${/\b(absolute|fixed|sticky)\b/.test(className ?? "") ? "" : "relative"} overflow-hidden ${className ?? ""}`}
      data-webgl-tier={tier ?? "pending"}
    >
      {/* Static fallback: poster image if provided, otherwise a gradient. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background: poster ? `center / cover no-repeat url(${poster})` : FALLBACK_GRADIENT[scene],
        }}
      />
      {/* A fresh canvas per effect run is impossible (getContext is sticky), so key by run inputs. */}
      <canvas
        key={`${scene}-${tier}-${color ?? ""}`}
        ref={canvasRef}
        aria-hidden
        className={`pointer-events-none absolute inset-0 block h-full w-full transition-opacity duration-700 ${
          showCanvas ? "opacity-100" : "opacity-0"
        }`}
      />
    </div>
  );
}
