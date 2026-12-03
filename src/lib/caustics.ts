/**
 * 焦散水波纹 WebGL2 / WebGL1 着色器引擎
 * 改编自 Leonxlnx/taste-skill (MIT License) 的 caustics/effect.js 与 fx.js OKLab 调色管线：
 * - 契合「水母绘日记」主题：用 Voronoi 细胞折射网格模拟透过水面落于画纸的柔光波纹；
 * - 内置 calmMask 静区：确保标题与文案区保持沉静清晰，绝不干扰文字阅读；
 * - 完整 GPU 节制：DPR 封顶 1.5、离屏与隐藏标签页自动休眠、prefers-reduced-motion 仅绘制一帧静画、无 WebGL 时平滑回退 CSS 柔晕。
 */

export interface CausticsPalette {
  bg: string
  ink: string
  accent: string
}

export interface CausticsParams {
  scale?: number
  sharpness?: number
  speed?: number
  intensity?: number
  distortion?: number
  depth?: number
  calm?: number
  calmX?: number
  calmY?: number
  seed?: number
  maxDpr?: number
  fps?: number
  still?: number
}

export interface CausticsController {
  setPalette: (palette: CausticsPalette) => void
  destroy: () => void
}

type Vec3 = [number, number, number]

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
const toLin = (v: number) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4))
const toGam = (v: number) => (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055)

function hexToRgb(hex: string): Vec3 {
  let h = hex.trim().replace(/^#/, '')
  if (h.length === 3 || h.length === 4) {
    h = h
      .slice(0, 3)
      .split('')
      .map((c) => c + c)
      .join('')
  }
  const n = parseInt(h.slice(0, 6), 16)
  if (!Number.isFinite(n)) return [0.98, 0.97, 0.95]
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}

function rgbToHex([r, g, b]: Vec3): string {
  return (
    '#' +
    [r, g, b]
      .map((v) =>
        Math.round(clamp(v, 0, 1) * 255)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  )
}

function rgbToLab(rgb: Vec3): Vec3 {
  const [r, g, b] = rgb.map(toLin)
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ]
}

function labToLinear([L, a, b]: Vec3): Vec3 {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ]
}

const inGamut = (lin: Vec3) => lin.every((v) => v >= -1e-4 && v <= 1 + 1e-4)

function labToRgb(labVal: Vec3): Vec3 {
  let lin = labToLinear(labVal)
  if (!inGamut(lin)) {
    const L = clamp(labVal[0], 0, 1)
    let lo = 0
    let hi = 1
    for (let i = 0; i < 16; i++) {
      const k = (lo + hi) / 2
      if (inGamut(labToLinear([L, labVal[1] * k, labVal[2] * k]))) lo = k
      else hi = k
    }
    lin = labToLinear([L, labVal[1] * lo, labVal[2] * lo])
  }
  return [toGam(clamp(lin[0], 0, 1)), toGam(clamp(lin[1], 0, 1)), toGam(clamp(lin[2], 0, 1))]
}

const toLab = (hex: string): Vec3 => rgbToLab(hexToRgb(hex))
const fromLab = (labVal: Vec3): string => rgbToHex(labToRgb(labVal))

function toLch(hex: string): Vec3 {
  const [L, a, b] = toLab(hex)
  return [L, Math.hypot(a, b), ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360]
}

function fromLch([L, C, h]: Vec3): string {
  const rad = (h * Math.PI) / 180
  return fromLab([L, C * Math.cos(rad), C * Math.sin(rad)])
}

function mixLab(a: string, b: string, t: number): string {
  const A = toLab(a)
  const B = toLab(b)
  return fromLab([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t])
}

function deriveCausticsTones(palette: CausticsPalette): { deep: string; shallow: string; light: string } {
  const [Lb, Cb, hb] = toLch(palette.bg)
  const [, Ca, ha] = toLch(palette.accent)
  if (Lb < 0.6) {
    // 夜间书桌暗色模式：在深可可底色上晕开柔和月光与极淡樱粉水光
    const deep = fromLch([Math.max(0.06, Lb - 0.022), Cb, hb])
    const shallow = fromLch([Lb + 0.036, Math.max(Cb * 1.1, 0.012), hb])
    const pale = fromLch([0.86, Math.min(0.045, Ca * 0.45 + 0.012), ha])
    const light = mixLab(pale, palette.ink, 0.22)
    return { deep, shallow, light }
  }
  // 温柔亮色手账模式：以暖奶白画纸为基调，揉入极浅的晨光水波与柔粉高光
  const deep = fromLch([Lb - 0.042, Math.min(0.035, Cb * 1.15 + 0.008), hb])
  const shallow = fromLch([Lb - 0.008, Cb, hb])
  const warmSun = fromLch([Math.min(0.996, Lb + 0.085), Cb * 0.38, hb])
  const light = mixLab(warmSun, fromLch([0.96, Math.min(0.032, Ca * 0.35), ha]), 0.22)
  return { deep, shallow, light }
}

