"use client";
/**
 * The road, as a fragment shader on one strip of canvas.
 *
 * It is a real ground plane: `s` is how much bigger a thing looks than it does
 * at the far kerb. s = 1 exactly at the top edge, so the pavement moves in
 * step with the poles and billboards standing on it, and everything nearer the
 * viewer passes faster. Ride.tsx turns the wheels by the same scale.
 *
 * The light is worked out properly, then printed: brightness sets how thick
 * the ink lines are, the way tone is made on a ticket or a banknote.
 *
 * Nothing is drawn unless something moved. Without WebGL the canvas never
 * shows and the flat CSS road underneath stays. The
 * same goes for machines too slow to draw it in time (see `cost`).
 */
import { useEffect, useRef } from "react";
import { cancelFrame, frame, transform, type MotionValue } from "motion/react";
import { SKY_LOW, SKY_TOP, T } from "./sky";

/** Scale gained from the far kerb to the bottom of the screen. */
const DEPTH = 0.6;
/** How much faster the road passes at height `v` (0 top, 1 bottom) than at the kerb. */
export const groundScale = (v: number) => 1 + DEPTH * v;

/** Half a 60fps frame. Any graphics chip is far under this; software rendering is not. */
const BUDGET = 8;

const VERT = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D tex;      // r height, g slope x, b slope z, a cloudy noise
uniform vec2 res;           // css px
uniform float ratio;        // canvas px per css px
uniform float dist, blur;   // px driven; px smeared during one exposure
uniform float contact;      // where the wheels touch, 0 top .. 1 bottom
uniform vec2 jeep;          // left edge and width, px
uniform vec3 skyLow, skyTop, sun;
uniform float sunX, low, night;

const float POLES = 600.0;  // spacing in World.tsx, first one at 150

float hash(float n){ return fract(sin(n * 12.9898) * 43758.5453); }
float band(float x, float a, float b, float e){ return smoothstep(a - e, a + e, x) * (1.0 - smoothstep(b - e, b + e, x)); }

