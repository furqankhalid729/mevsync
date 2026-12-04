import {
  AdditiveBlending,
  BackSide,
  BufferAttribute,
  BufferGeometry,
  Color,
  FrontSide,
  Group,
  Mesh,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  SphereGeometry,
} from "three";
import gsap from "gsap";
import type { SceneInitContext, SceneModule, SceneUpdateState } from "../engine";
import { snoise3 } from "../shaders/noise";

export interface GlobeOptions {
  color?: string;
}

/*
 * Impact hero: a huge dotted planet. Continents are procedural (noise on the
 * sphere, no map data), drawn as bright dots; oceans are a faint sparse dust.
 * A teal atmosphere wraps the limb, a few pins pulse on land, stars sit far
 * behind. Scroll turns the globe; the pointer tilts it slightly.
 */

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

const dotVert = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uReveal;
  attribute float aSeed;
  varying float vA;
  varying float vLand;
  varying float vFacing;

  ${snoise3}

  float landAt(vec3 n) {
    float l = snoise(n * 1.25) * 0.62
            + snoise(n * 2.8 + 5.1) * 0.28
            + snoise(n * 6.3 + 11.7) * 0.12;
    // Keep the poles mostly ice-free and empty, like a real globe at night.
    l -= smoothstep(0.75, 0.98, abs(n.y)) * 0.4;
    return smoothstep(0.06, 0.12, l);
  }

  void main() {
    vec3 n = normalize(position);
    float land = landAt(n);

    vec4 world = modelMatrix * vec4(position, 1.0);
    vec3 wn = normalize(mat3(modelMatrix) * n);
    float facing = dot(wn, normalize(cameraPosition - world.xyz));

    // Ocean: a sparse, faint dust so the sphere still reads between continents.
    float ocean = step(0.72, aSeed) * 0.13;
    float twinkle = 0.8 + 0.2 * sin(uTime * (1.0 + aSeed * 2.5) + aSeed * 50.0);
    float a = mix(ocean, 0.95 * twinkle, land);
    // Back hemisphere fades out; the limb stays a touch brighter.
    a *= smoothstep(-0.05, 0.3, facing);

    vA = a * uReveal;
    vLand = land;
    vFacing = facing;

    vec4 mv = viewMatrix * world;
    gl_PointSize = (1.3 + land * 1.1) * uPixelRatio * (0.55 + 0.45 * clamp(facing, 0.0, 1.0)) * (5.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`;

const dotFrag = /* glsl */ `
  uniform vec3 uColor;
  varying float vA;
  varying float vLand;
  varying float vFacing;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    // Land dots run from teal at the limb to near-white facing the camera.
    vec3 col = mix(uColor * 0.8, vec3(0.86, 1.0, 0.95), vLand * smoothstep(0.2, 0.9, vFacing) * 0.65);
    gl_FragColor = vec4(col * smoothstep(0.5, 0.15, d) * vA, 1.0);
  }
`;

const shellVert = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

// Outer halo, drawn on the back faces of a slightly larger sphere.
const haloFrag = /* glsl */ `
  uniform vec3 uColor;
  uniform float uReveal;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    float i = pow(clamp(0.62 - dot(vNormal, vView) * -1.0, 0.0, 1.0), 3.2);
    gl_FragColor = vec4(uColor * i * 1.6 * uReveal, 1.0);
  }
`;

// Thin bright rim on the planet's own limb.
const rimFrag = /* glsl */ `
  uniform vec3 uColor;
  uniform float uReveal;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    float f = 1.0 - clamp(dot(vNormal, vView), 0.0, 1.0);
    float rim = pow(f, 4.0) * 1.1 + pow(f, 1.5) * 0.06;
    gl_FragColor = vec4(uColor * rim * uReveal, 1.0);
  }
