import {
  BufferAttribute,
  BufferGeometry,
  Color,
  NormalBlending,
  PerspectiveCamera,
  Plane,
  Points,
  Raycaster,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
} from "three";
import gsap from "gsap";
import type { SceneInitContext, SceneModule, SceneUpdateState } from "../engine";
import { heroFrag, heroVert } from "../shaders/hero";

export interface HeroTerrainOptions {
  color?: string;
}

const SIZE = 28; // world units, square
const BASE_RES = 260; // points per side at density 1

/**
 * Point terrain for LIGHT backgrounds: opaque white clear colour, normal blending,
 * accent darkened so the dots stay legible on white. (Additive blending would be
 * invisible on white; the pointSphere preset uses additive on dark.)
 */
export function createHeroTerrain(opts: HeroTerrainOptions = {}): SceneModule {
  const scene = new Scene();
  const camera = new PerspectiveCamera(45, 1, 0.1, 80);
  camera.position.set(0, 3.6, 8.5);
  camera.lookAt(0, 0, -2);

  const color = new Color(opts.color ?? "#C2A4FC").multiplyScalar(0.62);
  const uniforms = {
    uTime: { value: 0 },
    uMouse: { value: new Vector2(999, 999) },
    uScroll: { value: 0 },
    uReveal: { value: 0 },
    uColor: { value: color },
    uPixelRatio: { value: 1 },
    uSize: { value: 2.2 },
  };

  const ndc = new Vector2(0, 0);
  const ray = new Raycaster();
  const plane = new Plane(new Vector3(0, 1, 0), 0);
  const hit = new Vector3();
  let hasPointer = false;
  let revealTween: gsap.core.Tween | null = null;

  let points: Points | null = null;

  return {
    id: "heroTerrain",
    scene,
    camera,
    clearColor: 0xffffff,
    post: {
      bloom: { intensity: 0.25, threshold: 0.9, smoothing: 0.2, radius: 0.6 },
      vignette: { offset: 0.35, darkness: 0.18 },
    },

    init({ quality }: SceneInitContext) {
      const res = Math.max(40, Math.round(BASE_RES * Math.sqrt(quality.density)));
      const count = res * res;
      const step = SIZE / (res - 1);
      const pos = new Float32Array(count * 3);
      const seed = new Float32Array(count);
      let i = 0;
      for (let x = 0; x < res; x++) {
        for (let z = 0; z < res; z++) {
          pos[i * 3] = -SIZE / 2 + x * step + (Math.random() - 0.5) * step * 0.6;
          pos[i * 3 + 1] = 0;
          pos[i * 3 + 2] = -SIZE / 2 + z * step + (Math.random() - 0.5) * step * 0.6;
          seed[i] = Math.random();
          i++;
        }
      }
      const geo = new BufferGeometry();
      geo.setAttribute("position", new BufferAttribute(pos, 3));
      geo.setAttribute("aSeed", new BufferAttribute(seed, 1));

      const mat = new ShaderMaterial({
        uniforms,
        vertexShader: heroVert,
        fragmentShader: heroFrag,
        transparent: true,
        depthWrite: false,
        depthTest: false,
        blending: NormalBlending,
      });
      points = new Points(geo, mat);
      points.frustumCulled = false;
      scene.add(points);

      revealTween = gsap.to(uniforms.uReveal, {
        value: 1,
        duration: 2.6,
        ease: "power2.out",
        delay: 0.1,
      });
    },

    resize(w, h, dpr) {
      uniforms.uPixelRatio.value = dpr;
      uniforms.uSize.value = Math.min(3, Math.max(1.5, (2.2 * h) / 900));
      // Pull the camera back on narrow/portrait viewports so the terrain stays framed.
      const aspect = w / h;
      camera.position.z = aspect < 1 ? 8.5 + (1 - aspect) * 5 : 8.5;
      camera.lookAt(0, 0, -2);
    },

    update(dt, state: SceneUpdateState) {
      uniforms.uTime.value = state.time;
      uniforms.uScroll.value = state.scroll;

      // Smooth pointer (frame-rate independent), then project onto the y=0 plane.
      const k = 1 - Math.exp(-dt * 4);
      ndc.x += (state.mouse.x - ndc.x) * k;
      ndc.y += (state.mouse.y - ndc.y) * k;
      if (state.mouse.lengthSq() > 0) hasPointer = true;
      if (hasPointer) {
        ray.setFromCamera(ndc, camera);
        if (ray.ray.intersectPlane(plane, hit)) uniforms.uMouse.value.set(hit.x, hit.z);
      }
    },

    dispose() {
      revealTween?.kill();
      revealTween = null;
      points = null;
    },
  };
}
