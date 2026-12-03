import { snoise3 } from "./noise";

export const heroVert = /* glsl */ `
uniform float uTime;
uniform vec2 uMouse;     // world-space xz of the pointer on the terrain plane (smoothed)
uniform float uScroll;   // page scroll in viewport heights
uniform float uReveal;   // 0 -> 1
uniform float uPixelRatio;
uniform float uSize;

attribute float aSeed;

varying float vAlpha;
varying float vShade;

${snoise3}

void main() {
  vec3 p = position;

  // Two octaves, flowing with time and scroll.
  vec2 q = p.xz * 0.28 + vec2(0.0, uScroll * 0.8);
  float n = snoise(vec3(q, uTime * 0.12));
  n += 0.5 * snoise(vec3(q * 2.1 + 7.3, uTime * 0.18));
  n /= 1.5;

  // Reveal expands as a ring from the centre.
  float dist = length(p.xz);
  float ring = uReveal * 34.0;
  float rv = smoothstep(ring, ring - 9.0, dist);

  p.y += n * 1.7 * rv;

  // Pointer bump.
  float m = smoothstep(2.6, 0.0, distance(p.xz, uMouse));
  p.y += m * 0.9 * rv;

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  float size = uSize * (0.7 + 0.6 * aSeed) * (1.0 + n * 0.35 + m * 0.8);
  gl_PointSize = max(1.0, size * uPixelRatio * (9.0 / -mv.z));
  gl_Position = projectionMatrix * mv;

  float edge = smoothstep(13.0, 5.0, dist);
  vAlpha = (0.35 + 0.65 * smoothstep(-0.9, 0.9, n)) * rv * edge;
  vShade = n * 0.5 + 0.5 + m;
}
`;

export const heroFrag = /* glsl */ `
uniform vec3 uColor;
varying float vAlpha;
varying float vShade;

void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  float a = smoothstep(0.5, 0.05, d) * vAlpha;
  vec3 col = uColor * (0.75 + 0.5 * vShade);
  gl_FragColor = vec4(col, a);
  #include <colorspace_fragment>
}
`;
