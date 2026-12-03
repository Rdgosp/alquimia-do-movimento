/**
 * W-01 — A ONDA. Shader procedural (WebGL1 para máxima compatibilidade).
 * Fios paralelos cuja forma é a soma de harmônicos em razão áurea (φ) + ruído orgânico.
 * A geometria (φ) organiza; o ruído (caos) liberta. Uma lente óptica refrata e revela.
 */
export const VERT = /* glsl */ `
attribute vec2 aPos;
void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }
`

export const FRAG = /* glsl */ `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform float uAmp, uFreq, uHarm, uChaos, uLen, uCx, uCy, uSpread, uLines;
uniform float uWarm, uAcid, uRed, uDim, uBg, uSpeed, uPulse;
uniform vec4 uLens; // x, y, r, on
uniform float uLensOnly;

const float PHI = 1.61803398875;
const vec3 CARBON = vec3(0.051, 0.051, 0.051);
const vec3 PETRO  = vec3(0.063, 0.137, 0.149);
const vec3 IVORY  = vec3(0.910, 0.878, 0.816);
const vec3 COPPER = vec3(0.722, 0.459, 0.251);
const vec3 BRASS  = vec3(0.769, 0.592, 0.239);
const vec3 ACID   = vec3(0.651, 1.000, 0.176);
const vec3 RED    = vec3(0.851, 0.278, 0.169);

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f*f*(3.0-2.0*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), u.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), u.x), u.y);
}

// soma de harmônicos: cada frequência é a anterior × φ, cada amplitude ÷ φ
float wave(float x, float t, float k){
  float y = 0.0, f = uFreq, a = 1.0, norm = 0.0;
  for (int i = 0; i < 8; i++){
    float fi = float(i);
    float on = clamp(uHarm - fi, 0.0, 1.0);
    y += on * a * sin(x * f + t * (0.55 + 0.21 * fi) + k * 0.42 * (fi + 1.0));
    norm += on * a;
    f *= PHI; a /= PHI;
  }
  y /= max(norm, 1.0) * 0.8;
  y += uChaos * (noise(vec2(x * 2.3 + k * 0.7, t * 0.6)) - 0.5) * 2.2;
  return y * uAmp;
}

// intensidade dos fios no ponto q
vec3 threads(vec2 q, float t, float px, out float peak){
  vec3 col = vec3(0.0);
  peak = 0.0;
  float aspect = uRes.x / uRes.y;
  float xc = (uCx - 0.5) * aspect;
  float yc = 0.5 - uCy;
  float halfW = aspect * 0.5 * uLen + 0.0001;
  float dx = abs(q.x - xc);
  float window = 1.0 - smoothstep(halfW * 0.82, halfW, dx);
  float env = window * (0.35 + 0.65 * (1.0 - smoothstep(0.0, halfW, dx)));
  float mid = (uLines - 1.0) * 0.5;
  for (int k = 0; k < 9; k++){
    float fk = float(k);
    if (fk >= uLines) break;
    float o = fk - mid;
    float w = wave(q.x, t, o) * env;
    float y = yc + o * uSpread + w;
    float d = abs(q.y - y);
    float th = px * (1.1 + 0.6 * (1.0 - abs(o) / max(mid, 1.0)));
    float core = 1.0 - smoothstep(0.0, th, d);
    float glow = exp(-d * d / (0.00012 + uAmp * 0.002)) * 0.22;
    float inten = (core + glow) * window * (1.0 - 0.45 * abs(o) / max(mid + 1.0, 1.0));
    float pk = clamp(abs(w) / max(uAmp, 0.0001), 0.0, 1.0);
    peak = max(peak, pk * core);
    vec3 c = mix(IVORY, BRASS, uWarm * 0.75);
    c = mix(c, COPPER, uWarm * abs(o) / max(mid + 1.0, 1.0));
    c = mix(c, ACID, uAcid * smoothstep(0.2, 1.0, noise(vec2(q.x * 1.7 - t * 0.4, o))));
    c = mix(c, RED, uRed * smoothstep(0.55, 1.0, pk));
    col += c * inten;
  }
  // ponto de luz quando a linha se contrai
  float pt = 1.0 - smoothstep(0.0, 0.12, uLen);
  float dp = length(q - vec2(xc, yc));
  col += mix(IVORY, BRASS, 0.6) * pt * (exp(-dp * dp / 0.00006) * 1.4 + exp(-dp * dp / 0.003) * 0.35);
  return col;
}

void main(){
  vec2 frag = gl_FragCoord.xy;
  vec2 p = (frag - 0.5 * uRes) / uRes.y;
  float px = 1.6 / uRes.y;
  float t = uTime * uSpeed;
  float aspect = uRes.x / uRes.y;

  // atmosfera
  float r = length(p * vec2(0.8, 1.0));
  vec3 bg = mix(CARBON, PETRO, uBg * (1.0 - smoothstep(0.0, 0.9, r)));
  bg += COPPER * uWarm * 0.05 * (1.0 - smoothstep(0.0, 0.8, length(p - vec2((uCx-0.5)*aspect, 0.5-uCy))));
  bg *= 1.0 - 0.45 * smoothstep(0.35, 1.0, r);

  // lente
  vec2 L = vec2((uLens.x - 0.5) * aspect, 0.5 - uLens.y);
  float R = max(uLens.z, 0.0001);
  float dl = length(p - L);
  float inside = uLens.w * (1.0 - smoothstep(R - px, R, dl));
  float rr = clamp(dl / R, 0.0, 1.0);
  vec2 q = mix(p, L + (p - L) * (0.42 + 0.58 * rr * rr), inside);

  float peak;
  vec3 th = threads(q, t, px, peak);
  if (inside > 0.01){
    // aberração cromática na borda da lente
    float pk2;
    vec2 q2 = L + (q - L) * (1.0 + 0.018 * rr);
    vec3 th2 = threads(q2, t, px, pk2);
    th = vec3(th2.r, th.g, mix(th.b, th2.b, 0.5));
    bg = mix(bg, bg * 1.6 + PETRO * 0.25, inside);
  }
  th *= mix(1.0, inside, uLensOnly);

  // anel de latão e reflexo
  float ring = uLens.w * exp(-pow((dl - R) / (px * 1.4), 2.0));
  float ring2 = uLens.w * exp(-pow((dl - R * 1.08) / (px * 0.9), 2.0)) * 0.35;
  float spec = inside * smoothstep(0.75, 1.0, dot(normalize(p - L + 0.0001), normalize(vec2(-0.6, 0.8)))) * smoothstep(0.6, 1.0, rr) * 0.25;

  // pulso radial
  vec2 pc = vec2(0.0, -0.05);
  float pr = uPulse * 1.3;
  float pulseRing = (uPulse > 0.001 ? 1.0 : 0.0) * exp(-pow((length(p - pc) - pr) / (0.01 + 0.04 * uPulse), 2.0)) * (1.0 - uPulse * 0.7);

  vec3 col = bg + th * uDim;
  col += BRASS * (ring + ring2) + IVORY * spec;
  col += mix(ACID, BRASS, uPulse) * pulseRing * 0.7;

  // grão de película
  col += (hash(frag + fract(uTime) * 91.0) - 0.5) * 0.035;
  gl_FragColor = vec4(col, 1.0);
}
`
