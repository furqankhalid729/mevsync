import { snoise3 } from "./noise";

/**
 * Points scattered over a torus-knot tube surface, drawn as soft dark dots on a
 * light background (normal blending, no bloom). Front-facing points are more
 * opaque so the woven shape reads with depth; back-facing ones fade toward grey.
 */
export const knotVert = /* glsl */ `
uniform float uTime;
uniform float uScroll;
uniform float uReveal;
uniform float uPixelRatio;
uniform float uSize;

attribute vec3 aNormal;
attribute float aSeed;

varying float vAlpha;

${snoise3}

void main() {
  // Subtle breathing: low-frequency noise nudges each point along its normal.
  float n = snoise(position * 0.5 + vec3(0.0, uTime * 0.12, uScroll * 0.4));
  vec3 p = position + aNormal * n * 0.03;

  // Reveal: grow from a slightly shrunken state into place.
  p *= mix(0.72, 1.0, uReveal);

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  float size = uSize * (0.55 + 0.9 * aSeed) * (1.0 + n * 0.25);
  gl_PointSize = max(1.0, size * uPixelRatio * (9.0 / -mv.z));
  gl_Position = projectionMatrix * mv;

  // Facing in world space: front points darker, back points fade to light grey.
  vec3 wn = normalize((modelMatrix * vec4(aNormal, 0.0)).xyz);
  float facing = smoothstep(-0.7, 0.9, wn.z);
  vAlpha = (0.16 + 0.84 * facing) * uReveal;
}
`;

export const knotFrag = /* glsl */ `
uniform vec3 uColor;
varying float vAlpha;

void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  float a = smoothstep(0.5, 0.12, d) * vAlpha;
  gl_FragColor = vec4(uColor, a);
  #include <colorspace_fragment>
}
`;
