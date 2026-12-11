import {
  BufferAttribute,
  BufferGeometry,
  NormalBlending,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
} from "three";
import gsap from "gsap";
import type { SceneInitContext, SceneModule, SceneUpdateState } from "../engine";
import { knotFrag, knotVert } from "../shaders/knot";

export interface PointKnotOptions {
  color?: string;
}

const BASE_COUNT = 62000;
const TWO_PI = Math.PI * 2;

// (p, q) torus knot — p=2, q=3 gives the classic three-lobed woven look.
const P = 2;
const Q = 3;
const R = 1.62; // overall scale of the knot (smaller = shorter / more compact)
const TUBE = 0.34; // tube (ring) thickness

/** Point on the knot's centre curve at parameter u (0..2π·P). */
function centre(u: number, out: Vector3): Vector3 {
  const cu = Math.cos(u);
  const su = Math.sin(u);
  const quOverP = (Q / P) * u;
  const cs = Math.cos(quOverP);
  out.set(R * (2 + cs) * 0.5 * cu, R * (2 + cs) * 0.5 * su, R * Math.sin(quOverP) * 0.5);
  return out;
}

/**
 * Dots scattered over a torus-knot tube, dark on a light page. Slow auto-spin
 * on a tilted axis, with a little pointer parallax — a gyroscope made of points.
 */
export function createPointKnot(opts: PointKnotOptions = {}): SceneModule {
  const scene = new Scene();
  const camera = new PerspectiveCamera(40, 1, 0.1, 50);
  camera.position.set(0, 0, 9);

  // Half-extent of the knot along z, used by the shader for depth fade.
  const extentZ = R * 1.5 + TUBE;

  const uniforms = {
    uTime: { value: 0 },
    uScroll: { value: 0 },
    uReveal: { value: 0 },
    uPixelRatio: { value: 1 },
    uSize: { value: 2.9 },
    uExtentZ: { value: extentZ },
    // Cursor in the knot's world xy, how strongly it scatters, and its reach.
    uMouse: { value: new Vector2(999, 999) },
    uMouseStr: { value: 0 },
    uRadius: { value: 1.4 },
  };

  const mouse = new Vector2(0, 0);
  const prevMouse = new Vector2(0, 0);
  let seenPointer = false;
  let active = 0; // eased 0..1 presence, so the scatter never fires before the first move
  let aspect = 1;
  let camZ = 9;
  const halfFovTan = Math.tan((40 * Math.PI) / 180 / 2);
  let points: Points | null = null;
  let revealTween: gsap.core.Tween | null = null;

  return {
    id: "pointKnot",
    scene,
    camera,
    clearColor: 0xffffff,
    // No bloom on white (it washes the dots out), matching the hero grid scene.
    post: {},

    init({ quality }: SceneInitContext) {
      const count = Math.round(BASE_COUNT * quality.density);
      const pos = new Float32Array(count * 3);
      const nrm = new Float32Array(count * 3);
      const seed = new Float32Array(count);

      const a = new Vector3();
      const b = new Vector3();
      const c = new Vector3();
      const tangent = new Vector3();
      const n1 = new Vector3();
      const n2 = new Vector3();
      const ref = new Vector3();
      const normal = new Vector3();
      const du = 0.01;

      for (let i = 0; i < count; i++) {
        // Even spread along the curve with a little jitter, random angle around the tube.
        const u = (i / count) * TWO_PI * P + (Math.random() - 0.5) * (TWO_PI * P) / count;
        const v = Math.random() * TWO_PI;

        centre(u - du, a);
        centre(u + du, b);
        tangent.subVectors(b, a).normalize();

        // Any stable basis perpendicular to the tangent (flips between rings are
        // invisible in a point scatter).
        ref.set(0, 0, 1);
        if (Math.abs(tangent.z) > 0.9) ref.set(0, 1, 0);
        n1.crossVectors(tangent, ref).normalize();
        n2.crossVectors(tangent, n1).normalize();

        normal
          .copy(n1)
          .multiplyScalar(Math.cos(v))
          .addScaledVector(n2, Math.sin(v));

        centre(u, c).addScaledVector(normal, TUBE);

        pos[i * 3] = c.x;
        pos[i * 3 + 1] = c.y;
        pos[i * 3 + 2] = c.z;
        nrm[i * 3] = normal.x;
        nrm[i * 3 + 1] = normal.y;
        nrm[i * 3 + 2] = normal.z;
        seed[i] = Math.random();
      }

      const geo = new BufferGeometry();
      geo.setAttribute("position", new BufferAttribute(pos, 3));
      geo.setAttribute("aNormal", new BufferAttribute(nrm, 3));
      geo.setAttribute("aSeed", new BufferAttribute(seed, 1));

      const mat = new ShaderMaterial({
        uniforms,
        vertexShader: knotVert,
        fragmentShader: knotFrag,
        transparent: true,
        depthWrite: false,
        depthTest: false,
        blending: NormalBlending,
      });
      points = new Points(geo, mat);
      points.frustumCulled = false;
      // Tilt so the rings read at an angle, like the reference.
      points.rotation.set(0.5, 0.2, 0.35);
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
      uniforms.uSize.value = Math.min(3.6, Math.max(2.0, (2.9 * h) / 900));
      aspect = w / h;
      camera.position.z = aspect < 1 ? 9 + (1 - aspect) * 6 : 9;
      camZ = camera.position.z;
    },

    update(dt, state: SceneUpdateState) {
      uniforms.uTime.value = state.time;
      uniforms.uScroll.value = state.progress;

      // Ignore the (0,0) default until the pointer actually moves, so the knot
      // is not born scattered at its centre.
      if (state.mouse.x !== prevMouse.x || state.mouse.y !== prevMouse.y) {
        seenPointer = true;
        prevMouse.copy(state.mouse);
      }

      const k = 1 - Math.exp(-dt * 4);
      mouse.x += (state.mouse.x - mouse.x) * k;
      mouse.y += (state.mouse.y - mouse.y) * k;
      active += ((seenPointer ? 1 : 0) - active) * (1 - Math.exp(-dt * 5));

      // Map the normalised cursor into the knot's world xy at the z=0 plane.
      const halfH = halfFovTan * camZ;
      uniforms.uMouse.value.set(mouse.x * halfH * aspect, mouse.y * halfH);
      uniforms.uMouseStr.value = active;

      if (points) {
        points.rotation.y += dt * 0.12 + mouse.x * dt * 0.25;
        points.rotation.x = 0.5 - mouse.y * 0.2;
      }
    },

    dispose() {
      revealTween?.kill();
      revealTween = null;
      points = null;
    },
  };
}
