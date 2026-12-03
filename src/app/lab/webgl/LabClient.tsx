"use client";

import dynamic from "next/dynamic";
import { SceneHost } from "@/components/webgl";

const WebglDebug = dynamic(() => import("@/components/webgl/WebglDebug"), { ssr: false });

export default function LabClient() {
  return (
    <main className="font-sans">
      <WebglDebug />

      <section className="relative flex h-screen items-center justify-center overflow-hidden bg-white">
        <SceneHost scene="heroTerrain" className="absolute inset-0" />
        <h1 className="relative z-10 px-6 text-center text-[clamp(3rem,13vw,13rem)] leading-[0.9] font-semibold tracking-tight text-black">
          Build what matters<span className="text-[#00ffc2]">.</span>
        </h1>
      </section>

      <div aria-hidden className="h-[60vh] bg-white" />

      <section className="relative flex h-screen items-center justify-center overflow-hidden bg-black">
        <SceneHost scene="pointSphere" className="absolute inset-0" />
        <h2 className="relative z-10 px-6 text-center text-[clamp(2.5rem,10vw,10rem)] leading-[0.95] font-semibold tracking-tight text-white">
          Empower brands<span className="text-[#00ffc2]">.</span>
        </h2>
      </section>

      <div aria-hidden className="h-[50vh] bg-black" />
    </main>
  );
}