const VERT2 = `#version 300 es
in vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }`

const VERT1 = `attribute vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }`

const GLSL_PRELUDE = `
#if __VERSION__ >= 300
out vec4 fxColor;
uint fx_u32(uint x) { x ^= x >> 16; x *= 0x7feb352du; x ^= x >> 15; x *= 0x846ca68bu; x ^= x >> 16; return x; }
float fx_hash(vec2 p) {
  uvec2 q = uvec2(ivec2(floor(p)) + ivec2(8192));
  return float(fx_u32(q.x + fx_u32(q.y + fx_u32(uint(u_seed) + 1u)))) * (1.0 / 4294967295.0);
}
#else
#define fxColor gl_FragColor
float fx_hash(vec2 p) {
  p = mod(floor(p), 1024.0);
  vec3 q = fract(vec3(p.x, p.y, p.x + p.y) * vec3(0.1031, 0.11369, 0.13787) + fract(u_seed * 0.00731));
  q += dot(q, q.yzx + 31.32);
  return fract((q.x + q.y) * q.z);
}
#endif
const float FX_TAU = 6.28318530718;
vec2 fx_hash2(vec2 p) { return vec2(fx_hash(p), fx_hash(p + vec2(37.0, 91.0))); }
vec2 fx_grad(vec2 i) { float a = fx_hash(i) * FX_TAU; return vec2(cos(a), sin(a)); }
float fx_noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = dot(fx_grad(i), f);
  float b = dot(fx_grad(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0));
  float c = dot(fx_grad(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0));
  float d = dot(fx_grad(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
float fx_fbm(vec2 p) {
  float s = fx_noise(p);
  p = mat2(1.6, 1.2, -1.2, 1.6) * p + 11.3;
  s += 0.5 * fx_noise(p);
  p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.7;
  s += 0.25 * fx_noise(p);
  return s / 1.2;
}
float fx_ign(vec2 px) { return fract(52.9829189 * fract(dot(px, vec2(0.06711056, 0.00583715)))); }
float fx_grain(vec2 px, float frame) {
  vec2 o = vec2(frame * 41.0, frame * 73.0);
  return fx_hash(px + o) + fx_hash(px + o + vec2(1913.0, 2741.0)) - 1.0;
}
vec3 fx_srgb(vec3 c) {
  c = clamp(c, 0.0, 1.0);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}
vec3 fx_rgb(vec3 lab) {
  vec3 lms = vec3(
    lab.x + 0.3963377774 * lab.y + 0.2158037573 * lab.z,
    lab.x - 0.1055613458 * lab.y - 0.0638541728 * lab.z,
    lab.x - 0.0894841775 * lab.y - 1.2914855480 * lab.z
  );
  lms = lms * lms * lms;
  vec3 c = vec3(
    dot(lms, vec3(4.0767416621, -3.3077115913, 0.2309699292)),
    dot(lms, vec3(-1.2684380046, 2.6097574011, -0.3413193965)),
    dot(lms, vec3(-0.0041960863, -0.7034186147, 1.7076147010))
  );
  return fx_srgb(c);
}
vec3 fx_dither(vec3 c) {
  float n = fx_hash(gl_FragCoord.xy + vec2(3.0, 7.0)) + fx_ign(gl_FragCoord.xy) - 1.0;
  return c + n / 255.0;
}
vec2 fx_uv() { return vec2(gl_FragCoord.x / u_res.x, 1.0 - gl_FragCoord.y / u_res.y); }
`

