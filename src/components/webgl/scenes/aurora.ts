import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  Scene,
  ShaderMaterial,
} from "three";
import gsap from "gsap";
import type { SceneInitContext, SceneModule, SceneUpdateState } from "../engine";
import { snoise3 } from "../shaders/noise";

export interface AuroraOptions {
  color?: string;
}

/*
 * Dark night landscape for the statement section: a procedural mountain
 * valley lit from behind by moving aurora curtains, a starfield and low mist.
 *
 * Everything is procedural (no models or textures). Draw order: sky glow and
 * stars -> aurora curtains -> terrain (depth tested, occludes the sky) ->
 * mist.
 */

const FOG = new Color("#0b0714");

/* ----------------------------------------------------------------- terrain */

const terrainVert = /* glsl */ `
  uniform float uTime;
  varying vec3 vWorld;
  varying vec3 vNormal;
  varying vec2 vLocal;
  varying float vHeight;

  ${snoise3}

  // Ridged fbm: sharp crests and eroded gullies, like real mountain rock.
  float ridged(vec2 p) {
    float a = 0.5, s = 0.0;
    for (int i = 0; i < 5; i++) {
      float n = 1.0 - abs(snoise(vec3(p, 0.0)));
      s += a * n * n;
      p = p * 2.07 + vec2(1.7, 9.2);
      a *= 0.5;
    }
    return s;
  }

  // Height: a broad valley along the view axis, rising into ridged ranges at
  // the sides and far back, with rolling rocky ground on the valley floor.
  float heightAt(vec2 xz) {
    float side = smoothstep(3.0, 20.0, abs(xz.x));
    float far = smoothstep(-4.0, -42.0, xz.y);
    float range = ridged(xz * 0.045 + vec2(3.1, 1.7));
    float mountains = pow(range, 1.3) * (side * 8.0 + far * 10.0) * (0.5 + 0.5 * far);
    float ground = ridged(xz * 0.14 + vec2(7.3, 0.0)) * 1.1;
    return mountains + ground;
  }

  void main() {
    vec3 p = position;            // plane in XZ (rotated on the CPU)
    float h = heightAt(p.xz);
    float e = 0.3;
    float hx = heightAt(p.xz + vec2(e, 0.0));
    float hz = heightAt(p.xz + vec2(0.0, e));
    vNormal = normalize(vec3(h - hx, e, h - hz));
    vLocal = p.xz;
    p.y += h;
    vHeight = h;
    vec4 world = modelMatrix * vec4(p, 1.0);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const terrainFrag = /* glsl */ `
  uniform vec3 uFog;
  uniform vec3 uGlow;
  uniform float uTime;
  uniform float uReveal;
  varying vec3 vWorld;
  varying vec3 vNormal;
  varying vec2 vLocal;
  varying float vHeight;

  ${snoise3}

  // Fine rock detail, evaluated per pixel for crisp normals.
  float detail(vec2 p) {
    float a = 0.5, s = 0.0;
    for (int i = 0; i < 4; i++) {
      float n = 1.0 - abs(snoise(vec3(p, 3.3)));
      s += a * n * n;
      p = p * 2.13 + vec2(4.1, 2.9);
      a *= 0.5;
    }
    return s;
  }

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
  }

  void main() {
    float dist = length(vWorld - cameraPosition);
    // Detail fades with distance so far ranges stay calm (no shimmer).
    float near = 1.0 - smoothstep(18.0, 70.0, dist);

    vec2 q = vLocal * 0.45;
    float e = 0.04;
    float d0 = detail(q);
    float dx = detail(q + vec2(e, 0.0)) - d0;
    float dz = detail(q + vec2(0.0, e)) - d0;
    vec3 n = normalize(normalize(vNormal) + vec3(-dx, 0.0, -dz) * (2.4 * near + 0.6));

    // Moonlight from above-front, aurora light from behind, soft sky ambient.
    vec3 moon = normalize(vec3(-0.35, 0.75, 0.55));
    vec3 aur = normalize(vec3(0.0, 0.45, -1.0));
    float diff = clamp(dot(n, moon), 0.0, 1.0);
    float back = pow(clamp(dot(n, aur), 0.0, 1.0), 1.5);
    float amb = 0.18 + 0.22 * clamp(n.y, 0.0, 1.0);

    // Rock albedo: crevices dark, crests and flats lighter.
    float cavity = smoothstep(0.05, 0.45, d0);
    float lum = ((amb + diff * 0.6) * (0.4 + 0.6 * cavity) + back * 0.3) * 0.62;
    // Foreground falls into shadow, mid-ground carries the light.
    lum *= 0.45 + 0.55 * smoothstep(6.0, 22.0, dist);

    // Meandering wet channels on the valley floor catch the sky.
    float ch = abs(snoise(vec3(vLocal * vec2(0.06, 0.035), 5.0)));
    float river = (1.0 - smoothstep(0.015, 0.05, ch)) * (1.0 - smoothstep(0.5, 3.0, vHeight));
    lum += river * 0.18;

    // Night-vision grade: luminance onto a muted green ramp.
    vec3 dark = vec3(0.01, 0.035, 0.028);
    vec3 mid = vec3(0.12, 0.30, 0.24);
    vec3 hi = vec3(0.55, 0.82, 0.70);
    vec3 col = lum < 0.5 ? mix(dark, mid, lum * 2.0) : mix(mid, hi, (lum - 0.5) * 2.0);
    // Aurora tint on surfaces facing it.
    col += uGlow * back * 0.12;

    // Distance haze, lighter and greener than before so the ranges read.
    float fog = 1.0 - exp(-pow(dist * 0.02, 1.5));
    col = mix(col, uFog, fog);

    // Sensor grain.
    col += (hash(gl_FragCoord.xy + fract(uTime * 7.0) * 100.0) - 0.5) * 0.045;
    gl_FragColor = vec4(col * uReveal, 1.0);
  }
