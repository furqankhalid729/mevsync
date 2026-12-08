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
 * Light-background hero: a large wireframe room seen from inside, a grid floor
 * that reads as a flat oval band just under the headline and dips into a funnel,
 * and a teal lattice beam leaning through the headline with its foot in the
 * funnel. The engine renderer has no depth buffer, so draw order is controlled
 * with renderOrder (room -> floor -> beam fill -> beam lines).
 *
 * Framing (fov 40, camera (0,1.6,11) looking at (0,0.9,0)) is tuned so that in
 * the hero canvas (copy box + 200px) the beam spans NDC y ~ +0.67..-0.2 around
 * the headline and the floor band sits at NDC y ~ +0.1..-0.3, matching the
 * reference proportions.
 *
 * BRANDING NOTE: the leaning beam echoes the reference site's "/" logo motif.
 * Swap the centerpiece for our own brand shape in the rebrand phase.
 */

const FLOOR_Y = 0.1;
const GRID_STEP = 0.34;
const FLOOR_X = 15; // half-width
const FLOOR_Z_NEAR = 6;
const FLOOR_Z_FAR = -26;

const CAM = { x: 0, y: 1.6, z: 11 };
const LOOK = { x: 0, y: 0.9, z: 0 };

const HIST = 48; // pull samples kept for the travelling wave
const HIST_DT = 1 / 40; // seconds between samples
const WAVE_SPEED = 7; // world units per second

const floorVert = /* glsl */ `
  #define HIST ${HIST}
  uniform float uTime;
  uniform float uReveal;
  uniform vec2 uMouse;
  uniform float uHist[HIST];
  varying float vFade;

  // Centre pull as it was "delay" seconds ago (linear between samples).
  float pullAt(float delay) {
    float f = clamp(delay / ${HIST_DT.toFixed(5)}, 0.0, float(HIST - 1) - 0.001);
    int i = int(floor(f));
    return mix(uHist[i], uHist[i + 1], fract(f));
  }

  void main() {
    vec3 p = position;
    float r = length(p.xz);
    float r2 = r * r;
    // Cloth held from the centre: a soft cone that sags under the beam.
    float hang = exp(-r2 / 3.2) * 0.75 + exp(-r / 3.5) * 0.25;
    float dip = -0.85 * hang;
    // The hand at the centre moves up/down (uHist[0] = now); every ring of
    // cloth repeats that motion a little later, so ripples run outwards.
    float pull = pullAt(r / ${WAVE_SPEED.toFixed(1)});
    float carry = exp(-r / 6.0) * (0.55 + 0.45 * hang);
    // A faint idle breathing so the cloth never looks frozen.
    float idle = sin(r * 1.1 - uTime * 1.2) * 0.025 * exp(-r2 / 50.0);
    // Pointer still presses a soft dent where it hovers.
    float m = exp(-dot(p.xz - uMouse, p.xz - uMouse) / 4.0) * 0.12;
    p.y += (dip + pull * carry + idle - m) * uReveal;

    // Oval fade: wide and deep, centered a little behind the funnel, plus a
    // hard fade before the floor reaches the strip under the copy.
    float oval = length(vec2(p.x / 5.4, (p.z + 4.0) / 10.0));
    float edge = 1.0 - smoothstep(0.35, 1.0, oval);
    float nearCam = 1.0 - smoothstep(0.8, 3.0, p.z);
    vFade = edge * nearCam * uReveal;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const floorFrag = /* glsl */ `
  uniform vec3 uColor;
  varying float vFade;
  void main() {
    gl_FragColor = vec4(uColor, vFade * 0.5);
  }
