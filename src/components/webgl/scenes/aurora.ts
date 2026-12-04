import {
  AdditiveBlending,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  EdgesGeometry,
  Group,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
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
 * valley lit from behind by moving aurora curtains, a starfield, low mist,
 * and a glowing lattice beam standing in the valley.
 *
 * Everything is procedural (no models or textures). Draw order: sky glow and
 * stars -> aurora curtains -> terrain (depth tested, occludes the sky) ->
 * mist -> beam.
 *
 * BRANDING NOTE: the leaning beam echoes the hero's "/" motif; swap it with
 * the hero centerpiece in the rebrand phase.
 */

const FOG = new Color("#04100c");

/* ----------------------------------------------------------------- terrain */

const terrainVert = /* glsl */ `
  uniform float uTime;
  varying vec3 vWorld;
  varying vec3 vNormal;
  varying float vHeight;

  ${snoise3}

  float fbm(vec2 p) {
    float a = 0.5, s = 0.0;
    for (int i = 0; i < 5; i++) {
      s += a * snoise(vec3(p, 0.0));
      p *= 2.03;
      a *= 0.5;
    }
    return s;
  }

  // Height: a soft valley along the view axis, rising into ridges at the sides
  // and far back, with smaller rolling dunes on the valley floor.
  float heightAt(vec2 xz) {
    float side = smoothstep(2.0, 18.0, abs(xz.x));
    float far = smoothstep(-6.0, -40.0, xz.y);
    float ridge = fbm(xz * 0.05 + vec2(3.1, 1.7));
    float mountains = (0.6 + ridge) * (side * 5.5 + far * 7.0) * (0.55 + 0.45 * far);
    float dunes = fbm(xz * 0.22 + vec2(0.0, uTime * 0.01)) * 0.55;
    return mountains + dunes;
  }

  void main() {
    vec3 p = position;            // plane in XZ (rotated on the CPU)
    float h = heightAt(p.xz);
    float e = 0.35;
    float hx = heightAt(p.xz + vec2(e, 0.0));
    float hz = heightAt(p.xz + vec2(0.0, e));
    vNormal = normalize(vec3(h - hx, e, h - hz));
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
  varying float vHeight;

  ${snoise3}

  void main() {
    vec3 n = normalize(vNormal);
    // Back light from the aurora (behind and above), plus a dim cool fill.
    vec3 L = normalize(vec3(0.0, 0.55, -1.0));
    float back = clamp(dot(n, L), 0.0, 1.0);
    float rim = pow(1.0 - clamp(n.y, 0.0, 1.0), 2.0);
    float fill = 0.22 + 0.3 * clamp(n.y, 0.0, 1.0);

    // Flowing streaks on slopes, like light catching wind-carved rock.
    float flow = snoise(vec3(vWorld.xz * vec2(0.35, 0.9), uTime * 0.05));
    float streak = smoothstep(0.3, 0.9, flow) * 0.45;

    // Aurora pulse travelling across the land.
    float pulse = 0.75 + 0.25 * sin(vWorld.x * 0.15 + uTime * 0.6);

    vec3 base = vec3(0.05, 0.16, 0.11);
    vec3 col = base * fill
             + uGlow * (back * 0.55 + rim * 0.35 + streak) * pulse * (0.4 + 0.6 * smoothstep(0.0, 6.0, vHeight));

    // Exponential distance fog towards the night haze.
    float dist = length(vWorld - cameraPosition);
    float fog = 1.0 - exp(-pow(dist * 0.028, 1.6));
    col = mix(col, uFog, fog);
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
    float rays = snoise(vec3(vUv.x * 38.0 + uSeed * 10.0, vUv.y * 0.6, uTime * 0.18));
    rays = pow(0.5 + 0.5 * rays, 3.0);
    float bands = 0.5 + 0.5 * snoise(vec3(vUv.x * 4.0 - uTime * 0.06, uSeed, uTime * 0.05));
    // Bright, sharp lower edge fading up into the sky.
    float lower = smoothstep(0.0, 0.08, vUv.y);
    float upper = pow(1.0 - vUv.y, 1.6);
    float ends = smoothstep(0.0, 0.18, vUv.x) * smoothstep(1.0, 0.82, vUv.x);
    float a = (0.35 + 1.2 * rays) * bands * lower * upper * ends * uIntensity;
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
    float h = exp(-pow((vUv.y - 0.32) * 3.2, 2.0));
    float c = exp(-pow((vUv.x - 0.5) * 2.2, 2.0));
    gl_FragColor = vec4(uGlow * h * (0.25 + 0.75 * c) * 0.22 * uReveal, 1.0);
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

export function createAurora(opts: AuroraOptions = {}): SceneModule {
  const scene = new Scene();
  const camera = new PerspectiveCamera(42, 1, 0.1, 200);
  const CAM = { x: 0, y: 2.6, z: 14 };
  const LOOK = { x: 0, y: 3.2, z: -20 };
  camera.position.set(CAM.x, CAM.y, CAM.z);
  camera.lookAt(LOOK.x, LOOK.y, LOOK.z);

  const accent = new Color(opts.color ?? "#00ffc2");
  const glow = new Color("#1fd38f");
  const time = { value: 0 };
  const reveal = { value: 0 };
  const pixelRatio = { value: 1 };
  const curtainMats: ShaderMaterial[] = [];
  const pointer = { x: 0, y: 0 };
  const beamPivot = new Group();
  const beamSpin = new Group();
  beamPivot.add(beamSpin);
  let revealTween: gsap.core.Timeline | null = null;
  let beamLine: LineBasicMaterial | null = null;
  let beamFill: MeshBasicMaterial | null = null;

  return {
    id: "aurora",
    scene,
    camera,
    clearColor: FOG,
    depth: true,
    post: {
      bloom: { intensity: 1.1, threshold: 0.12, smoothing: 0.5, radius: 0.75 },
      vignette: { offset: 0.25, darkness: 0.75 },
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
            uColorA: { value: new Color("#38ffb4") },
            uColorB: { value: new Color("#0a7f62") },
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

      // Beam: translucent glowing prism with bright edges.
      const box = new BoxGeometry(0.75, 6.2, 0.75);
      beamFill = new MeshBasicMaterial({
        color: accent,
        transparent: true,
        opacity: 0,
        blending: AdditiveBlending,
        depthWrite: false,
      });
      beamLine = new LineBasicMaterial({ color: accent, transparent: true, opacity: 0, depthWrite: false });
      const fill = new Mesh(box, beamFill);
      const edges = new LineSegments(new EdgesGeometry(box), beamLine);
      fill.renderOrder = 4;
      edges.renderOrder = 5;
      beamSpin.add(fill, edges);
      beamPivot.position.set(0.2, 3.2, -1.5);
      beamPivot.rotation.set(0.05, 0, -0.42);
      beamPivot.scale.set(1, 0.001, 1);
      scene.add(beamPivot);

      revealTween = gsap
        .timeline({ delay: 0.1 })
        .to(reveal, { value: 1, duration: 2.4, ease: "power2.out" }, 0)
        .to(beamPivot.scale, { y: 1, duration: 1.6, ease: "expo.out" }, 0.6)
        .to(beamLine, { opacity: 1, duration: 0.8 }, 0.6)
        .to(beamFill, { opacity: 0.16, duration: 1.2 }, 0.8);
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

      beamSpin.rotation.y += dt * 0.25;
      beamPivot.position.y = 3.2 + Math.sin(state.time * 0.7) * 0.08;
    },

    dispose() {
      revealTween?.kill();
      revealTween = null;
      beamLine = null;
      beamFill = null;
      curtainMats.length = 0;
    },
  };
}