const CAUSTICS_FRAG = `
#if __VERSION__ >= 300
vec2 cellRand(vec2 id) {
  uvec2 c = uvec2(ivec2(id) + ivec2(8192));
  uint h = fx_u32((c.x * 1597334677u) ^ (c.y * 3812015801u) ^ (uint(u_seed) * 2654435769u));
  return vec2(float(h & 65535u), float(h >> 16u)) * (1.0 / 65535.0);
}
#else
vec2 cellRand(vec2 id) { return fx_hash2(id); }
#endif

vec2 cpt(vec2 id, float t) {
  vec2 h = cellRand(id);
  return 0.5 + 0.36 * vec2(sin(t * (0.7 + 0.6 * h.x) + FX_TAU * h.y), cos(t * (0.6 + 0.6 * h.y) + FX_TAU * h.x));
}

vec2 edgeDist(vec2 p, float t) {
  vec2 i = floor(p), f = fract(p);
  float f1 = 9.0, f2 = 9.0, f3 = 9.0;
  for (int yy = -1; yy <= 1; yy++) {
    for (int xx = -1; xx <= 1; xx++) {
      vec2 g = vec2(float(xx), float(yy));
      vec2 o = g + cpt(i + g, t) - f;
      float d = dot(o, o);
      if (d < f1) { f3 = f2; f2 = f1; f1 = d; }
      else if (d < f2) { f3 = f2; f2 = d; }
      else if (d < f3) { f3 = d; }
    }
  }
  float s1 = sqrt(f1);
  return vec2(sqrt(f2) - s1, sqrt(f3) - s1);
}

float calmMask(vec2 uv) {
  vec2 d = (uv - vec2(u_calmX, u_calmY)) * vec2(u_res.x / u_res.y, 1.0);
  vec2 R = vec2(0.36 + 0.42 * u_calm, 0.18 + 0.16 * u_calm);
  return 1.0 - smoothstep(0.75, 1.35, length(d / R));
}

void main() {
  vec2 uv = fx_uv();
  vec2 P = vec2(uv.x * u_res.x / u_res.y, uv.y);
  float t = u_time * u_speed + u_seed * 0.173;

  vec2 q = P * u_scale + u_seed * 0.0131;
  vec2 w1 = vec2(fx_noise(q * 0.33 + vec2(t * 0.2, 1.7)), fx_noise(q * 0.33 + vec2(4.1, -t * 0.18)));
  vec2 w2 = vec2(fx_noise(q * 0.8 + vec2(-t * 0.27, 8.3)), fx_noise(q * 0.8 + vec2(2.9, t * 0.25)));
  q += (w1 + 0.75 * w2) * u_distortion * 1.35;
  vec2 e = edgeDist(q, t * 1.15);

  float F = smoothstep(-0.35, 0.42, fx_fbm(P * 1.2 + vec2(t * 0.05, -t * 0.04) + 7.0));
  float jn = 1.0 - smoothstep(0.0, 0.32, e.y);
  float pxc = u_scale / max(u_res.y, 1.0);

  float wc = max(mix(0.004, 0.03, F) * (1.0 + 1.15 * jn * F), 1.2 * pxc);
  float core = pow(1.0 - smoothstep(0.0, wc, e.x), 0.35 * u_sharpness + 0.6) * smoothstep(0.15, 0.7, F);
  float sw = mix(0.06, 0.025, F);
  float soft = exp(-e.x * e.x / (sw * sw)) * mix(0.2, 0.4, F);
  float tail = pow(wc / (e.x + wc), 1.5) * 0.28 * F;
  float rim = exp(-e.x * 3.5) * 0.07;
  float I = (core + soft + tail + rim) * (1.0 + 0.75 * jn * F);

  float patchy = smoothstep(-0.5, 0.5, fx_fbm(P * 0.55 + vec2(-t * 0.03, t * 0.022) + 3.0));
  I *= mix(1.0 - 0.82 * u_depth, 1.0, patchy);
  float cm = calmMask(uv) * smoothstep(0.0, 0.35, u_calm);
  I *= (1.0 - 0.94 * cm) * u_intensity;

  vec3 ground = mix(u_deep, u_shallow, mix(0.5, patchy, u_depth));
  ground = mix(ground, u_shallow, cm * 0.82);
  vec3 col = mix(ground, u_light, clamp(I, 0.0, 1.0));
  col.x += fx_grain(gl_FragCoord.xy, floor(u_time * 18.0)) * 0.0045;
  fxColor = vec4(fx_dither(fx_rgb(col)), 1.0);
}
`

function buildFragmentSource(gl2: boolean): string {
  const header = `${gl2 ? '#version 300 es\n' : ''}#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform float u_time;
uniform vec2 u_res;
uniform float u_seed;
uniform float u_scale;
uniform float u_sharpness;
uniform float u_speed;
uniform float u_intensity;
uniform float u_distortion;
uniform float u_depth;
uniform float u_calm;
uniform float u_calmX;
uniform float u_calmY;
uniform vec3 u_deep;
uniform vec3 u_shallow;
uniform vec3 u_light;
`
  return header + GLSL_PRELUDE + '\n' + CAUSTICS_FRAG
}