`;

/* ------------------------------------------------------------------ aurora */

const auroraVert = /* glsl */ `
  uniform float uTime;
  uniform float uSeed;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 p = position;
    // Curtain folds: bend in depth along its length and sway slowly.
    p.z += sin(p.x * 0.12 + uSeed * 6.0 + uTime * 0.15) * 4.0
         + sin(p.x * 0.31 - uTime * 0.22 + uSeed) * 1.5;
    p.x += sin(uv.y * 2.0 + uTime * 0.3 + uSeed) * 0.6;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const auroraFrag = /* glsl */ `
  uniform float uTime;
  uniform float uSeed;
  uniform float uIntensity;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  varying vec2 vUv;

  ${snoise3}

  void main() {
    // Vertical rays: high-frequency noise along x, stretched in y.
    float rays = snoise(vec3(vUv.x * 16.0 + uSeed * 10.0, vUv.y * 0.5, uTime * 0.15));
    rays = pow(0.5 + 0.5 * rays, 2.0);
    // Hazy cloud body so curtains read as glowing mist, not stripes.
    float cloud = 0.5 + 0.5 * snoise(vec3(vUv * vec2(3.0, 2.0) + uSeed * 4.0, uTime * 0.04));
    float bands = 0.5 + 0.5 * snoise(vec3(vUv.x * 4.0 - uTime * 0.06, uSeed, uTime * 0.05));
    // Bright, sharp lower edge fading up into the sky.
    float lower = smoothstep(0.0, 0.08, vUv.y);
    float upper = pow(1.0 - vUv.y, 1.6);
    float ends = smoothstep(0.0, 0.18, vUv.x) * smoothstep(1.0, 0.82, vUv.x);
    float a = (0.3 + 0.55 * rays + 0.6 * cloud) * bands * lower * upper * ends * uIntensity;
    vec3 col = mix(uColorA, uColorB, smoothstep(0.15, 0.9, vUv.y));
    gl_FragColor = vec4(col * a, 1.0);
  }
`;

/* ------------------------------------------------------------- sky + mist */

