import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  LineSegments,
  PerspectiveCamera,
  Scene,
  ShaderMaterial,
} from "three";
import gsap from "gsap";
import type { SceneInitContext, SceneModule, SceneUpdateState } from "../engine";
import { snoise3 } from "../shaders/noise";

export interface FlowFieldOptions {
  color?: string;
}

/*
 * "Align what matters": a field of fine light strands. As the section scrolls
 * in they untangle from a turbulent noise field into calm parallel streams
 * that pinch through a focal point at the centre, with pulses of light
 * travelling along them. The pointer stirs the strands near it.
 *
 * Drawn straight in clip space (x and y in -1..1), so no camera maths: the
 * strands always span the host and stay sharp at any size.
 */

const vert = /* glsl */ `
  uniform float uTime;
  uniform float uAlign;
  uniform float uReveal;
  uniform float uAspect;
  uniform vec2 uMouse;
  uniform float uStir;
  attribute float aU;   // position along the strand, 0..1
  attribute float aS;   // strand index, 0..1
  varying float vA;
  varying float vHot;

  ${snoise3}

  void main() {
    float x = aU * 2.0 - 1.0;
    float lane = aS * 2.0 - 1.0;
    float r = fract(sin(aS * 91.7) * 4375.85);

    // Aligned: a bundle of streams that narrows through the centre, with a
    // slow shared swell so it never sits dead still.
    float pinch = mix(0.16, 1.0, smoothstep(0.0, 0.95, abs(x)));
    float swell = sin(x * 2.4 - uTime * 0.35 + lane * 0.8) * 0.05
                + sin(x * 5.1 + uTime * 0.5 + r * 6.0) * 0.012;
    float yAligned = lane * 0.92 * pinch + swell * pinch * pinch;

    // Tangled: each strand wanders through a shared noise field.
    vec2 p = vec2(x * 1.4, lane * 1.1);
    float n1 = snoise(vec3(p * 1.2 + r * 2.0, uTime * 0.1));
    float n2 = snoise(vec3(p * 0.5 - 4.0, uTime * 0.07 + r));
    float yChaos = lane * 0.85 + n1 * 0.45 + n2 * 0.35;

    // Strands settle at slightly different moments, so alignment ripples.
    float a = clamp(uAlign * 1.35 - r * 0.35, 0.0, 1.0);
    a = a * a * (3.0 - 2.0 * a);
    float y = mix(yChaos, yAligned, a);

    // Pointer: while it moves, local turbulence pushes strands aside.
    vec2 d = vec2((x - uMouse.x) * uAspect, y - uMouse.y);
    float stir = exp(-dot(d, d) * 9.0) * uStir;
    y += stir * (0.12 * snoise(vec3(x * 7.0, aS * 30.0, uTime * 1.2)) + sign(d.y) * 0.08);

    gl_Position = vec4(x * 1.04, y, 0.0, 1.0);

    // Light pulses travelling left to right at per-strand speeds.
    float speed = 0.05 + 0.09 * r;
    float t = fract(aU * 0.7 - uTime * speed + r * 13.0);
    float pulse = smoothstep(0.88, 1.0, t) * (0.4 + 0.6 * a) * (0.35 + 0.65 * pinch);

    float base = 0.07 + 0.09 * fract(r * 7.13);
    float ends = smoothstep(0.0, 0.18, aU) * smoothstep(1.0, 0.82, aU);
    // Quieter where the bundle converges, behind the headline.
    float focus = 1.0 - (1.0 - pinch) * 0.45 * a;
    vHot = pulse;
    vA = (base * focus + pulse * 0.85 + stir * 0.35) * ends * uReveal;
  }
`;

const frag = /* glsl */ `
  uniform vec3 uCold;
  uniform vec3 uHot;
  varying float vA;
  varying float vHot;
  void main() {
    vec3 col = mix(uCold, uHot, clamp(vHot, 0.0, 1.0));
    gl_FragColor = vec4(col * vA, 1.0);
  }
`;

