"use client";

import { useEffect, useState } from "react";
import { useQualityTier } from "./SceneHost";
import { stats } from "./stats";

/** Small fixed label: detected quality tier + live FPS. Dev/lab use only. */
export default function WebglDebug() {
  const tier = useQualityTier();
  const [fps, setFps] = useState(0);
  const [live, setLive] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setFps(stats.fps);
      setLive(stats.live);
    }, 500);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div
      role="status"
      className="pointer-events-none fixed bottom-3 left-3 z-50 rounded bg-black/80 px-2.5 py-1.5 font-mono text-xs text-[#00ffc2]"
    >
      tier: {tier ?? "..."} | fps: {live > 0 ? fps : "-"} | live: {live}
    </div>
  );
}
