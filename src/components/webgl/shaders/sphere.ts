import { snoise3 } from "./noise";

export const sphereVert = /* glsl */ `
uniform float uTime;
uniform vec2 uMouse;
uniform float uScroll;
uniform float uReveal;
uniform float uPixelRatio;
uniform float uSize;

attribute float aSeed;

varying float vAlpha;

${snoise3}

void main() {
  vec3 dir = normalize(position);

  // Breathing: low-frequency noise pushes points along the normal.
  float n = snoise(dir * 1.1 + vec3(0.0, uTime * 0.18, uScroll * 0.6));
  float breath = 0.5 + 0.5 * sin(uTime * 0.6);
  float r = 2.2 * mix(0.2, 1.0, uReveal) + n * (0.28 + 0.12 * breath);

  // Pointer pulls nearby points outward (mouse is in sphere-local xy space).
  float m = smoothstep(1.6, 0.0, distance(dir.xy * 2.2, uMouse));
  r += m * 0.25 * step(0.0, dir.z);

  vec3 p = dir * r;

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  float size = uSize * (0.6 + 0.8 * aSeed) * (1.0 + n * 0.4);
  gl_PointSize = max(1.0, size * uPixelRatio * (9.0 / -mv.z));
  gl_Position = projectionMatrix * mv;

  // Back-facing points are dimmer to keep depth readable under additive blending.
  float facing = 0.35 + 0.65 * smoothstep(-1.0, 1.0, (modelMatrix * vec4(dir, 0.0)).z);
  vAlpha = facing * (0.5 + 0.5 * smoothstep(-0.8, 0.8, n)) * uReveal;
}
`;

export const sphereFrag = /* glsl */ `
uniform vec3 uColor;
varying float vAlpha;

void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  float a = smoothstep(0.5, 0.0, d) * vAlpha;
  gl_FragColor = vec4(uColor, a);
  #include <colorspace_fragment>
}
`;