const glowVert = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const skyFrag = /* glsl */ `
  uniform vec3 uGlow;
  uniform float uReveal;
  varying vec2 vUv;
  void main() {
    // Horizon haze, brightest low and centered.
    float h = exp(-pow((vUv.y - 0.34) * 2.2, 2.0));
    float c = exp(-pow((vUv.x - 0.5) * 2.2, 2.0));
    gl_FragColor = vec4(uGlow * h * (0.35 + 0.65 * c) * 0.16 * uReveal, 1.0);
  }
`;

const mistFrag = /* glsl */ `
  uniform float uTime;
  uniform vec3 uGlow;
  uniform float uReveal;
  varying vec2 vUv;

  ${snoise3}

  void main() {
    float n = snoise(vec3(vUv * vec2(3.0, 1.2) + vec2(uTime * 0.02, 0.0), uTime * 0.04));
    float band = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.45, vUv.y);
    float a = (0.5 + 0.5 * n) * band * 0.12 * uReveal;
    gl_FragColor = vec4(uGlow * a, 1.0);
  }
`;

const starVert = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  attribute float aSeed;
  varying float vA;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = (1.0 + aSeed * 1.6) * uPixelRatio;
    vA = (0.35 + 0.65 * aSeed) * (0.6 + 0.4 * sin(uTime * (0.8 + aSeed * 2.0) + aSeed * 40.0));
    gl_Position = projectionMatrix * mv;
  }
`;

const starFrag = /* glsl */ `
  uniform float uReveal;
  varying float vA;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    gl_FragColor = vec4(vec3(0.75, 1.0, 0.9) * smoothstep(0.5, 0.0, d) * vA * 0.5 * uReveal, 1.0);
  }
