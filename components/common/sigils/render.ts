import lines from "./lines.json";
import { bayer, block, type Plate, type View } from "./screen";

// Traced contour coordinates and print parameters from Matthew Hamilton's
// https://www.matthewhamilton.dev/print.js (1601 × 983, two passes per region).
const threshold = Float32Array.from({ length: 64 }, (_, i) => bayer(i % 8, i >> 3));
const ease = (v: number) => v * v * (3 - 2 * v);
const unit = (v: number) => Math.min(1, Math.max(0, v));

function hash(n: number) {
  n = Math.imul(n ^ (n >>> 16), 0x7feb352d);
  n = Math.imul(n ^ (n >>> 15), 0x846ca68b);
  return ((n ^ (n >>> 16)) >>> 0) / 2 ** 32;
}

function noise(x: number, y: number) {
  const i = Math.floor(x), j = Math.floor(y);
  const a = ease(x - i), b = ease(y - j);
  const row = (k: number) => {
    const seed = Math.imul(19349663, k);
    return hash(seed ^ Math.imul(73856093, i)) * (1 - a) + hash(seed ^ Math.imul(73856093, i + 1)) * a;
  };
  return row(j) * (1 - b) + row(j + 1) * b;
}

// Print one coarse patch of mottled grain for several fine contour pixels.
function patch(x: number, y: number, margin: number, seed: number) {
  const u = x / 163, v = y / 164;
  const s = u + noise(v + 5, u * 1.3) * 0.84, t = v + noise(u + 6, v * 0.8) * 0.66;
  const shade = noise(s, t) * 0.42 + noise(t * 2.3, s * 2.4) * 0.32 +
    noise(s * 5.8, t * 6.7) * 0.17 + noise(u * 20, v * 29) * 0.09;
  const edge = ease(unit((margin + 22) / 85));
  const exposure = 0.25 + 0.75 * edge;
  const grain = Math.fround(hash(seed + 560));
  const weight = noise(x / 27, y / 17) * 0.58 + noise(y / 6, x / 8) * 0.42;
  return {
    grain,
    density: Math.fround(exposure * unit(0.042 + (shade - 0.47) * 1.58) ** 2) * (0.64 + grain * 0.84),
    scatter: 0.05 + 0.19 * Math.fround(0.21 + 0.79 * exposure),
    pressure: Math.fround((0.81 + edge * 0.19) * (0.55 + weight * 0.87)),
  };
}

export function render({ width, height, ratio, dark }: View): Plate {
  const w = Math.round(width * ratio), h = Math.round(height * ratio);
  const surface = typeof OffscreenCanvas === "function"
    ? new OffscreenCanvas(w, h)
    : Object.assign(document.createElement("canvas"), { width: w, height: h });
  const ctx = surface.getContext("2d", { willReadFrequently: true })!;
  const sx = Math.max(width, height) / 1601, sy = Math.min(width, height) / 983;
  const scale = Math.sqrt(sx * sy);
  ctx.scale(ratio, ratio);
  if (height > width) {
    ctx.translate(width, 0);
    ctx.rotate(Math.PI / 2);
  }
  ctx.scale(sx, sy);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  lines.forEach((d, i) => {
    ctx.lineWidth = i % 2 ? Math.max(1.93, 1.55 / scale) : Math.max(1.66, 1.35 / scale);
    ctx.globalAlpha = i % 2 ? 1 : 0.56;
    ctx.stroke(new Path2D(d));
  });

  const image = ctx.getImageData(0, 0, w, h);
  const pixels = image.data;
  const dots = new Map<number, number[]>();
  const stride = Math.ceil(width / block);
  const pitch = Math.max(2.55, Math.sqrt(width * height / 510000));
  const spacing = pitch * ratio;
  const cell = Math.max(1, Math.round(ratio));
  const margin = Math.max(16, (width - 560) / 2);
  const cols = Math.ceil(width / pitch);

  // Traverse patches in rows, retaining just the current patch. The separate
  // index excludes grain so the pointer only relights actual pen strokes.
  for (let j = 0; j * spacing < h; j++) {
    for (let i = 0; i * spacing < w; i++) {
      const cx = pitch * (i + 0.5);
      const { grain, density, pressure, scatter } = patch(cx, pitch * (j + 0.5),
        margin - Math.min(cx, width - cx), j * cols + i);
      const spotted = threshold[(j & 7) * 8 + (i & 7)] < density * 1.18;
      const right = Math.min(w, (i + 1) * spacing), bottom = Math.min(h, (j + 1) * spacing);
      for (let y = Math.ceil(j * spacing); y < bottom; y++) {
        const dy = ((y + 0.5) / spacing - j - 0.5) ** 2;
        for (let x = Math.ceil(i * spacing); x < right; x++) {
          const p = 4 * (y * w + x);
          const n = hash(p);
          const rank = threshold[(y & 7) * 8 + (x & 7)];
          let alpha = rank < scatter * (n + 0.37) ? (dark ? 11 : 13) : 0;
          if (rank < density * (0.34 + n * 0.65)) alpha = dark ? 34 : 42;
          if (spotted && Math.fround(((x + 0.5) / spacing - i - 0.5) ** 2) + dy < 0.083) {
            alpha = dark ? 63 : 64;
          }
          const coverage = pixels[p + 3] / 255;
          const inkRank = threshold[((y / cell) & 7) * 8 + ((x / cell) & 7)];
          if (coverage && inkRank < Math.sqrt(coverage) * (0.28 + grain * 0.16 + n * 0.06)) {
            alpha = (dark ? 124 : 120) * pressure * (0.56 + coverage * 0.44);
            const key = Math.floor(y / (block * ratio)) * stride + Math.floor(x / (block * ratio));
            const indices = dots.get(key);
            if (indices) indices.push(p);
            else dots.set(key, [p]);
          }
          // The wave renderer supplies the color for both grain and strokes.
          pixels[p + 3] = alpha;
        }
      }
    }
  }
  return { image, dots };
}
