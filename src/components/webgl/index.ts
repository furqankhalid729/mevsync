"use client";

import dynamic from "next/dynamic";

export type { SceneHostProps, SceneName } from "./SceneHost";
export { QUALITY, detectQuality, getQuality } from "./quality";
export type { QualityTier, QualityConfig } from "./quality";

/**
 * Consumer entry point. SceneHost itself is tiny (no three.js); it lazily imports
 * the engine + scene once the host nears the viewport.
 */
export const SceneHost = dynamic(() => import("./SceneHost"), { ssr: false });
