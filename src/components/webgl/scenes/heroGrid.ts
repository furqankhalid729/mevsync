import {
  AdditiveBlending,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  Group,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  NormalBlending,
  PerspectiveCamera,
  Scene,
  ShaderMaterial,
  Vector2,
} from "three";
import gsap from "gsap";
import type { SceneInitContext, SceneModule, SceneUpdateState } from "../engine";

export interface HeroGridOptions {
  color?: string;
}

/*
 * Light-background hero: a wireframe "room" seen from inside, a grid floor that
 * dips into a funnel under the centerpiece, and a teal lattice beam leaning
 * through the headline. The engine renderer has no depth buffer, so draw order
 * is controlled with renderOrder (room -> floor -> beam fill -> beam lines).
 *
 * BRANDING NOTE: the leaning beam echoes the reference site's "/" logo motif.
 * Swap the centerpiece for our own brand shape in the rebrand phase.
 */

const FLOOR_Y = -2.5;
const FLOOR_SIZE = 26;
const FLOOR_LINES = 48; // lines per direction
const FLOOR_SEGMENTS = 120; // segments per line (smooth curvature)

const floorVert = /* glsl */ `
  uniform float uTime;
  uniform float uReveal;
  uniform vec2 uMouse;
  varying float vFade;

  void main() {
    vec3 p = position;
    float r2 = dot(p.xz, p.xz);
    // Funnel under the beam + a slow ripple travelling outwards.
    float dip = -2.4 * exp(-r2 / 6.0);
    float ripple = sin(sqrt(r2) * 1.1 - uTime * 0.9) * 0.08 * exp(-r2 / 60.0);
    // Pointer pushes a soft bump into the floor.
    float m = exp(-dot(p.xz - uMouse, p.xz - uMouse) / 3.0) * 0.35;
    p.y += (dip + ripple - m) * uReveal;

    // Fade out towards the edges so the grid dissolves into the white page.
    float edge = 1.0 - smoothstep(3.0, ${(FLOOR_SIZE / 2).toFixed(1)}, sqrt(r2));
    float nearCam = 1.0 - smoothstep(1.5, 6.0, p.z);
    vFade = edge * nearCam * uReveal;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const floorFrag = /* glsl */ `
  uniform vec3 uColor;
  varying float vFade;
  void main() {
    gl_FragColor = vec4(uColor, vFade * 0.6);
  }
