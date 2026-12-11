import { snoise3 } from "./noise";

/**
 * Points scattered over a torus-knot tube surface, drawn as dots on a light
 * page. Depth and lighting do the heavy lifting so the shape reads as a solid
 * 3D knot rather than a flat cloud:
 *   - depth: near tubes are dark and opaque, far tubes fade toward white, so at
 *     each crossing you can tell which strand is in front (the over/under weave);
 *   - lighting: a directional term shades each dot from near-black (underside)
 *     to mid-grey (lit top), giving every strand a rounded, tube-like gradient.
 * The pointer scatters nearby points outward and they settle back when it leaves.
 */
export const knotVert = /* glsl */ `
uniform float uTime;
uniform float uScroll;
uniform float uReveal;
uniform float uPixelRatio;
uniform float uSize;
uniform float uExtentZ;
uniform vec2 uMouse;
uniform float uMouseStr;
uniform float uRadius;

attribute vec3 aNormal;
attribute float aSeed;

varying float vAlpha;
varying float vShade;

${snoise3}

void main() {
  // Very small breathing so the tube edges stay crisp.
  float n = snoise(position * 0.5 + vec3(0.0, uTime * 0.1, uScroll * 0.3));
  vec3 p = position + aNormal * n * 0.015;

  // Reveal: grow from a slightly shrunken state into place.
  p *= mix(0.8, 1.0, uReveal);

  vec4 world = modelMatrix * vec4(p, 1.0);

  // Pointer scatter: points near the cursor are pushed away (outward in the
  // view plane, plus a per-point chaotic kick); influence falls to zero with
  // distance, so points the cursor is not near stay put and settle back.
  float md = distance(world.xy, uMouse);
  float infl = smoothstep(uRadius, 0.0, md) * uMouseStr;
  vec2 away = md > 1e-4 ? normalize(world.xy - uMouse) : vec2(0.0);
  vec3 scatter = vec3(away * 0.8, 0.0);
  scatter += aNormal * (aSeed - 0.5) * 1.1;
  scatter.z += (aSeed - 0.5) * 0.8;
  world.xyz += scatter * infl;

  vec4 mv = viewMatrix * world;

  float size = uSize * (0.55 + 0.9 * aSeed);
  gl_PointSize = max(1.0, size * uPixelRatio * (9.0 / -mv.z));
  gl_Position = projectionMatrix * mv;

  // Depth front/back: purely from world z (camera looks down -z at the origin),
  // so it is independent of the camera distance. 0 = nearest, 1 = farthest.
  float dn = clamp(0.5 - world.z / (2.0 * uExtentZ), 0.0, 1.0);
  float depthFront = mix(1.0, 0.05, dn * dn);

  // Directional light (upper-left, toward the viewer) for tube roundness.
  vec3 wn = normalize((modelMatrix * vec4(aNormal, 0.0)).xyz);
  vec3 L = normalize(vec3(-0.35, 0.65, 0.7));
  vShade = clamp(dot(wn, L), 0.0, 1.0);

  vAlpha = depthFront * uReveal;
}
`;

export const knotFrag = /* glsl */ `
varying float vAlpha;
varying float vShade;

void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  // Underside near-black, lit top toward dark grey: a rounded tube gradient
  // that stays bold on the white page.
  vec3 col = mix(vec3(0.0), vec3(0.3), vShade);
  float a = smoothstep(0.5, 0.1, d) * vAlpha;
  gl_FragColor = vec4(col, a);
  #include <colorspace_fragment>
}
`;