`;

/* ------------------------------------------------------------------- scene */

export function createAurora(_opts: AuroraOptions = {}): SceneModule {
  const scene = new Scene();
  const camera = new PerspectiveCamera(42, 1, 0.1, 200);
  const CAM = { x: 0, y: 2.6, z: 14 };
  const LOOK = { x: 0, y: 3.2, z: -20 };
  camera.position.set(CAM.x, CAM.y, CAM.z);
  camera.lookAt(LOOK.x, LOOK.y, LOOK.z);

  const glow = new Color("#C2A4FC");
  const time = { value: 0 };
  const reveal = { value: 0 };
  const pixelRatio = { value: 1 };
  const curtainMats: ShaderMaterial[] = [];
  const pointer = { x: 0, y: 0 };
  let revealTween: gsap.core.Timeline | null = null;

  return {
    id: "aurora",
    scene,
    camera,
    clearColor: FOG,
    depth: true,
    post: {
      bloom: { intensity: 0.7, threshold: 0.35, smoothing: 0.5, radius: 0.75 },
      vignette: { offset: 0.3, darkness: 0.4 },
    },

    init({ quality }: SceneInitContext) {
      // Sky haze (far back, behind everything).
      const sky = new Mesh(
        new PlaneGeometry(260, 90),
        new ShaderMaterial({
          uniforms: { uGlow: { value: glow }, uReveal: reveal },
          vertexShader: glowVert,
          fragmentShader: skyFrag,
          blending: AdditiveBlending,
          depthWrite: false,
          transparent: true,
        }),
      );
      sky.position.set(0, 18, -90);
      sky.renderOrder = 0;
      scene.add(sky);

      // Stars on a far dome above the horizon.
      const STARS = Math.round(900 * Math.max(0.4, quality.density));
      const sp = new Float32Array(STARS * 3);
      const ss = new Float32Array(STARS);
      for (let i = 0; i < STARS; i++) {
        const az = (Math.random() - 0.5) * Math.PI * 0.9;
        const el = 0.05 + Math.random() * 0.6;
        const r = 85;
        sp[i * 3] = Math.sin(az) * Math.cos(el) * r;
        sp[i * 3 + 1] = Math.sin(el) * r;
        sp[i * 3 + 2] = -Math.cos(az) * Math.cos(el) * r;
        ss[i] = Math.random();
      }
      const starGeo = new BufferGeometry();
      starGeo.setAttribute("position", new BufferAttribute(sp, 3));
      starGeo.setAttribute("aSeed", new BufferAttribute(ss, 1));
      const stars = new Points(
        starGeo,
        new ShaderMaterial({
          uniforms: { uTime: time, uPixelRatio: pixelRatio, uReveal: reveal },
          vertexShader: starVert,
          fragmentShader: starFrag,
          blending: AdditiveBlending,
          depthWrite: false,
          transparent: true,
        }),
      );
      stars.renderOrder = 0;
      scene.add(stars);

      // Aurora curtains, layered at different depths and heights.
      const curtains = [
        { x: -14, y: 14, z: -46, w: 70, h: 22, seed: 0.13, k: 1.0 },
        { x: 18, y: 16, z: -58, w: 80, h: 26, seed: 0.57, k: 0.8 },
        { x: 0, y: 19, z: -72, w: 110, h: 30, seed: 0.91, k: 0.6 },
      ];
      for (const c of curtains) {
        const mat = new ShaderMaterial({
          uniforms: {
            uTime: time,
            uSeed: { value: c.seed },
            uIntensity: { value: 0 },
            uColorA: { value: new Color("#D4BFFF") },
            uColorB: { value: new Color("#3a2d6b") },
          },
          vertexShader: auroraVert,
          fragmentShader: auroraFrag,
          blending: AdditiveBlending,
          depthWrite: false,
          transparent: true,
          side: 2,
        });
        mat.userData.k = c.k;
        curtainMats.push(mat);
        const mesh = new Mesh(new PlaneGeometry(c.w, c.h, 96, 8), mat);
        mesh.position.set(c.x, c.y, c.z);
        mesh.renderOrder = 1;
        scene.add(mesh);
      }

      // Terrain.
      const seg = quality.density >= 1 ? 260 : quality.density >= 0.4 ? 180 : 120;
      const tGeo = new PlaneGeometry(120, 110, seg, seg);
      tGeo.rotateX(-Math.PI / 2);
      const terrain = new Mesh(
        tGeo,
        new ShaderMaterial({
          uniforms: { uTime: time, uFog: { value: FOG }, uGlow: { value: glow }, uReveal: reveal },
          vertexShader: terrainVert,
          fragmentShader: terrainFrag,
        }),
      );
      terrain.position.set(0, -1.2, -40);
      terrain.renderOrder = 2;
      scene.add(terrain);

      // Low mist band hugging the valley.
      const mist = new Mesh(
        new PlaneGeometry(90, 10),
        new ShaderMaterial({
          uniforms: { uTime: time, uGlow: { value: glow }, uReveal: reveal },
          vertexShader: glowVert,
          fragmentShader: mistFrag,
          blending: AdditiveBlending,
          depthWrite: false,
          transparent: true,
        }),
      );
      mist.position.set(0, 1.2, -18);
      mist.renderOrder = 3;
      scene.add(mist);

      revealTween = gsap
        .timeline({ delay: 0.1 })
        .to(reveal, { value: 1, duration: 2.4, ease: "power2.out" }, 0);
    },

    resize(w, h, dpr) {
      pixelRatio.value = dpr;
      const aspect = w / Math.max(h, 1);
      camera.position.z = aspect < 1 ? CAM.z + (1 - aspect) * 10 : CAM.z;
    },

    update(dt, state: SceneUpdateState) {
      time.value = state.time;
      for (const m of curtainMats) {
        // Slow breathing in brightness, independent per curtain.
        const k = m.userData.k as number;
        const breathe = 0.75 + 0.25 * Math.sin(state.time * 0.4 + k * 7);
        m.uniforms.uIntensity.value = reveal.value * k * breathe;
      }

      const s = 1 - Math.exp(-dt * 2.5);
      pointer.x += (state.mouse.x - pointer.x) * s;
      pointer.y += (state.mouse.y - pointer.y) * s;
      camera.position.x = CAM.x + pointer.x * 1.2;
      camera.position.y = CAM.y + pointer.y * 0.5 + (state.progress - 0.5) * -0.8;
      camera.lookAt(LOOK.x + pointer.x * 1.5, LOOK.y, LOOK.z);
    },

    dispose() {
      revealTween?.kill();
      revealTween = null;
      curtainMats.length = 0;
    },
  };
}