`;

/** Grid of polylines along X and Z, each subdivided so the funnel bends smoothly. */
function buildFloorGeometry(): BufferGeometry {
  const half = FLOOR_SIZE / 2;
  const step = FLOOR_SIZE / (FLOOR_LINES - 1);
  const seg = FLOOR_SIZE / FLOOR_SEGMENTS;
  const verts: number[] = [];
  for (let i = 0; i < FLOOR_LINES; i++) {
    const c = -half + i * step;
    for (let s = 0; s < FLOOR_SEGMENTS; s++) {
      const a = -half + s * seg;
      const b = a + seg;
      verts.push(a, 0, c, b, 0, c); // along X
      verts.push(c, 0, a, c, 0, b); // along Z
    }
  }
  const geo = new BufferGeometry();
  geo.setAttribute("position", new BufferAttribute(new Float32Array(verts), 3));
  return geo;
}

/** Box edges plus an X across each wall and the ceiling, viewed from inside. */
function buildRoomGeometry(): BufferGeometry {
  const w = 16;
  const h = 9;
  const d = 16;
  const x0 = -w / 2, x1 = w / 2;
  const y0 = FLOOR_Y, y1 = FLOOR_Y + h;
  const z0 = -d, z1 = 6;
  const v = (x: number, y: number, z: number) => [x, y, z];
  const c = {
    a: v(x0, y0, z0), b: v(x1, y0, z0), cc: v(x1, y1, z0), dd: v(x0, y1, z0),
    e: v(x0, y0, z1), f: v(x1, y0, z1), g: v(x1, y1, z1), hh: v(x0, y1, z1),
  };
  const lines: number[][][] = [
    // back wall rectangle + X
    [c.a, c.b], [c.b, c.cc], [c.cc, c.dd], [c.dd, c.a], [c.a, c.cc], [c.b, c.dd],
    // depth edges
    [c.a, c.e], [c.b, c.f], [c.cc, c.g], [c.dd, c.hh],
    // side walls X
    [c.a, c.hh], [c.dd, c.e], [c.b, c.g], [c.cc, c.f],
    // ceiling X
    [c.dd, c.g], [c.cc, c.hh],
  ];
  const geo = new BufferGeometry();
  geo.setAttribute(
    "position",
    new BufferAttribute(new Float32Array(lines.flat(2)), 3),
  );
  return geo;
}

/** Square lattice truss along +Y: 4 rails, a ring per bay and an X on each face. */
function buildTrussGeometry(length: number, width: number, bays: number): BufferGeometry {
  const hw = width / 2;
  const corners: [number, number][] = [[-hw, -hw], [hw, -hw], [hw, hw], [-hw, hw]];
  const bay = length / bays;
  const y0 = -length / 2;
  const verts: number[] = [];
  const push = (x: number, y: number, z: number) => verts.push(x, y, z);
  for (let k = 0; k <= bays; k++) {
    const y = y0 + k * bay;
    for (let i = 0; i < 4; i++) {
      const [ax, az] = corners[i];
      const [bx, bz] = corners[(i + 1) % 4];
      push(ax, y, az); push(bx, y, bz); // ring
      if (k < bays) {
        push(ax, y, az); push(ax, y + bay, az); // rail
        push(ax, y, az); push(bx, y + bay, bz); // diagonal
        push(bx, y, bz); push(ax, y + bay, az); // counter-diagonal
      }
    }
  }
  const geo = new BufferGeometry();
  geo.setAttribute("position", new BufferAttribute(new Float32Array(verts), 3));
  return geo;
}

export function createHeroGrid(opts: HeroGridOptions = {}): SceneModule {
  const scene = new Scene();
  const camera = new PerspectiveCamera(48, 1, 0.1, 100);
  const baseCam = { x: 0, y: 0.6, z: 9.5 };
  camera.position.set(baseCam.x, baseCam.y, baseCam.z);
  camera.lookAt(0, 0.4, 0);

  const accent = new Color(opts.color ?? "#00ffc2");
  const reveal = { value: 0 };
  const floorUniforms = {
    uTime: { value: 0 },
    uReveal: reveal,
    uMouse: { value: new Vector2(999, 999) },
    uColor: { value: new Color("#c4c9d1") },
  };

  const beamPivot = new Group(); // leans the beam
  const beamSpin = new Group(); // spins it around its own axis
  beamPivot.add(beamSpin);

  let roomMat: LineBasicMaterial | null = null;
  let beamLineMat: LineBasicMaterial | null = null;
  let beamFillMat: MeshBasicMaterial | null = null;
  let revealTween: gsap.core.Timeline | null = null;
  const pointer = { x: 0, y: 0 };
  const floorMouse = floorUniforms.uMouse.value;

  return {
    id: "heroGrid",
    scene,
    camera,
    clearColor: 0xffffff,
    // No bloom on white (it washes the lines out); a very light vignette only.
    post: { vignette: { offset: 0.45, darkness: 0.12 } },

    init({ tier }: SceneInitContext) {
      // Room
      roomMat = new LineBasicMaterial({
        color: "#cdd1d8",
        transparent: true,
        opacity: 0,
        depthTest: false,
        depthWrite: false,
      });
      const room = new LineSegments(buildRoomGeometry(), roomMat);
      room.renderOrder = 0;
      scene.add(room);

      // Floor (fewer lines on the low tier)
      const floor = new LineSegments(
        buildFloorGeometry(),
        new ShaderMaterial({
          uniforms: floorUniforms,
          vertexShader: floorVert,
          fragmentShader: floorFrag,
          transparent: true,
          depthTest: false,
          depthWrite: false,
          blending: NormalBlending,
        }),
      );
      floor.position.y = FLOOR_Y;
      floor.renderOrder = 1;
      scene.add(floor);

      // Beam: translucent fill + lattice lines
      const LENGTH = 4.3;
      const WIDTH = 0.4;
      beamFillMat = new MeshBasicMaterial({
        color: accent,
        transparent: true,
        opacity: 0,
        depthTest: false,
        depthWrite: false,
        blending: tier === "low" ? NormalBlending : AdditiveBlending,
      });
      const fill = new Mesh(new BoxGeometry(WIDTH, LENGTH, WIDTH), beamFillMat);
      fill.renderOrder = 2;
      beamLineMat = new LineBasicMaterial({
        color: accent.clone().multiplyScalar(0.72),
        transparent: true,
        opacity: 0,
        depthTest: false,
        depthWrite: false,
      });
      const lattice = new LineSegments(buildTrussGeometry(LENGTH, WIDTH, 13), beamLineMat);
      lattice.renderOrder = 3;
      beamSpin.add(fill, lattice);
      beamPivot.position.set(0.1, 0.55, 0.6);
      beamPivot.rotation.set(0.12, 0, -0.36); // lean like a forward slash
      beamPivot.scale.set(1, 0.001, 1);
      scene.add(beamPivot);

      // Reveal: room + floor fade in, then the beam grows out of the funnel.
      revealTween = gsap
        .timeline({ delay: 0.15 })
        .to(reveal, { value: 1, duration: 2.2, ease: "power3.out" }, 0)
        .to(roomMat, { opacity: 0.9, duration: 1.6, ease: "power2.out" }, 0)
        .to(beamPivot.scale, { y: 1, duration: 1.6, ease: "expo.out" }, 0.45)
        .to(beamLineMat, { opacity: 1, duration: 0.8, ease: "power2.out" }, 0.45)
        .to(beamFillMat, { opacity: 0.2, duration: 1.2, ease: "power2.out" }, 0.6);
    },

    resize(w, h) {
      // Pull back on portrait screens so the room and beam stay framed.
      const aspect = w / Math.max(h, 1);
      baseCam.z = aspect < 1 ? 9.5 + (1 - aspect) * 7 : 9.5;
    },

    update(dt, state: SceneUpdateState) {
      floorUniforms.uTime.value = state.time;

      // Frame-rate independent smoothing of the pointer.
      const k = 1 - Math.exp(-dt * 3);
      pointer.x += (state.mouse.x - pointer.x) * k;
      pointer.y += (state.mouse.y - pointer.y) * k;

      // Camera parallax + a little drift down as the hero scrolls away.
      const scroll = Math.min(state.scroll, 1.5);
      camera.position.x = baseCam.x + pointer.x * 0.7;
      camera.position.y = baseCam.y + pointer.y * 0.35 - scroll * 0.6;
      camera.position.z = baseCam.z + scroll * 1.2;
      camera.lookAt(0, 0.4 - scroll * 0.3, 0);

      // Beam spins slowly; scroll and pointer add a bit of extra turn.
      beamSpin.rotation.y += dt * 0.35;
      beamPivot.rotation.z = -0.36 + pointer.x * 0.06 - scroll * 0.15;
      beamPivot.position.y = 0.55 + Math.sin(state.time * 0.8) * 0.06;

      // Pointer -> floor coordinates (rough mapping is enough for a soft bump).
      floorMouse.x = pointer.x * 6;
      floorMouse.y = -pointer.y * 4 + 1;
    },

    dispose() {
      revealTween?.kill();
      revealTween = null;
      roomMat = null;
      beamLineMat = null;
      beamFillMat = null;
    },
  };
}
