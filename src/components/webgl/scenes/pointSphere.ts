import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  Vector2,
} from "three";
import gsap from "gsap";
import type { SceneInitContext, SceneModule, SceneUpdateState } from "../engine";
import { sphereFrag, sphereVert } from "../shaders/sphere";

export interface PointSphereOptions {
  color?: string;
}

const BASE_COUNT = 24000;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

/** Fibonacci-distributed points on a sphere, noise breathing, additive on black. */
export function createPointSphere(opts: PointSphereOptions = {}): SceneModule {
  const scene = new Scene();
  const camera = new PerspectiveCamera(40, 1, 0.1, 50);
  camera.position.set(0, 0, 9);

  const uniforms = {
    uTime: { value: 0 },
    uMouse: { value: new Vector2(0, 0) },
    uScroll: { value: 0 },
    uReveal: { value: 0 },
    uColor: { value: new Color(opts.color ?? "#00ffc2") },
    uPixelRatio: { value: 1 },
    uSize: { value: 2.4 },
    uEnergy: { value: 0 },
  };

  const mouse = new Vector2(0, 0);
  const prevMouse = new Vector2(0, 0);
  // Spin with inertia: fast pointer moves fling the sphere, then it coasts.
  const spin = { x: 0, y: 0 };
  let energy = 0;
  let halfH = 3.28; // world half-height at z = 0 (camera z 9, fov 40)
  let aspect = 1;
  let points: Points | null = null;
  let revealTween: gsap.core.Tween | null = null;

  return {
    id: "pointSphere",
    scene,
    camera,
    clearColor: 0x000000,
    post: {
      bloom: { intensity: 0.9, threshold: 0.05, smoothing: 0.4, radius: 0.7 },
      vignette: { offset: 0.3, darkness: 0.6 },
    },

    init({ quality }: SceneInitContext) {
      const count = Math.round(BASE_COUNT * quality.density);
      const pos = new Float32Array(count * 3);
      const seed = new Float32Array(count);
      for (let i = 0; i < count; i++) {
        const y = 1 - (i / (count - 1)) * 2;
        const r = Math.sqrt(1 - y * y);
        const t = GOLDEN_ANGLE * i;
        pos[i * 3] = Math.cos(t) * r;
        pos[i * 3 + 1] = y;
        pos[i * 3 + 2] = Math.sin(t) * r;
        seed[i] = Math.random();
      }
      const geo = new BufferGeometry();
      geo.setAttribute("position", new BufferAttribute(pos, 3));
      geo.setAttribute("aSeed", new BufferAttribute(seed, 1));

      const mat = new ShaderMaterial({
        uniforms,
        vertexShader: sphereVert,
        fragmentShader: sphereFrag,
        transparent: true,
        depthWrite: false,
        depthTest: false,
        blending: AdditiveBlending,
      });
      points = new Points(geo, mat);
      points.frustumCulled = false;
      scene.add(points);

      revealTween = gsap.to(uniforms.uReveal, {
        value: 1,
        duration: 2.2,
        ease: "power2.out",
        delay: 0.1,
      });
    },

    resize(w, h, dpr) {
      uniforms.uPixelRatio.value = dpr;
      uniforms.uSize.value = Math.min(3.2, Math.max(1.6, (2.4 * h) / 900));
      aspect = w / h;
      camera.position.z = aspect < 1 ? 9 + (1 - aspect) * 6 : 9;
      halfH = camera.position.z * Math.tan((camera.fov * Math.PI) / 360);
    },

    update(dt, state: SceneUpdateState) {
      uniforms.uTime.value = state.time;
      uniforms.uScroll.value = state.progress;

      const k = 1 - Math.exp(-dt * 8);
      mouse.x += (state.mouse.x - mouse.x) * k;
      mouse.y += (state.mouse.y - mouse.y) * k;
      // Cursor in world units on the z = 0 plane, so the bulge sits under it.
      uniforms.uMouse.value.set(mouse.x * halfH * aspect, mouse.y * halfH);

      // Pointer speed (NDC units / s) feeds spin and energy.
      const step = Math.max(dt, 1e-3);
      const vx = (mouse.x - prevMouse.x) / step;
      const vy = (mouse.y - prevMouse.y) / step;
      prevMouse.copy(mouse);
      spin.y += vx * 0.9 * dt;
      spin.x -= vy * 0.6 * dt;
      const drag = Math.exp(-dt * 1.6);
      spin.y *= drag;
      spin.x *= drag;

      // Energy: high when the cursor is over the sphere or moving fast.
      const near = Math.max(0, 1 - Math.hypot(mouse.x * aspect, mouse.y) / 1.1);
      const target = Math.min(1, near * 0.3 + Math.hypot(vx, vy) * 0.35);
      energy += (target - energy) * (1 - Math.exp(-dt * (target > energy ? 6 : 1.5)));
      uniforms.uEnergy.value = energy;

      if (points) {
        points.rotation.y += dt * 0.08 + spin.y;
        points.rotation.x += spin.x;
        // Lean towards the pointer, relaxing back towards the scroll tilt.
        const tiltX = -mouse.y * 0.45 + (state.progress - 0.5) * 0.5;
        points.rotation.x += (tiltX - points.rotation.x) * (1 - Math.exp(-dt * 2));
        points.rotation.z += (mouse.x * -0.2 - points.rotation.z) * (1 - Math.exp(-dt * 3));
        points.position.x += (mouse.x * 0.35 - points.position.x) * (1 - Math.exp(-dt * 3));
        points.position.y += (mouse.y * 0.25 - points.position.y) * (1 - Math.exp(-dt * 3));
      }
    },

    dispose() {
      revealTween?.kill();
      revealTween = null;
      points = null;
    },
  };
}