export function createFlowField(opts: FlowFieldOptions = {}): SceneModule {
  const scene = new Scene();
  // Unused by the clip-space shader, but the engine needs one.
  const camera = new PerspectiveCamera(45, 1, 0.1, 10);

  const time = { value: 0 };
  const align = { value: 0 };
  const reveal = { value: 0 };
  const aspect = { value: 1 };
  const mouse = { value: { x: 0, y: 0 } };
  const stir = { value: 0 };
  const last = { x: 0, y: 0 };
  const pointer = { x: 0, y: 0 };
  let revealTween: gsap.core.Tween | null = null;

  return {
    id: "flowField",
    scene,
    camera,
    clearColor: "#030207",
    depth: false,
    post: {
      bloom: { intensity: 0.9, threshold: 0.12, smoothing: 0.6, radius: 0.7 },
      vignette: { offset: 0.35, darkness: 0.5 },
    },

    init({ quality }: SceneInitContext) {
      const STRANDS = Math.round(170 * Math.max(0.55, quality.density));
      const POINTS = 180;
      const SEGS = POINTS - 1;

      const count = STRANDS * POINTS;
      const pos = new Float32Array(count * 3); // unused by the shader; keeps three happy
      const u = new Float32Array(count);
      const s = new Float32Array(count);
      for (let j = 0; j < STRANDS; j++) {
        for (let i = 0; i < POINTS; i++) {
          const k = j * POINTS + i;
          u[k] = i / SEGS;
          s[k] = (j + 0.5) / STRANDS;
        }
      }
      const index = new Uint32Array(STRANDS * SEGS * 2);
      let w = 0;
      for (let j = 0; j < STRANDS; j++) {
        for (let i = 0; i < SEGS; i++) {
          index[w++] = j * POINTS + i;
          index[w++] = j * POINTS + i + 1;
        }
      }

      const geo = new BufferGeometry();
      geo.setAttribute("position", new BufferAttribute(pos, 3));
      geo.setAttribute("aU", new BufferAttribute(u, 1));
      geo.setAttribute("aS", new BufferAttribute(s, 1));
      geo.setIndex(new BufferAttribute(index, 1));

      const lines = new LineSegments(
        geo,
        new ShaderMaterial({
          uniforms: {
            uTime: time,
            uAlign: align,
            uReveal: reveal,
            uAspect: aspect,
            uMouse: mouse,
            uStir: stir,
            uCold: { value: new Color("#6d5ab0") },
            uHot: { value: new Color(opts.color ?? "#D9C4FF") },
          },
          vertexShader: vert,
          fragmentShader: frag,
          blending: AdditiveBlending,
          depthWrite: false,
          depthTest: false,
          transparent: true,
        }),
      );
      lines.frustumCulled = false;
      scene.add(lines);

      revealTween = gsap.to(reveal, { value: 1, duration: 1.8, ease: "power2.out", delay: 0.1 });
    },

    resize(w, h) {
      aspect.value = w / Math.max(h, 1);
    },

    update(dt, state: SceneUpdateState) {
      time.value = state.time;

      // Tangled while entering, aligned by the time the section is centred.
      const target = gsap.utils.clamp(0, 1, (state.progress - 0.12) / 0.33);
      align.value += (target - align.value) * (1 - Math.exp(-dt * 2.2));

      const k = 1 - Math.exp(-dt * 4);
      pointer.x += (state.mouse.x - pointer.x) * k;
      pointer.y += (state.mouse.y - pointer.y) * k;
      mouse.value.x = pointer.x / 1.04;
      mouse.value.y = pointer.y;

      // Stir follows pointer speed and fades once it stops, so a resting
      // cursor never leaves a permanent knot in the streams.
      const speed = Math.hypot(state.mouse.x - last.x, state.mouse.y - last.y) / Math.max(dt, 1e-3);
      last.x = state.mouse.x;
      last.y = state.mouse.y;
      const want = Math.min(1, speed * 0.6);
      stir.value += (want - stir.value) * (1 - Math.exp(-dt * (want > stir.value ? 8 : 1.2)));
    },

    dispose() {
      revealTween?.kill();
      revealTween = null;
    },
  };
}