// Surface at one point: rgb albedo, a = gloss. n collects the slope.
vec4 surface(vec2 w, float soft, out vec2 n){
  vec4 fine = texture2D(tex, w / vec2(236.0, 330.0));
  vec4 mid  = texture2D(tex, w.yx / vec2(910.0, 760.0) + 0.37);
  float cloud = texture2D(tex, w / vec2(2300.0, 1500.0)).a;
  n = (fine.gb - 0.5) * 2.0;
  vec3 c; float gloss;

  if (w.y < 78.0) {                                   // pavement slabs
    float row = floor(w.y / 26.0);
    vec2 g = vec2(w.x + row * 27.0, w.y) / vec2(54.0, 26.0);
    vec2 f = abs(fract(g) - 0.5);
    float joint = max(smoothstep(0.475 - soft / 54.0, 0.495, f.x), smoothstep(0.42, 0.49, f.y));
    float tone = hash(floor(g.x) + row * 57.0);
    c = vec3(0.40, 0.375, 0.335) * (0.78 + 0.2 * tone + 0.25 * (fine.r - 0.5) + 0.5 * (cloud - 0.5));
    c *= 1.0 - 0.55 * joint;
    c *= 1.0 - 0.35 * smoothstep(0.55, 0.75, mid.a);
    n *= 0.4; gloss = 0.12;
  } else if (w.y < 100.0) {                           // kerb: lit top edge, shaded face
    float face = smoothstep(83.0, 86.0, w.y);
    float joint = 1.0 - smoothstep(0.8, 2.2 + soft, abs(mod(w.x, 118.0) - 59.0));
    c = mix(vec3(0.50, 0.48, 0.44), vec3(0.19, 0.18, 0.17), face);
    c *= 0.8 + 0.45 * (cloud - 0.3) + 0.3 * (fine.r - 0.5);
    c *= (1.0 - 0.5 * joint) * (1.0 - 0.6 * face * smoothstep(92.0, 100.0, w.y));
    n *= 0.4; gloss = 0.1;
  } else {                                            // asphalt
    c = vec3(0.058, 0.060, 0.066) * (0.72 + 0.9 * (cloud - 0.2));
    c *= 0.70 + 0.60 * fine.r;
    c += 0.075 * smoothstep(0.74, 0.90, fine.r);       // pale stones worn bare
    gloss = 0.30;

    // tyres polish two tracks a lane, engines drip between them
    float track = band(w.y, 118.0, 134.0, 7.0) + band(w.y, 162.0, 178.0, 7.0)
                + band(w.y, 214.0, 234.0, 8.0) + band(w.y, 280.0, 302.0, 8.0);
    c *= 1.0 - 0.20 * track; gloss += 0.22 * track;
    c *= 1.0 - 0.28 * band(w.y, 246.0, 268.0, 9.0) * smoothstep(0.42, 0.62, mid.a);

    // utility cuts, filled with newer tar
    float cell = floor(w.x / 760.0), h = hash(cell);
    vec2 q = vec2(w.x - (cell + 0.12 + 0.35 * h) * 760.0, w.y - (h > 0.5 ? 205.0 : 112.0));
    vec2 size = vec2(90.0 + 190.0 * hash(cell + 7.0), 62.0);
    vec2 edge = max(-q, q - size) + (mid.r - 0.5) * 5.0;
    float d = max(edge.x, edge.y);
    float on = step(0.35, hash(cell + 3.0));
    c = mix(c, vec3(0.026, 0.027, 0.031) * (0.7 + 0.7 * fine.r), on * (1.0 - smoothstep(-1.0, 1.0 + soft, d)) * 0.85);
    c = mix(c, vec3(0.015), on * (1.0 - smoothstep(0.8, 2.6 + soft, abs(d))) * 0.8);

    // cracks run where the cloudy noise crosses its middle
    float crack = abs(texture2D(tex, w / vec2(1250.0, 700.0) + 0.61).a - 0.5 + (mid.r - 0.5) * 0.02);
    float worn = smoothstep(0.50, 0.66, texture2D(tex, w / vec2(3100.0, 1900.0) + 0.2).a);
    c *= 1.0 - 0.75 * worn * (1.0 - smoothstep(0.0015, 0.007 + soft * 0.0006, crack));

    // paint: dashes down the middle, rubbed off where the stones stand proud
    float dash = band(mod(w.x, 250.0), 20.0, 135.0, 1.2 + soft * 0.5) * band(w.y, 187.0, 201.0, 1.0);
    float left = smoothstep(0.20, 0.46, fine.r * 0.5 + mid.a * 0.62 - 0.08);
    c = mix(c, vec3(0.70, 0.46, 0.085) * (0.75 + 0.4 * fine.r), dash * left * 0.92);

    // a manhole now and then
    float mc = floor(w.x / 1900.0);
    vec2 m = vec2(w.x - (mc + 0.3 + 0.4 * hash(mc + 11.0)) * 1900.0, w.y - 150.0);
    float r = length(m);
    float lid = 1.0 - smoothstep(20.0, 21.5 + soft, r);
    float tread = 0.6 + 0.4 * step(0.5, fract((m.x + m.y) / 7.0)) * step(0.5, fract((m.x - m.y) / 7.0));
    c = mix(c, vec3(0.10, 0.092, 0.085) * tread, lid);
    c *= 1.0 - 0.8 * (1.0 - smoothstep(1.0, 2.4 + soft, abs(r - 21.5)));
    gloss = mix(gloss, 0.6, lid);

    // the gutter keeps its dirt
    c *= 1.0 - 0.45 * (1.0 - smoothstep(100.0, 116.0, w.y));
  }
  return vec4(c, gloss);
}

