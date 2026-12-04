import { snoise3 } from "./noise";

export const sphereVert = /* glsl */ `
uniform float uTime;
uniform vec2 uMouse;
uniform float uScroll;
uniform float uReveal;
uniform float uPixelRatio;
uniform float uSize;
uniform float uEnergy;   // 0..1, rises while the pointer is near / moving

attribute float aSeed;

varying float vAlpha;
varying float vGlow;

${snoise3}

void main() {
  vec3 dir = normalize(position);

  // Breathing: low-frequency noise pushes points along the normal. Pointer
  // energy makes the surface boil harder and faster.
  float n = snoise(dir * (1.1 + uEnergy * 0.9) + vec3(0.0, uTime * (0.18 + uEnergy * 0.5), uScroll * 0.6));
  float breath = 0.5 + 0.5 * sin(uTime * 0.6);
  float r = 2.2 * mix(0.2, 1.0, uReveal) + n * (0.28 + 0.12 * breath + uEnergy * 0.35);

  // Pointer interaction happens in world space so it stays under the cursor
  // while the sphere spins. uMouse is the cursor in world units on z = 0.
  vec3 wdir = normalize((modelMatrix * vec4(dir, 0.0)).xyz);
  vec2 sp = wdir.xy * r;
  float d = distance(sp, uMouse);
  float front = smoothstep(-0.2, 0.4, wdir.z);
  // Soft bulge towards the viewer plus a ring ripple travelling outwards.
  float bulge = smoothstep(1.9, 0.0, d) * front;
  float ring = sin(d * 5.0 - uTime * 6.0) * exp(-d * 1.2) * front;
  r += bulge * (0.3 + 0.7 * uEnergy) + ring * 0.12 * uEnergy;

  vec3 p = dir * r;
  // Repel: points under the cursor scatter sideways (in object space).
  // Rotation-only model matrix: its transpose is the inverse.
  vec3 away = transpose(mat3(modelMatrix)) * normalize(vec3(sp - uMouse, 0.0001));
  p += away * bulge * (0.15 + 0.65 * uEnergy) * (0.5 + aSeed);

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  float size = uSize * (0.6 + 0.8 * aSeed) * (1.0 + n * 0.4) * (1.0 + bulge * 0.9);
  gl_PointSize = max(1.0, size * uPixelRatio * (9.0 / -mv.z));
  gl_Position = projectionMatrix * mv;

  // Back-facing points are dimmer to keep depth readable under additive blending.
  float facing = 0.35 + 0.65 * smoothstep(-1.0, 1.0, (modelMatrix * vec4(dir, 0.0)).z);
  vAlpha = facing * (0.5 + 0.5 * smoothstep(-0.8, 0.8, n)) * uReveal;
  vGlow = bulge;
}
`;

export const sphereFrag = /* glsl */ `
uniform vec3 uColor;
varying float vAlpha;
varying float vGlow;

void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  float a = smoothstep(0.5, 0.0, d) * vAlpha * (1.0 + vGlow * 1.5);
  // Points under the cursor run hotter, towards white.
  gl_FragColor = vec4(mix(uColor, vec3(1.0), vGlow * 0.45), a);
  #include <colorspace_fragment>
}
`;