`;

const pinVert = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uReveal;
  attribute float aSeed;
  varying float vA;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vec3 wn = normalize(world.xyz);
    float facing = dot(wn, normalize(cameraPosition - world.xyz));
    float pulse = 0.5 + 0.5 * sin(uTime * 2.2 + aSeed * 6.28);
    vA = smoothstep(0.05, 0.35, facing) * uReveal;
    vec4 mv = viewMatrix * world;
    gl_PointSize = (7.0 + pulse * 9.0) * uPixelRatio * (8.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`;

const pinFrag = /* glsl */ `
  uniform vec3 uColor;
  varying float vA;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float core = smoothstep(0.18, 0.0, d);
    float ring = smoothstep(0.5, 0.35, d) * smoothstep(0.25, 0.4, d) * 0.6;
    gl_FragColor = vec4(mix(uColor, vec3(1.0), core * 0.6) * (core + ring) * vA, 1.0);
  }
`;

const starVert = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  attribute float aSeed;
  varying float vA;
  void main() {
    vA = (0.25 + 0.75 * aSeed) * (0.6 + 0.4 * sin(uTime * (0.6 + aSeed * 2.0) + aSeed * 40.0));
    gl_PointSize = (0.8 + aSeed * 1.4) * uPixelRatio;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const starFrag = /* glsl */ `
  uniform float uReveal;
  varying float vA;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    gl_FragColor = vec4(vec3(0.8, 1.0, 0.93) * smoothstep(0.5, 0.0, d) * vA * 0.55 * uReveal, 1.0);
  }
`;

// Placeholder pin locations (lat, lon in degrees); they only need to land
// on the procedural continents' side of the globe, not on real cities.
const PINS: [number, number][] = [
  [38, -20],
  [12, 8],
  [-14, 30],
  [46, 40],
  [24, 62],
  [-30, -8],
];

function fromLatLon(lat: number, lon: number, r: number): [number, number, number] {
  const phi = (lat * Math.PI) / 180;
  const theta = (lon * Math.PI) / 180;
  return [r * Math.cos(phi) * Math.sin(theta), r * Math.sin(phi), r * Math.cos(phi) * Math.cos(theta)];
}

export function createGlobe(opts: GlobeOptions = {}): SceneModule {
  const scene = new Scene();
  const camera = new PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 0, 4.1);

  const accent = new Color(opts.color ?? "#00ffc2");
  const time = { value: 0 };
  const reveal = { value: 0 };
  const pixelRatio = { value: 1 };
  const globe = new Group();
  const pointer = { x: 0, y: 0 };
  let spin = 0;
  let revealTween: gsap.core.Tween | null = null;

  const additive = {
    blending: AdditiveBlending,
    depthWrite: false,
    depthTest: false,
    transparent: true,
  } as const;

  return {
    id: "globe",
    scene,
    camera,
    clearColor: 0x000000,
    depth: false,
    post: {
      bloom: { intensity: 1.0, threshold: 0.1, smoothing: 0.5, radius: 0.75 },
      vignette: { offset: 0.35, darkness: 0.45 },
    },

    init({ quality }: SceneInitContext) {
      // Stars far behind, fixed in view (not part of the turning globe).
      const STARS = Math.round(1400 * Math.max(0.4, quality.density));
      const sp = new Float32Array(STARS * 3);
      const ss = new Float32Array(STARS);
      for (let i = 0; i < STARS; i++) {
        sp[i * 3] = (Math.random() - 0.5) * 30;
        sp[i * 3 + 1] = (Math.random() - 0.5) * 30;
        sp[i * 3 + 2] = -8 - Math.random() * 10;
        ss[i] = Math.random();
      }
      const starGeo = new BufferGeometry();
      starGeo.setAttribute("position", new BufferAttribute(sp, 3));
      starGeo.setAttribute("aSeed", new BufferAttribute(ss, 1));
      scene.add(
        new Points(
          starGeo,
          new ShaderMaterial({
            uniforms: { uTime: time, uPixelRatio: pixelRatio, uReveal: reveal },
            vertexShader: starVert,
            fragmentShader: starFrag,
            ...additive,
          }),
        ),
      );

      // Halo behind the planet.
      const halo = new Mesh(
        new SphereGeometry(1.16, 64, 48),
        new ShaderMaterial({
          uniforms: { uColor: { value: accent }, uReveal: reveal },
          vertexShader: shellVert,
          fragmentShader: haloFrag,
          side: BackSide,
          ...additive,
        }),
      );
      scene.add(halo);

      // Dots on a Fibonacci sphere.
      const COUNT = Math.round(42000 * Math.max(0.35, quality.density));
      const pos = new Float32Array(COUNT * 3);
      const seed = new Float32Array(COUNT);
      for (let i = 0; i < COUNT; i++) {
        const y = 1 - (i / (COUNT - 1)) * 2;
        const r = Math.sqrt(1 - y * y);
        const t = GOLDEN_ANGLE * i;
        pos[i * 3] = Math.cos(t) * r;
        pos[i * 3 + 1] = y;
        pos[i * 3 + 2] = Math.sin(t) * r;
        seed[i] = Math.random();
      }
      const dotGeo = new BufferGeometry();
      dotGeo.setAttribute("position", new BufferAttribute(pos, 3));
      dotGeo.setAttribute("aSeed", new BufferAttribute(seed, 1));
      const dots = new Points(
        dotGeo,
        new ShaderMaterial({
          uniforms: { uTime: time, uPixelRatio: pixelRatio, uReveal: reveal, uColor: { value: accent } },
          vertexShader: dotVert,
          fragmentShader: dotFrag,
          ...additive,
        }),
      );
      globe.add(dots);

      // Rim light on the limb.
      globe.add(
        new Mesh(
          new SphereGeometry(1.0, 96, 64),
          new ShaderMaterial({
            uniforms: { uColor: { value: accent }, uReveal: reveal },
            vertexShader: shellVert,
            fragmentShader: rimFrag,
            side: FrontSide,
            ...additive,
          }),
        ),
      );

      // Pulsing pins.
      const pp = new Float32Array(PINS.length * 3);
      const ps = new Float32Array(PINS.length);
      PINS.forEach(([lat, lon], i) => {
        const [x, y, z] = fromLatLon(lat, lon, 1.01);
        pp[i * 3] = x;
        pp[i * 3 + 1] = y;
        pp[i * 3 + 2] = z;
        ps[i] = i / PINS.length;
      });
      const pinGeo = new BufferGeometry();
      pinGeo.setAttribute("position", new BufferAttribute(pp, 3));
      pinGeo.setAttribute("aSeed", new BufferAttribute(ps, 1));
      globe.add(
        new Points(
          pinGeo,
          new ShaderMaterial({
            uniforms: { uTime: time, uPixelRatio: pixelRatio, uReveal: reveal, uColor: { value: accent } },
            vertexShader: pinVert,
            fragmentShader: pinFrag,
            ...additive,
          }),
        ),
      );

      globe.rotation.x = 0.32;
      scene.add(globe);

      revealTween = gsap.to(reveal, { value: 1, duration: 2.2, ease: "power2.out", delay: 0.15 });
    },

    resize(_w, _h, dpr) {
      pixelRatio.value = dpr;
    },

    update(dt, state: SceneUpdateState) {
      time.value = state.time;
      const k = 1 - Math.exp(-dt * 3);
      pointer.x += (state.mouse.x - pointer.x) * k;
      pointer.y += (state.mouse.y - pointer.y) * k;

      // Slow idle spin plus a scroll-driven turn.
      spin += dt * 0.045;
      globe.rotation.y = -0.6 + spin + state.progress * 1.4 + pointer.x * 0.25;
      globe.rotation.x = 0.32 - pointer.y * 0.15;
    },

    dispose() {
      revealTween?.kill();
      revealTween = null;
    },
  };
}