void main(){
  vec2 px = vec2(gl_FragCoord.x, res.y * ratio - gl_FragCoord.y) / ratio;
  float v = px.y / res.y;
  float s = 1.0 + ${DEPTH.toFixed(2)} * v;
  float z = (1.0 - 1.0 / s) * 895.0;
  float mid = res.x * 0.5;
  vec2 w = vec2(dist + mid + (px.x - mid) / s, z);

  // one exposure: average the surface along the direction of travel
  vec4 mat = vec4(0.0); vec2 n = vec2(0.0);
  float taps = blur < 1.0 ? 1.0 : 6.0;
  float jitter = hash(px.x * 0.37 + px.y * 5.1) - 0.5;
  for (int i = 0; i < 6; i++) {
    if (float(i) >= taps) break;
    vec2 ni;
    float o = taps > 1.0 ? ((float(i) + 0.5 + jitter) / taps - 0.5) * blur : 0.0;
    mat += surface(w + vec2(o, 0.0), blur / 6.0, ni);
    n += ni;
  }
  mat /= taps; n /= taps;

  float asphalt = smoothstep(98.0, 102.0, z);
  float day = 1.0 - night;

  // standing water, more of it after dark
  float pool = texture2D(tex, w / vec2(1700.0, 620.0) + 0.13).a + 0.12 * (1.0 - smoothstep(100.0, 150.0, z));
  float wet = asphalt * smoothstep(0.735 - 0.15 * night, 0.755 - 0.09 * night, pool + (mat.r - 0.09) * 0.25);
  float damp = asphalt * max(wet, 0.55 * night);
  mat.rgb *= 1.0 - 0.45 * damp;
  n *= 1.0 - 0.94 * wet;

  // sky and sun. The sun stands beyond the city, so its light rakes toward us
  vec3 amb = mix(skyLow, skyTop, 0.45);
  amb = mix(vec3(dot(amb, vec3(0.3, 0.5, 0.2))), amb, 0.55);
  float away = (px.x - sunX) / res.x;
  float rake = clamp(0.75 + n.y * 0.95 - n.x * away * 1.4, 0.0, 2.2);
  vec3 light = amb * (0.95 * day + 0.34 * night) + sun * rake;

  // the jeepney: dark underneath, a longer shadow toward us when the sun is low
  float a = jeep.x + jeep.y * 0.03, b = jeep.x + jeep.y * 0.95;
  float lean = (v - contact) * (0.5 * (a + b) - sunX) * 0.5 * low;
  float under = band(px.x, a, b, jeep.y * 0.035) * band(v, contact - 0.40, contact + 0.015, 0.05);
  float thrown = band(px.x - lean, a, b, jeep.y * 0.06) * band(v, contact - 0.36, contact + 0.05 + 0.3 * low, 0.09);
  float t1 = (px.x - jeep.x - jeep.y * 0.196) / (jeep.y * 0.055), t2 = (px.x - jeep.x - jeep.y * 0.765) / (jeep.y * 0.055);
  float tread = exp(-t1 * t1) + exp(-t2 * t2);
  float vv = (v - contact) / 0.045;
  tread *= exp(-vv * vv);
  float shade = (1.0 - 0.80 * under) * (1.0 - 0.45 * thrown * day) * (1.0 - 0.85 * min(tread, 1.0));
  light *= shade;

  // street lamps at the poles
  float pole = mod(w.x - 150.0 + POLES * 0.5, POLES) - POLES * 0.5;
  float glow = exp(-pole * pole / 26000.0 - z * z / 38000.0);
  light += vec3(1.0, 0.60, 0.25) * glow * 2.3 * night * mix(shade, 1.0, 0.3);

  // headlights graze the stones; tail lights bleed behind
  float hx = (px.x - (jeep.x + jeep.y * 0.90)) / s, hz = z - 238.0;
  float cone = smoothstep(0.0, 26.0, hx) * exp(-hz * hz / (2.0 * pow(24.0 + 0.24 * max(hx, 0.0), 2.0)));
  float reach = cone / (1.0 + pow(hx / 260.0, 2.0));
  light += vec3(1.0, 0.90, 0.68) * reach * night * 6.0 * clamp(0.85 - n.x * 1.5, 0.15, 2.4);
  float tx = (jeep.x + jeep.y * 0.04 - px.x) / s;
  light += vec3(1.0, 0.07, 0.03) * night * 0.9 * smoothstep(-8.0, 10.0, tx) * exp(-max(tx, 0.0) / 70.0 - hz * hz / 5200.0);

  vec3 c = mat.rgb * light;

  // reflections. At this angle even dry tar shines a little
  float graze = mix(0.50, 0.26, v) * (0.75 + 0.25 * night);
  vec3 mirror = mix(skyLow, skyTop, 0.15 + 0.5 * v) * (0.9 * day + 0.5 * night);
  float far = mod(px.x + dist - 150.0 + POLES * 0.5, POLES) - POLES * 0.5 + n.x * 26.0;
  mirror += vec3(1.0, 0.62, 0.26) * night * 3.2 * exp(-far * far / 160.0) * (1.0 - 0.5 * v);
  float panes = texture2D(tex, vec2((px.x + dist * 0.17) / 620.0 + n.x * 0.02, 0.31)).a;
  mirror += vec3(1.0, 0.72, 0.36) * night * 0.9 * smoothstep(0.52, 0.72, panes);
  c = mix(c, mirror * shade, wet * graze);
  c += mirror * shade * damp * (1.0 - wet) * 0.055 * (0.4 + 1.2 * max(n.y + 0.4, 0.0));
  float gl = away * 6.5 + n.x * 1.1;
  c += sun * low * mat.a * exp(-gl * gl) * (0.25 + 1.3 * max(n.y + 0.25, 0.0) + 1.6 * wet) * 0.30 * shade * mix(0.4, 1.0, asphalt);

  c *= 1.0 - 0.18 * smoothstep(0.8, 1.0, v);
  c = c * (2.51 * c + 0.03) / (c * (2.43 * c + 0.59) + 0.14);          // filmic curve
  c = pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2));

  // two inks and a line screen
  float lum = dot(c, vec3(0.3, 0.59, 0.11));
  float tone = clamp(lum * 1.45 - 0.06, 0.0, 1.0);
  float line = abs(fract(px.y / 5.0 + 0.22 * n.y) - 0.5) * 2.0;
  float on = smoothstep(line - 0.22, line + 0.22, tone);
  vec3 stock = mix(vec3(1.0, 0.82, 0.78), vec3(0.95, 0.55, 0.50), 0.55 * night);
  float warm = smoothstep(0.10, 0.30, c.r - c.b) * asphalt;
  stock = mix(stock, vec3(1.0, 0.70, 0.22), warm * night);
  c = mix(mix(vec3(0.051, 0.231, 0.196), vec3(0.016, 0.110, 0.090), night), stock, on * (0.62 + 0.38 * tone));
  c += (hash(px.x * 1.7 + px.y * 91.3) - 0.5) / 255.0;
  gl_FragColor = vec4(c, 1.0);
}`;

/** One tileable 512px texture holding every noise the shader needs. */
function noise() {
  const N = 512;
  let seed = 90210;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const layer = (cells: number) => {
    const g = Float32Array.from({ length: cells * cells }, rand);
    const k = cells / N;
    const out = new Float32Array(N * N);
    for (let y = 0; y < N; y++) {
      const fy = y * k, y0 = fy | 0, ty = fy - y0, uy = ty * ty * (3 - 2 * ty);
      const r0 = y0 * cells, r1 = ((y0 + 1) % cells) * cells;
      for (let x = 0; x < N; x++) {
        const fx = x * k, x0 = fx | 0, tx = fx - x0, ux = tx * tx * (3 - 2 * tx), x1 = (x0 + 1) % cells;
        const a = g[r0 + x0] + (g[r0 + x1] - g[r0 + x0]) * ux;
        const b = g[r1 + x0] + (g[r1 + x1] - g[r1 + x0]) * ux;
        out[y * N + x] = a + (b - a) * uy;
      }
    }
    return out;
  };
  const [f1, f2, f3] = [256, 128, 64].map(layer);
  const [c1, c2, c3, c4] = [8, 16, 32, 64].map(layer);
  const h = f1.map((v, i) => v * 0.55 + f2[i] * 0.3 + f3[i] * 0.15);
  const px = new Uint8Array(N * N * 4);
  const byte = (v: number) => Math.max(0, Math.min(255, v * 255));
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x;
    px[i * 4] = byte((h[i] - 0.5) * 1.5 + 0.5);
    px[i * 4 + 1] = byte(0.5 + (h[y * N + ((x + 1) % N)] - h[i]) * 1.6);
    px[i * 4 + 2] = byte(0.5 + (h[((y + 1) % N) * N + x] - h[i]) * 1.6);
    px[i * 4 + 3] = byte((c1[i] * 0.5 + c2[i] * 0.27 + c3[i] * 0.15 + c4[i] * 0.08 - 0.5) * 1.5 + 0.5);
  }
  return { N, px };
}

function setup(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, depth: false, powerPreference: "low-power" });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    gl.attachShader(program, sh);
    gl.deleteShader(sh);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(p);
  gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);

  const { N, px } = noise();
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, px);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
  if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);

  const at: Record<string, WebGLUniformLocation | null> = {};
  const u = (name: string) => (at[name] ??= gl.getUniformLocation(program, name));
  return {
    size(w: number, h: number, ratio: number) {
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(u("res"), w, h);
      gl.uniform1f(u("ratio"), ratio);
    },
    set: (name: string, ...v: number[]) => {
      if (v.length === 1) gl.uniform1f(u(name), v[0]);
      else if (v.length === 2) gl.uniform2f(u(name), v[0], v[1]);
      else gl.uniform3f(u(name), v[0], v[1], v[2]);
    },
    draw: () => gl.drawArrays(gl.TRIANGLES, 0, 3),
    /** Milliseconds for one frame at full motion blur, best of three. Reading a pixel back waits for the GPU. */
    cost() {
      const pixel = new Uint8Array(4);
      let best = Infinity;
      gl.uniform1f(u("blur"), 40);
      gl.viewport(0, 0, 1, 1); // compile on a single pixel, untimed
      for (let i = 0; i < 4; i++) {
        const t = performance.now();
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
        gl.viewport(0, 0, canvas.width, canvas.height);
        if (i) best = Math.min(best, performance.now() - t);
        if (i && best > BUDGET * 4) break; // hopeless: don't hold the page up
      }
      return best;
    },
    free() { gl.deleteTexture(texture); gl.deleteBuffer(quad); gl.deleteProgram(program); },
  };
}

/** "#rrggbb" or "rgba(…)" to linear light. */
function linear(c: string) {
  const rgb = c[0] === "#"
    ? [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))
    : (c.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number);
  return rgb.map((v) => (v / 255) ** 2.2);
}
const skyLow = transform(T, SKY_LOW);
const skyTop = transform(T, SKY_TOP);
/* Direct sun over the day: warm and weak at dawn, white at noon, gone by night. */
const SUN_T = [0, 0.1, 0.36, 0.6, 0.72, 0.8];
const sunR = transform(SUN_T, [1.5, 1.9, 2.3, 2.3, 1.7, 0]);
const sunG = transform(SUN_T, [1.0, 1.65, 2.15, 1.85, 0.95, 0]);
const sunB = transform(SUN_T, [0.72, 1.3, 1.95, 1.35, 0.66, 0]);
const sunLow = transform([0, 0.12, 0.3, 0.52, 0.7, 0.8], [1, 0.6, 0, 0.2, 1, 0]);
const nightAt = transform([0.68, 0.84], [0, 1]);

export default function Road({ progress, distance, speed, jeepX, jeepScale }: {
  progress: MotionValue<number>;
  distance: MotionValue<number>;
  speed: MotionValue<number>;
  jeepX: MotionValue<string>;
  jeepScale: MotionValue<number>;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const strip = canvas?.parentElement;
    if (!canvas || !strip) return;
    const gl = setup(canvas);
    if (!gl) return;
    let w = 0;
    let jeepW = 0;

    const draw = () => {
      if (!w) return;
      const p = progress.get();
      gl.set("dist", distance.get());
      gl.set("blur", Math.min(60, Math.abs(speed.get()) / 75));
      gl.set("jeep", (parseFloat(jeepX.get()) / 100) * w, jeepW * jeepScale.get());
      gl.set("skyLow", ...linear(skyLow(p)));
      gl.set("skyTop", ...linear(skyTop(p)));
      gl.set("sun", sunR(p), sunG(p), sunB(p));
      gl.set("sunX", w * (0.76 - 0.64 * Math.min(1, p / 0.74)));
      gl.set("low", sunLow(p));
      gl.set("night", nightAt(p));
      gl.draw();
    };
    // Same frame as the transforms around it, or the pavement slips against the poles.
    const queue = () => frame.render(draw);

    const measure = () => {
      const h = strip.clientHeight;
      w = strip.clientWidth;
      const jeep = document.querySelector<HTMLElement>(".jeep");
      jeepW = jeep?.offsetWidth ?? 0;
      const foot = jeep ? parseFloat(getComputedStyle(jeep).bottom) : 0;
      gl.size(w, h, Math.min(devicePixelRatio, 1.5));
      gl.set("contact", 1 - (foot + jeepW * 0.006) / h);
      queue();
    };
    const ro = new ResizeObserver(measure);
    measure();
    if (gl.cost() > BUDGET) { cancelFrame(draw); gl.free(); return; }
    ro.observe(strip);
    strip.classList.add("is-real");
    const lost = () => strip.classList.remove("is-real");
    canvas.addEventListener("webglcontextlost", lost);
    const offs = [progress, distance, speed, jeepX, jeepScale].map((m: MotionValue) => m.on("change", queue));
    return () => {
      offs.forEach((off) => off());
      ro.disconnect();
      cancelFrame(draw);
      canvas.removeEventListener("webglcontextlost", lost);
      strip.classList.remove("is-real");
      gl.free();
    };
  }, [progress, distance, speed, jeepX, jeepScale]);

  return <canvas ref={ref} />;
}
