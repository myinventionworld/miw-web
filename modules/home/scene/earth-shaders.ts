const COMMON = /* glsl */ `
uniform vec3 uCenter;
uniform float uRadius;
uniform vec3 uSunDir;
uniform float uOpacity;

float hash(vec3 p) {
  p = fract(p * 0.3183099 + 0.1) * 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}

float valueNoise(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y),
    f.z);
}

float grainAt(vec3 p) {
  float a = 0.5;
  float s = 0.0;
  for (int i = 0; i < 4; i++) {
    s += a * valueNoise(p);
    p = p * 2.07 + 3.1;
    a *= 0.5;
  }
  return s;
}

vec3 eye() {
  return (cameraPosition - uCenter) / uRadius;
}

// The colours below are display values; the composer tone maps linear light with AgX.
vec3 toLight(vec3 c) {
  c = pow(max(c, 0.0), vec3(2.0));
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  return max(mix(vec3(l), c, 1.12), 0.0) * 1.4;
}
`;

export const globeVertex = /* glsl */ `
uniform sampler2D uTopo;
uniform vec3 uCenter;
uniform float uRadius;
uniform float uLift;
uniform float uRelief;

varying vec2 vMap;
varying vec3 vUnit;
varying vec3 vNormalW;
varying vec3 vPos;
varying vec3 vEast;
varying vec3 vNorth;

void main() {
  vMap = vec2(uv.x, 1.0 - uv.y);
  vUnit = normalize(position);
  vec3 p = vUnit * (1.0 + uLift + uRelief * texture2D(uTopo, vMap).r);
  mat3 turn = mat3(modelMatrix) / uRadius;
  vNormalW = turn * vUnit;
  vec3 east = vec3(vUnit.z, 0.0, -vUnit.x);
  vEast = turn * east;
  vNorth = turn * cross(vUnit, east);
  vec4 world = modelMatrix * vec4(p, 1.0);
  vPos = (world.xyz - uCenter) / uRadius;
  gl_Position = projectionMatrix * viewMatrix * world;
}
`;

const GLOBE_VARYINGS = /* glsl */ `
varying vec2 vMap;
varying vec3 vUnit;
varying vec3 vNormalW;
varying vec3 vPos;
varying vec3 vEast;
varying vec3 vNorth;

vec2 towardSun(vec3 up, float reach) {
  float ring = max(0.2, length(vUnit.xz));
  vec3 flat_ = normalize(uSunDir - up * dot(uSunDir, up) + 1e-5);
  return vec2(dot(flat_, normalize(vEast)) / ring, -dot(flat_, normalize(vNorth))) * reach;
}
`;

export const surfaceFragment = /* glsl */ `
${COMMON}
${GLOBE_VARYINGS}
uniform sampler2D uDay;
uniform sampler2D uNight;
uniform sampler2D uCloud;
uniform sampler2D uTopo;
uniform sampler2D uWater;
uniform float uDrift;
uniform float uLoaded;

void main() {
  vec3 up = normalize(vNormalW);
  vec3 view = normalize(eye() - vPos);
  vec3 east = normalize(vEast);
  vec3 north = normalize(vNorth);

  vec2 px = vec2(1.0 / 2048.0, 1.0 / 1024.0);
  float hx = texture2D(uTopo, vMap + vec2(px.x, 0.0)).r - texture2D(uTopo, vMap - vec2(px.x, 0.0)).r;
  float hy = texture2D(uTopo, vMap - vec2(0.0, px.y)).r - texture2D(uTopo, vMap + vec2(0.0, px.y)).r;
  vec3 slope = normalize(up - (east * hx / max(0.2, length(vUnit.xz)) + north * hy) * 1.9);

  float g = dot(up, uSunDir);
  float sun = smoothstep(-0.09, 0.42, g);
  float relief = clamp(1.0 + (dot(slope, uSunDir) - g) * 2.7, 0.35, 1.7);

  vec3 day = texture2D(uDay, vMap).rgb;
  float lum = dot(day, vec3(0.3, 0.59, 0.11));
  float sea = smoothstep(0.45, 0.75, texture2D(uWater, vMap).r) * (1.0 - smoothstep(0.3, 0.5, lum));
  float grain = grainAt(vUnit * 260.0);

  vec3 land = pow(mix(vec3(lum), day, 0.6), vec3(1.06)) * vec3(1.0, 1.02, 1.04) * 1.28 * (0.84 + 0.32 * grain) * relief;
  vec3 ocean = day * vec3(0.42, 0.8, 0.95) * 1.15 + vec3(0.0, 0.028, 0.06);
  vec3 c = mix(land, ocean, sea);
  c = mix(c, min(c, vec3(0.74, 0.78, 0.82)), 0.9);

  float shade = texture2D(uCloud, vMap + vec2(uDrift, 0.0) + towardSun(up, 0.0022)).r;
  c *= 1.0 - 0.6 * shade * smoothstep(0.0, 0.3, g);

  vec3 col = c * sun * vec3(1.0, 0.97, 0.93);
  float glint = max(dot(up, normalize(uSunDir + view)), 0.0);
  col += vec3(1.0, 0.86, 0.68) * (pow(glint, 120.0) * 0.4 + pow(glint, 18.0) * 0.07) * sea * smoothstep(-0.02, 0.2, g) * (1.0 - shade);
  col += vec3(0.34, 0.17, 0.09) * c * smoothstep(-0.12, 0.03, g) * (1.0 - smoothstep(0.03, 0.2, g)) * 0.7;

  float lights = smoothstep(0.12, 0.8, texture2D(uNight, vMap).r) * (1.0 - smoothstep(-0.1, 0.1, g)) * (1.0 - shade * 0.7);
  col += vec3(1.0, 0.68, 0.36) * lights * 1.5;
  col += vec3(0.010, 0.018, 0.045) * (1.0 - sun) * (0.5 + sea * 0.5);
  col *= uLoaded;

  float rim = pow(1.0 - max(dot(up, view), 0.0), 3.4);
  col = mix(col, vec3(0.40, 0.60, 0.84) * smoothstep(-0.18, 0.5, g), clamp(rim * 0.92, 0.0, 1.0));

  gl_FragColor = vec4(toLight(col), uOpacity);
}
`;