`;

/** Room lines fade out as they approach the floor, like they sink into haze. */
const roomVert = /* glsl */ `
  uniform float uFloorY;
  varying float vFade;
  void main() {
    vFade = smoothstep(uFloorY - 0.5, uFloorY + 3.5, position.y);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const roomFrag = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vFade;
  void main() {
    gl_FragColor = vec4(uColor, vFade * uOpacity);
  }
`;

/** Grid of polylines along X and Z, subdivided so the funnel bends smoothly. */
function buildFloorGeometry(): BufferGeometry {
  const verts: number[] = [];
  for (let z = FLOOR_Z_FAR; z <= FLOOR_Z_NEAR + 1e-6; z += GRID_STEP) {
    for (let x = -FLOOR_X; x < FLOOR_X - 1e-6; x += GRID_STEP) {
      verts.push(x, 0, z, x + GRID_STEP, 0, z); // line along X
    }
  }
  for (let x = -FLOOR_X; x <= FLOOR_X + 1e-6; x += GRID_STEP) {
    for (let z = FLOOR_Z_FAR; z < FLOOR_Z_NEAR - 1e-6; z += GRID_STEP) {
      verts.push(x, 0, z, x, 0, z + GRID_STEP); // line along Z
    }
  }
  const geo = new BufferGeometry();
  geo.setAttribute("position", new BufferAttribute(new Float32Array(verts), 3));
  return geo;
}

/**
 * Hall seen from inside, built as a clean Warren truss on every face: each
 * panel of the back wall, side walls and ceiling carries exactly one diagonal,
 * alternating direction, so every face reads as a row of proper triangles and
 * the whole thing reads as one coherent 3D space.
 * Lines are subdivided so the per-vertex height fade is smooth.
 */
function buildRoomGeometry(): BufferGeometry {
  const W = 8.6; // back wall half-width (~87% of the canvas width)
  const top = FLOOR_Y + 6.3; // top edge sits just above the nav
  const back = -8;
  const front = 10;
  const y0 = FLOOR_Y;
  const verts: number[] = [];
  const line = (a: number[], b: number[], seg = 24) => {
    for (let i = 0; i < seg; i++) {
      for (const t of [i / seg, (i + 1) / seg]) {
        verts.push(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t);
      }
    }
  };

  // Back wall: 4 panels, alternating diagonals -> triangles /\/\.
  const PANELS = 4;
  const panel = (2 * W) / PANELS;
  for (let i = 0; i <= PANELS; i++) line([-W + i * panel, y0, back], [-W + i * panel, top, back]);
  line([-W, top, back], [W, top, back]);
  for (let i = 0; i < PANELS; i++) {
    const x = -W + i * panel;
    if (i % 2 === 0) line([x, y0, back], [x + panel, top, back]);
    else line([x, top, back], [x + panel, y0, back]);
  }

  // Side walls: bays along the depth, mirrored so the triangles meet the back
  // wall's pattern at the corners.
  const BAYS = 3;
  const bay = (front - back) / BAYS;
  for (const [side, x] of [[0, -W], [1, W]] as const) {
    line([x, top, back], [x, top, front]);
    for (let i = 0; i < BAYS; i++) {
      const z = back + i * bay;
      line([x, y0, z + bay], [x, top, z + bay]);
      if ((i + side) % 2 === 0) line([x, top, z], [x, y0, z + bay]);
      else line([x, y0, z], [x, top, z + bay]);
    }
  }

  // Ceiling: grid of panel x bay cells, one diagonal per cell in a
  // checkerboard so neighbouring triangles share edges.
  for (let i = 1; i < PANELS; i++) line([-W + i * panel, top, back], [-W + i * panel, top, front]);
  for (let j = 1; j < BAYS; j++) line([-W, top, back + j * bay], [W, top, back + j * bay]);
  for (let i = 0; i < PANELS; i++) {
    for (let j = 0; j < BAYS; j++) {
      const x = -W + i * panel;
      const z = back + j * bay;
      if ((i + j) % 2 === 0) line([x, top, z], [x + panel, top, z + bay]);
      else line([x + panel, top, z], [x, top, z + bay]);
    }
  }

  const geo = new BufferGeometry();
  geo.setAttribute("position", new BufferAttribute(new Float32Array(verts), 3));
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
        // One diagonal per face, alternating direction each bay (Warren truss).
        if (k % 2 === 0) { push(ax, y, az); push(bx, y + bay, bz); }
        else { push(bx, y, bz); push(ax, y + bay, az); }
      }
    }
  }
  const geo = new BufferGeometry();
  geo.setAttribute("position", new BufferAttribute(new Float32Array(verts), 3));
  return geo;
}

export function createHeroGrid(opts: HeroGridOptions = {}): SceneModule {
  const scene = new Scene();
  const camera = new PerspectiveCamera(40, 1, 0.1, 120);
  const baseCam = { ...CAM };
  camera.position.set(CAM.x, CAM.y, CAM.z);
  camera.lookAt(LOOK.x, LOOK.y, LOOK.z);

  const accent = new Color(opts.color ?? "#C2A4FC");
  const reveal = { value: 0 };
  const floorUniforms = {
    uTime: { value: 0 },
    uReveal: reveal,
    uMouse: { value: new Vector2(999, 999) },
    uHist: { value: new Array<number>(HIST).fill(0) },
    uColor: { value: new Color("#c3c7cf") },
  };
  const roomUniforms = {
    uFloorY: { value: FLOOR_Y },
    uColor: { value: new Color("#d9d6e4") },
    uOpacity: { value: 0 },
  };

  const BEAM_LENGTH = 3.4;
  const BEAM_WIDTH = 0.5;
  const BEAM_TILT = -0.4; // ~23 degrees, leaning right at the top
  const BEAM_Y = 1.86; // foot lands in the funnel, top clears the headline

  const beamPivot = new Group(); // leans the beam
  const beamSpin = new Group(); // spins it around its own axis
  beamPivot.add(beamSpin);

  let beamLineMat: LineBasicMaterial | null = null;
  let beamFillMat: MeshBasicMaterial | null = null;
  let revealTween: gsap.core.Timeline | null = null;
  const pointer = { x: 0, y: 0 };
  const floorMouse = floorUniforms.uMouse.value;
  // Cloth centre: a damped spring chasing the pointer height, so it overshoots
  // and settles like fabric lifted and dropped from the middle.
  const cloth = { pos: 0, vel: 0, lastY: 0, acc: 0 };
  const hist = floorUniforms.uHist.value;

  return {
    id: "heroGrid",
    scene,
    camera,
    clearColor: 0xffffff,
    // No bloom on white (it washes the lines out).
    post: {},

    init({ tier }: SceneInitContext) {
      const room = new LineSegments(
        buildRoomGeometry(),
        new ShaderMaterial({
          uniforms: roomUniforms,
          vertexShader: roomVert,
          fragmentShader: roomFrag,
          transparent: true,
          depthTest: false,
          depthWrite: false,
        }),
      );
      room.renderOrder = 0;
      scene.add(room);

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

      beamFillMat = new MeshBasicMaterial({
        color: accent,
        transparent: true,
        opacity: 0,
        depthTest: false,
        depthWrite: false,
        blending: tier === "low" ? NormalBlending : AdditiveBlending,
      });
      const fill = new Mesh(new BoxGeometry(BEAM_WIDTH, BEAM_LENGTH, BEAM_WIDTH), beamFillMat);
      fill.renderOrder = 2;
      beamLineMat = new LineBasicMaterial({
        color: accent.clone().multiplyScalar(0.82),
        transparent: true,
        opacity: 0,
        depthTest: false,
        depthWrite: false,
      });
      const lattice = new LineSegments(buildTrussGeometry(BEAM_LENGTH, BEAM_WIDTH, 13), beamLineMat);
      lattice.renderOrder = 3;
      beamSpin.add(fill, lattice);
      beamPivot.position.set(0, BEAM_Y, 0);
      beamPivot.rotation.set(0.1, 0, BEAM_TILT);
      beamPivot.scale.set(1, 0.001, 1);
      scene.add(beamPivot);

      // Reveal: room + floor fade in, then the beam grows out of the funnel.
      revealTween = gsap
        .timeline({ delay: 0.15 })
        .to(reveal, { value: 1, duration: 2.2, ease: "power3.out" }, 0)
        .to(roomUniforms.uOpacity, { value: 0.7, duration: 1.6, ease: "power2.out" }, 0)
        .to(beamPivot.scale, { y: 1, duration: 1.6, ease: "expo.out" }, 0.45)
        .to(beamLineMat, { opacity: 1, duration: 0.8, ease: "power2.out" }, 0.45)
        .to(beamFillMat, { opacity: 0.14, duration: 1.2, ease: "power2.out" }, 0.6);
    },

    resize(w, h) {
      // Pull back on portrait screens so the room and beam stay framed.
      const aspect = w / Math.max(h, 1);
      baseCam.z = aspect < 1 ? CAM.z + (1 - aspect) * 9 : CAM.z;
    },

    update(dt, state: SceneUpdateState) {
      floorUniforms.uTime.value = state.time;

      // Frame-rate independent smoothing of the pointer.
      const k = 1 - Math.exp(-dt * 3);
      pointer.x += (state.mouse.x - pointer.x) * k;
      pointer.y += (state.mouse.y - pointer.y) * k;

      // Camera parallax + a little drift as the hero scrolls away.
      const scroll = Math.min(state.scroll, 1.5);
      camera.position.x = baseCam.x + pointer.x * 0.5;
      camera.position.y = baseCam.y + pointer.y * 0.25 - scroll * 0.4;
      camera.position.z = baseCam.z + scroll * 1.0;
      camera.lookAt(LOOK.x, LOOK.y - scroll * 0.2, LOOK.z);

      // Beam spins slowly; pointer and scroll add a little lean.
      beamSpin.rotation.y += dt * 0.2;
      beamPivot.rotation.z = BEAM_TILT + pointer.x * 0.05 - scroll * 0.12;
      beamPivot.position.y = BEAM_Y + Math.sin(state.time * 0.8) * 0.04;

      // Pointer -> rough floor coordinates for the soft dent.
      floorMouse.x = pointer.x * 7;
      floorMouse.y = -pointer.y * 6 - 2;

      // Pointer up lifts the centre, pointer down pulls it deeper; quick
      // vertical moves kick the spring for a bigger wave.
      const step = Math.min(dt, 1 / 20);
      const my = state.mouse.y;
      const flick = (my - cloth.lastY) / Math.max(step, 1e-3);
      cloth.lastY = my;
      const target = my * 0.9;
      const stiffness = 38;
      const damping = 3.2;
      cloth.vel += ((target - cloth.pos) * stiffness - cloth.vel * damping) * step + flick * step * 1.6;
      cloth.vel = Math.max(-10, Math.min(10, cloth.vel));
      cloth.pos += cloth.vel * step;

      // Shift the history at a fixed rate so the wave speed is frame-rate free.
      cloth.acc += dt;
      while (cloth.acc >= HIST_DT) {
        cloth.acc -= HIST_DT;
        for (let i = HIST - 1; i > 0; i--) hist[i] = hist[i - 1];
      }
      hist[0] = cloth.pos;
    },

    dispose() {
      revealTween?.kill();
      revealTween = null;
      beamLineMat = null;
      beamFillMat = null;
    },
  };
}
