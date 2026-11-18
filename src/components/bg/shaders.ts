export const VERTEX = /* glsl */ `
attribute vec2 position;
attribute vec2 uv;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

/*
  Fundo vivo: duas mídias (vídeo, foto ou paleta), transição por máscara de ruído
  com uma borda de luz quente, ondulação de água na metade de baixo, brilho
  especular, zoom lento, parallax do mouse, tinta por seção, vinheta e grão.
*/
export const FRAGMENT = /* glsl */ `
precision highp float;
uniform sampler2D tA;
uniform sampler2D tB;
uniform vec2 rA;
uniform vec2 rB;
uniform vec2 view;
uniform vec2 mouse;
uniform float time;
uniform float mixv;
uniform float dim;
uniform float tintAmt;
uniform vec3 tint;
uniform float water;
uniform float zoom;
uniform float seed;
uniform float vel;
varying vec2 vUv;

vec2 cover(vec2 uv, vec2 img) {
  float ra = view.x / view.y;
  float ri = img.x / img.y;
  vec2 s = ra > ri ? vec2(1.0, ri / ra) : vec2(ra / ri, 1.0);
  return (uv - 0.5) * s + 0.5;
}
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
vec2 warp(vec2 uv, float t) {
  float down = 1.0 - uv.y;
  float w = smoothstep(0.5, 0.98, down) * water;
  float n1 = noise(uv * vec2(5.0, 26.0) + vec2(t * 0.12, t * 0.42));
  float n2 = noise(uv * vec2(12.0, 48.0) - vec2(t * 0.18, t * 0.55));
  vec2 d = vec2(n1 - 0.5, n2 - 0.5) * 0.010 * w;
  d += vec2(sin(uv.y * 26.0 + t * 0.7), cos(uv.x * 22.0 + t * 0.5)) * 0.0006 * w;
  return uv + d;
}

void main() {
  vec2 uv = vUv;
  float z = zoom + 0.03 * sin(time * 0.045) + abs(vel) * 0.025;
  vec2 u = (uv - 0.5) / z + 0.5 + (mouse - 0.5) * vec2(0.018, -0.012);
  vec2 wu = warp(u, time);

  // velocidade da rolagem: leve separação de cor na vertical, como uma câmera em movimento
  vec2 sh = vec2(0.0, vel * 0.006);
  vec3 a = vec3(texture2D(tA, cover(wu + sh, rA)).r, texture2D(tA, cover(wu, rA)).g, texture2D(tA, cover(wu - sh, rA)).b);
  vec3 b = vec3(texture2D(tB, cover(wu + sh, rB)).r, texture2D(tB, cover(wu, rB)).g, texture2D(tB, cover(wu - sh, rB)).b);

  // transição por máscara de ruído, com borda de luz
  float n = noise(uv * 3.2 + seed + time * 0.06) * 0.62 + noise(uv * 10.0 - seed) * 0.38;
  float front = mixv * 1.36 - 0.18;
  float m = smoothstep(n - 0.14, n + 0.14, front);
  vec3 col = mix(a, b, m);
  float edge = 1.0 - smoothstep(0.0, 0.07, abs(n - front));
  col += edge * (1.0 - abs(mixv * 2.0 - 1.0)) * vec3(1.0, 0.86, 0.62) * 0.22;

  // brilho especular na água
  float down = 1.0 - uv.y;
  float sp = pow(noise(u * vec2(90.0, 220.0) + vec2(0.0, time * 1.6)), 16.0) * smoothstep(0.55, 0.95, down) * water;
  col += sp * 0.45;

  col = mix(col, tint, tintAmt);
  col *= dim;

  float vg = smoothstep(1.25, 0.32, length((uv - 0.5) * vec2(view.x / view.y * 0.8, 1.0)));
  col *= mix(0.72, 1.0, vg);
  col += (hash(uv * view + fract(time)) - 0.5) * 0.035;
  gl_FragColor = vec4(col, 1.0);
}
`;