export const cloudFragment = /* glsl */ `
${COMMON}
${GLOBE_VARYINGS}
uniform sampler2D uCloud;
uniform float uDrift;
uniform float uCut;
uniform float uGain;
uniform float uLoaded;

void main() {
  vec3 up = normalize(vNormalW);
  vec3 view = normalize(eye() - vPos);
  vec2 at = vMap + vec2(uDrift, 0.0);

  float a = texture2D(uCloud, at).r;
  a = clamp(a + (grainAt(vUnit * 95.0 + uDrift * 40.0) - 0.47) * 0.62 * smoothstep(0.03, 0.4, a), 0.0, 1.0);
  float lee = texture2D(uCloud, at + towardSun(up, 0.0016)).r;

  float g = dot(up, uSunDir);
  float sun = smoothstep(-0.12, 0.4, g);
  vec3 c = mix(vec3(0.93, 0.95, 0.98), vec3(0.55, 0.62, 0.74), clamp((lee - a * 0.55) * 1.1, 0.0, 1.0)) * sun;
  c += vec3(0.8, 0.40, 0.22) * smoothstep(-0.14, 0.0, g) * (1.0 - smoothstep(0.0, 0.22, g)) * 0.22;

  float rim = pow(1.0 - max(dot(up, view), 0.0), 3.0);
  c = mix(c, vec3(0.52, 0.69, 0.88) * sun, rim * 0.7);

  float alpha = smoothstep(uCut, uCut + 0.5, a) * uGain * (1.0 - smoothstep(0.25, 0.8, rim)) * smoothstep(-0.2, 0.06, g);
  alpha *= uOpacity * uLoaded;
  if (alpha < 0.003) discard;
  gl_FragColor = vec4(toLight(c), alpha);
}
`;

export const airVertex = /* glsl */ `
uniform vec3 uCenter;
uniform float uRadius;
varying vec3 vPos;

void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vPos = (world.xyz - uCenter) / uRadius;
  gl_Position = projectionMatrix * viewMatrix * world;
}
`;

export const airFragment = /* glsl */ `
${COMMON}
varying vec3 vPos;

void main() {
  vec3 origin = eye();
  vec3 ray = normalize(vPos - origin);
  vec3 p = origin - ray * dot(origin, ray);
  float r = length(p);
  float h = max(0.0, r - 1.0);
  float s = smoothstep(-0.32, 0.42, dot(p / r, uSunDir));
  vec3 c = vec3(0.74, 0.88, 1.0) * exp(-h / 0.0045) * 0.75
         + vec3(0.30, 0.55, 0.95) * exp(-h / 0.015) * 0.62
         + vec3(0.10, 0.22, 0.60) * exp(-h / 0.042) * 0.30;
  c = mix(c * vec3(1.2, 0.62, 0.38), c, smoothstep(0.0, 0.4, s));
  gl_FragColor = vec4(toLight(c * s * smoothstep(0.13, 0.07, h)), uOpacity);
}
`;