function compileShader(
  gl: WebGLRenderingContext | WebGL2RenderingContext,
  type: number,
  source: string,
): WebGLShader | null {
  const sh = gl.createShader(type)
  if (!sh) return null
  gl.shaderSource(sh, source)
  gl.compileShader(sh)
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS) && !gl.isContextLost()) {
    gl.deleteShader(sh)
    return null
  }
  return sh
}

function applyFallbackBackground(el: HTMLElement, palette: CausticsPalette) {
  const tones = deriveCausticsTones(palette)
  el.style.background = `radial-gradient(64% 56% at 78% 28%, ${mixLab(tones.shallow, tones.light, 0.45)}, transparent 74%), radial-gradient(52% 46% at 24% 84%, ${tones.shallow}, transparent 72%), ${tones.deep}`
}

export function mountCaustics(
  host: HTMLElement,
  initialPalette: CausticsPalette,
  options: CausticsParams = {},
): CausticsController {
  const cfg = {
    scale: options.scale ?? 4.6,
    sharpness: options.sharpness ?? 2.6,
    speed: options.speed ?? 0.13,
    intensity: options.intensity ?? 0.58,
    distortion: options.distortion ?? 0.56,
    depth: options.depth ?? 0.52,
    calm: options.calm ?? 0.62,
    calmX: options.calmX ?? 0.28,
    calmY: options.calmY ?? 0.52,
    seed: options.seed ?? 17,
    maxDpr: options.maxDpr ?? 1.5,
    fps: options.fps ?? 45,
    still: options.still ?? 5.0,
  }

  let palette = initialPalette
  let destroyed = false
  let inView = true
  let dirty = true
  let rafId = 0
  let lastFrame = 0
  let elapsed = 0
  let fallback = false

  const reducedMql = window.matchMedia?.('(prefers-reduced-motion: reduce)') ?? null
  const isReduced = () => Boolean(reducedMql?.matches)

  const canvas = document.createElement('canvas')
  canvas.className = 'caustics-canvas'
  canvas.setAttribute('aria-hidden', 'true')
  const attrs: WebGLContextAttributes = {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    preserveDrawingBuffer: false,
    powerPreference: 'default',
  }

  let gl: WebGLRenderingContext | WebGL2RenderingContext | null = null
  let gl2 = false
  try {
    const ctx2 = canvas.getContext('webgl2', attrs)
    if (ctx2) {
      gl = ctx2
      gl2 = true
    } else {
      gl = canvas.getContext('webgl', attrs)
    }
  } catch {
    gl = null
  }

  let program: WebGLProgram | null = null
  let buffer: WebGLBuffer | null = null
  const locs: Record<string, WebGLUniformLocation | null> = {}

  if (gl) {
    const vs = compileShader(gl, gl.VERTEX_SHADER, gl2 ? VERT2 : VERT1)
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, buildFragmentSource(gl2))
    if (vs && fs) {
      program = gl.createProgram()
      if (program) {
        gl.attachShader(program, vs)
        gl.attachShader(program, fs)
        gl.bindAttribLocation(program, 0, 'a_pos')
        gl.linkProgram(program)
        gl.deleteShader(vs)
        gl.deleteShader(fs)
        if (!gl.getProgramParameter(program, gl.LINK_STATUS) && !gl.isContextLost()) {
          gl.deleteProgram(program)
          program = null
        }
      }
    } else {
      if (vs) gl.deleteShader(vs)
      if (fs) gl.deleteShader(fs)
    }
  }

  if (!gl || !program) {
    fallback = true
    applyFallbackBackground(host, palette)
  } else {
    buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)

    const uniformNames = [
      'u_time',
      'u_res',
      'u_seed',
      'u_scale',
      'u_sharpness',
      'u_speed',
      'u_intensity',
      'u_distortion',
      'u_depth',
      'u_calm',
      'u_calmX',
      'u_calmY',
      'u_deep',
      'u_shallow',
      'u_light',
    ]
    for (const name of uniformNames) {
      locs[name] = gl.getUniformLocation(program, name)
    }
    host.appendChild(canvas)
  }

  const drawFrame = (timeSec: number) => {
    if (destroyed || fallback || !gl || !program || gl.isContextLost()) return
    const width = host.clientWidth
    const height = host.clientHeight
    if (width < 2 || height < 2) return

    const dpr = Math.min(window.devicePixelRatio || 1, cfg.maxDpr)
    const targetW = Math.max(1, Math.round(width * dpr))
    const targetH = Math.max(1, Math.round(height * dpr))
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW
      canvas.height = targetH
      dirty = true
    }

    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.useProgram(program)

    if (dirty) {
      const tones = deriveCausticsTones(palette)
      const deepLab = toLab(tones.deep)
      const shallowLab = toLab(tones.shallow)
      const lightLab = toLab(tones.light)
      gl.uniform1f(locs.u_seed, cfg.seed)
      gl.uniform1f(locs.u_scale, cfg.scale)
      gl.uniform1f(locs.u_sharpness, cfg.sharpness)
      gl.uniform1f(locs.u_speed, cfg.speed)
      gl.uniform1f(locs.u_intensity, cfg.intensity)
      gl.uniform1f(locs.u_distortion, cfg.distortion)
      gl.uniform1f(locs.u_depth, cfg.depth)
      gl.uniform1f(locs.u_calm, cfg.calm)
      gl.uniform1f(locs.u_calmX, cfg.calmX)
      gl.uniform1f(locs.u_calmY, cfg.calmY)
      gl.uniform3f(locs.u_deep, deepLab[0], deepLab[1], deepLab[2])
      gl.uniform3f(locs.u_shallow, shallowLab[0], shallowLab[1], shallowLab[2])
      gl.uniform3f(locs.u_light, lightLab[0], lightLab[1], lightLab[2])
      dirty = false
    }

    gl.uniform1f(locs.u_time, timeSec)
    gl.uniform2f(locs.u_res, canvas.width, canvas.height)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    if (!canvas.classList.contains('is-ready')) {
      canvas.classList.add('is-ready')
    }
  }

  const stopLoop = () => {
    if (rafId) {
      cancelAnimationFrame(rafId)
      rafId = 0
    }
  }

  const minFrameMs = 1000 / Math.max(15, cfg.fps)

  const tick = (now: number) => {
    rafId = 0
    if (destroyed || fallback || !inView || document.hidden || isReduced()) return
    if (lastFrame === 0) lastFrame = now
    const deltaMs = now - lastFrame
    if (deltaMs >= minFrameMs) {
      elapsed += Math.min(deltaMs, 100) / 1000
      lastFrame = now
      drawFrame(elapsed)
    }
    rafId = requestAnimationFrame(tick)
  }

  const syncLoop = () => {
    if (destroyed || fallback) return
    if (isReduced()) {
      stopLoop()
      drawFrame(cfg.still)
      return
    }
    if (inView && !document.hidden) {
      if (!rafId) {
        lastFrame = 0
        rafId = requestAnimationFrame(tick)
      }
    } else {
      stopLoop()
    }
  }

  const ro = new ResizeObserver(() => {
    if (fallback) {
      applyFallbackBackground(host, palette)
      return
    }
    dirty = true
    drawFrame(isReduced() ? cfg.still : elapsed)
  })
  ro.observe(host)

  const io = new IntersectionObserver(
    (entries) => {
      inView = entries[0]?.isIntersecting ?? true
      syncLoop()
    },
    { rootMargin: '12% 0px' },
  )
  io.observe(host)

  const onVisibility = () => syncLoop()
  const onReducedChange = () => syncLoop()
  document.addEventListener('visibilitychange', onVisibility)
  reducedMql?.addEventListener?.('change', onReducedChange)

  if (!fallback) {
    drawFrame(isReduced() ? cfg.still : 0)
    syncLoop()
  }

  return {
    setPalette(next: CausticsPalette) {
      palette = next
      if (fallback) {
        applyFallbackBackground(host, palette)
        return
      }
      dirty = true
      drawFrame(isReduced() ? cfg.still : elapsed)
    },
    destroy() {
      destroyed = true
      stopLoop()
      ro.disconnect()
      io.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      reducedMql?.removeEventListener?.('change', onReducedChange)
      if (gl && !gl.isContextLost()) {
        try {
          if (program) gl.deleteProgram(program)
          if (buffer) gl.deleteBuffer(buffer)
          gl.getExtension('WEBGL_lose_context')?.loseContext()
        } catch {
          // 忽略上下文释放异常
        }
      }
      canvas.remove()
      if (fallback) host.style.background = ''
    },
  }
}
