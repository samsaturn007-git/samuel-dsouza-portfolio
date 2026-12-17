/* RED HORSE — a horse made of fire on a rock above a dark sea, in type.
   Vanilla JS, same method as the angel and the crosses. The picture is a small map (horse-art.js):
   red is light, green is how much of each pixel is fire, blue is that again but blurred.
   Every frame each character cell looks up the map through a moving warp:
   the mane and tail stream like flame, the whole outline licks upward, the head nods and the
   lifted foreleg paws, heat runs up through the body, the star on the shoulder turns and flashes,
   cloud crosses the sky, the sea moves, and embers rise off the horse and go out.
   The pointer is a wind that pushes the picture around; a click makes the fire flare. */
// Adapted from Koshish Shrestha's Red Horse study:
 // https://koshish.dev/studies/ascii-red-horse/horse.js
/** @param {HTMLCanvasElement} cv */
export function mountHorse(cv, blue = false, compact = false) {
const events = new AbortController();
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let visible = false, drawable = false, raf = 0;


const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const rnd = (a, b) => a + Math.random() * (b - a);

const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

const ctx = cv.getContext('2d');
const bgc = document.createElement('canvas'), bgx = bgc.getContext('2d');
const g1 = document.createElement('canvas'), g1x = g1.getContext('2d');
const g2 = document.createElement('canvas'), g2x = g2.getContext('2d');
const stageEl = cv;

/* ───────────────────────── the picture ───────────────────────── */
const MW = 331, MH = 474;
let LUMA = null, FIRE = null, NEAR = null, FLOW = null, HAIR = null, PROF_L = null, PROF_R = null;
const STAR = { x: 232, y: 233 };              // the star on the shoulder
const SEA_Y = 352;                            // the horizon
// the two parts that move as a piece: each turns a little about a joint
const LIMBS = [
  { px: 212, py: 168, seg: [171, 192, 186, 124], r0: 20, r1: 40, th: 0, cos: 1, sin: 0, W: null },   // head, about the neck
  { px: 205, py: 268, seg: [203, 276, 190, 302], r0: 7, r1: 15, th: 0, cos: 1, sin: 0, W: null },    // lifted foreleg below the knee
];
const firePts = [], hairPts = [];             // where embers come from

// two inks: the grey of the night, and fire. Each cell is a mix of the two by how much fire is in it.
function ramp(stops) {
  const out = new Uint8Array(256 * 3);
  for (let i = 0; i < 256; i++) {
    let k = 0; while (k < stops.length - 2 && i > stops[k + 1][0]) k++;
    const a = stops[k], b = stops[k + 1], f = clamp((i - a[0]) / (b[0] - a[0]), 0, 1);
    for (let c = 0; c < 3; c++) out[i * 3 + c] = lerp(a[c + 1], b[c + 1], f);
  }
  return out;
}
const GREY = ramp([[0, 0, 0, 0], [50, 34, 31, 36], [110, 96, 92, 100], [180, 176, 170, 178], [255, 255, 252, 250]]);
const FLAME = blue ? ramp([[0, 0, 3, 16], [70, 0, 32, 116], [130, 5, 95, 210], [185, 10, 158, 255], [228, 36, 202, 255], [255, 148, 238, 255]]) : ramp([[0, 14, 0, 0], [70, 110, 6, 4], [130, 206, 18, 8], [185, 255, 34, 12], [228, 255, 70, 22], [255, 255, 138, 70]]);
const NS = 9, INKS = new Array(256 * NS);     // ink strings, by light and by nine steps of fire
function ink(k, s) {
  const si = (s * (NS - 1) + 0.5) | 0, id = k * NS + si;
  let v = INKS[id];
  if (!v) { const f = si / (NS - 1), j = k * 3; v = INKS[id] = `rgb(${lerp(GREY[j], FLAME[j], f) | 0},${lerp(GREY[j + 1], FLAME[j + 1], f) | 0},${lerp(GREY[j + 2], FLAME[j + 2], f) | 0})`; }
  return v;
}
const RAMP = ' .`:-~=+*xo#%0@', NR = RAMP.length;
const SPARK = '0123456789', EMBER = "'`,*+.^";

/* ───────────────────────── state ───────────────────────── */
const REEL_W = 1080, REEL_H = 1920;
let reel = false, W = 0, H = 0, cw = 6, ch = 9, GW = 0, GH = 0, sc = 1, ox = 0, oy = 0;
let REV, DX, DY, VX, VY, PL, PG, bgImg;
let t0 = 0, last = 0, wind = 0;
let flare = 0, flareV = 0, nextFlare = 0, paw = 0, pawV = 0, nextPaw = 0, starFlash = 0;
const embers = [];
const ptr = { x: -1, y: -1, has: false };

const hash = (x, y) => { let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi;
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  return lerp(lerp(hash(xi, yi), hash(xi + 1, yi), fx), lerp(hash(xi, yi + 1), hash(xi + 1, yi + 1), fx), fy);
}
const fbm = (x, y) => noise(x, y) * 0.65 + noise(x * 2.1 + 9.2, y * 2.1 - 4.7) * 0.35;

const bil = (A, x, y) => {
  const xi = x | 0, yi = y | 0, fx = x - xi, fy = y - yi, i = yi * MW + xi;
  return lerp(lerp(A[i], A[i + 1], fx), lerp(A[i + MW], A[i + MW + 1], fx), fy);
};
// light and fire at a map point; left in sl and sf. Past the sides the night carries on in its own edge tone.
let sl = 0, sf = 0;
function sample(x, y) {
  const cy = clamp(y, 0, MH - 1.001), down = 1 - 0.5 * sstep(0, 90, Math.abs(y - cy));
  if (x < 0) { sl = lerp(bil(LUMA, 0, cy), PROF_L[cy | 0], sstep(0, 26, -x)) * (1 - 0.3 * sstep(0, MW, -x)) * down; sf = 0; return; }
  if (x > MW - 1.001) { const d = x - MW + 1; sl = lerp(bil(LUMA, MW - 1.001, cy), PROF_R[cy | 0], sstep(0, 26, d)) * (1 - 0.3 * sstep(0, MW, d)) * down; sf = 0; return; }
  sl = bil(LUMA, x, cy) * down; sf = cy === y ? bil(FIRE, x, cy) : 0;
}
const at = (A, x, y) => (x < 0 || y < 0 || x >= MW || y >= MH) ? 0 : A[(y | 0) * MW + (x | 0)];

/* ───────────────────────── layout ───────────────────────── */
function resize() {
  const r = stageEl.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
  drawable = reel || (r.width >= 1 && r.height >= 1);
  if (!drawable) return;
  if (reel) { W = REEL_W; H = REEL_H; cw = 8; ch = 12; }
  else { W = Math.max(2, Math.round(r.width * dpr)); H = Math.max(2, Math.round(r.height * dpr)); cw = clamp(r.width / (compact ? 85 : 58), 1, 6) * dpr; ch = cw * 1.5; }
  cv.width = W; cv.height = H;
  GW = Math.ceil(W / cw); GH = Math.ceil(H / ch);
  // whole picture always in frame; past its edges the sky and the sea just carry on
  const pictureHeight = Math.max(1, H - (compact ? 0 : 92 * dpr));
  sc = Math.min(W / MW, pictureHeight / MH);
  ox = (W - MW * sc) / 2;
  oy = (pictureHeight - MH * sc) / 2;
  const n = GW * GH;
  REV = new Float32Array(n); DX = new Float32Array(n); DY = new Float32Array(n); VX = new Float32Array(n); VY = new Float32Array(n);
  PL = new Float32Array(n); PG = new Uint8Array(n);
  bgc.width = GW; bgc.height = GH; bgImg = bgx.createImageData(GW, GH);
  for (let i = 3; i < bgImg.data.length; i += 4) bgImg.data[i] = 255;
  g1.width = Math.ceil(W / 4); g1.height = Math.ceil(H / 4); g2.width = Math.ceil(W / 12); g2.height = Math.ceil(H / 12);
  // when each cell arrives: the horse catches from the star outward, then the night comes up around it
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
    const mx = ((x + 0.5) * cw - ox) / sc, my = ((y + 0.5) * ch - oy) / sc;
    sample(mx, my);
    const rr = Math.hypot(mx - STAR.x, my - STAR.y) / MH;
    REV[y * GW + x] = lerp(2.6 + 2.6 * (1 - sl) + rr * 1.2, 0.2 + rr * 5.5, sstep(0.15, 0.6, sf)) + hash(x, y) * 0.45;
  }
  wind = 0;
}

/* ───────────────────────── embers ───────────────────────── */
function shed(x, y, kick) {
  if (embers.length > 300) return;
  if (x == null) { const src = Math.random() < 0.45 ? hairPts : firePts, p = src[(Math.random() * src.length) | 0]; x = p % MW; y = (p / MW) | 0; }
  const a = Math.random() * 6.283, k = kick || 0;
  embers.push({ x, y, vx: Math.cos(a) * k + rnd(1, 7), vy: Math.sin(a) * k - k * 0.5, rise: rnd(9, 26), ph: Math.random() * 6.283,
    life: 0, max: rnd(2.2, 5.5), g: (Math.random() * EMBER.length) | 0 });
}
function stepEmbers(dt, t) {
  PL.fill(0);
  for (let i = embers.length - 1; i >= 0; i--) {
    const f = embers[i]; f.life += dt;
    if (f.life > f.max) { embers.splice(i, 1); continue; }
    f.vx *= 1 - 1.2 * dt; f.vy *= 1 - 1.6 * dt;
    f.x += (f.vx + Math.sin(f.ph + t * 1.7) * 6 + 4) * dt; f.y += (f.vy - f.rise) * dt;      // up, and a little downwind
    const gx = Math.floor((f.x * sc + ox) / cw), gy = Math.floor((f.y * sc + oy) / ch);
    if (gx < 0 || gy < 0 || gx >= GW || gy >= GH) continue;
    const a = sstep(0, 0.25, f.life) * (1 - sstep(f.max * 0.45, f.max, f.life)) * (0.6 + 0.4 * Math.sin(f.ph + t * 9));
    const j = gy * GW + gx; if (a > PL[j]) { PL[j] = a; PG[j] = f.g; }
  }
}

/* ───────────────────────── wind (pointer) ───────────────────────── */
function gust(px, py, mvx, mvy, push) {
  const R = 11, gx0 = Math.floor(px / cw), gy0 = Math.floor(py / ch);
  for (let y = Math.max(0, gy0 - R); y <= Math.min(GH - 1, gy0 + R); y++) for (let x = Math.max(0, gx0 - R * 1.5 | 0); x <= Math.min(GW - 1, gx0 + R * 1.5 | 0); x++) {
    const ex = ((x + 0.5) * cw - px) / (R * ch), ey = ((y + 0.5) * ch - py) / (R * ch), d2 = ex * ex + ey * ey;
    if (d2 >= 1) continue;
    const f = (1 - d2) * (1 - d2), i = y * GW + x, d = Math.sqrt(d2) + 0.001;
    VX[i] += mvx * f * 7 + ex / d * push * f; VY[i] += mvy * f * 7 + ey / d * push * f;
  }
  wind = 4;
}
function stepWind(dt) {
  if (wind <= 0) return;
  wind -= dt;
  for (let i = 0, n = GW * GH; i < n; i++) {
    const vx = VX[i] + (-26 * DX[i] - 4.5 * VX[i]) * dt, vy = VY[i] + (-26 * DY[i] - 4.5 * VY[i]) * dt;
    VX[i] = vx; VY[i] = vy; DX[i] = clamp(DX[i] + vx * dt, -26, 26); DY[i] = clamp(DY[i] + vy * dt, -26, 26);
  }
  if (wind <= 0) { DX.fill(0); DY.fill(0); VX.fill(0); VY.fill(0); }
}

/* ───────────────────────── frame ───────────────────────── */
function draw(t, te) {
  const bd = bgImg.data, tick = Math.floor(t * 8), ftick = Math.floor(t * 14), blowing = wind > 0, arriving = te < 8;
  const breath = 1 + 0.05 * Math.sin(t * 0.9) + 0.03 * Math.sin(t * 2.3 + 1) + flare * 0.5;     // the fire's own slow pulse
  const whip = 1 + flare * 1.6;
  const L0 = LIMBS[0], L1 = LIMBS[1];
  // the star: two thin rays, turning a little, flashing now and then
  const sa = -0.33 + 0.1 * Math.sin(t * 0.5), sca = Math.cos(sa), ssa = Math.sin(sa);
  const sLen = 21 * (0.72 + 0.22 * Math.sin(t * 2.1) + 0.1 * Math.sin(t * 5.3)) + starFlash * 14, sShort = sLen * 0.5;
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  ctx.fillStyle = '#050404'; ctx.fillRect(0, 0, W, H);

  // pass 1: resolve every cell's light and how much of it is fire
  const n = GW * GH;
  if (!draw.L || draw.L.length !== n) { draw.L = new Float32Array(n); draw.S = new Float32Array(n); draw.Gc = new Uint8Array(n); }
  const L = draw.L, S = draw.S, Gc = draw.Gc;
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
    const i = y * GW + x;
    let mx = ((x + 0.5) * cw - ox) / sc, my = ((y + 0.5) * ch - oy) / sc;
    if (blowing) { mx -= DX[i]; my -= DY[i]; }
    let qx = mx, qy = my;
    const inside = mx >= 0 && my >= 0 && mx < MW && my < MH, mi = inside ? (my | 0) * MW + (mx | 0) : 0;
    const near = inside ? NEAR[mi] : 0, flow = inside ? FLOW[mi] : 0, hair = inside ? HAIR[mi] : 0;
    if (inside) {
      // head and foreleg turn about their joints
      let w = L0.W[mi];
      if (w > 0.01) { const dx = mx - L0.px, dy = my - L0.py; qx += w * (L0.px + dx * L0.cos + dy * L0.sin - mx); qy += w * (L0.py - dx * L0.sin + dy * L0.cos - my); }
      w = L1.W[mi];
      if (w > 0.01) { const dx = mx - L1.px, dy = my - L1.py; qx += w * (L1.px + dx * L1.cos + dy * L1.sin - mx); qy += w * (L1.py - dx * L1.sin + dy * L1.cos - my); }
      if (flow > 0.01) {
        // every edge of the horse licks like flame; the mane and tail stream out in long waves
        qx += flow * (fbm(mx * 0.045 - t * 0.5, my * 0.045 + t * 1.1) - 0.5) * 9 * whip;
        qy += flow * (fbm(mx * 0.04 + 7.7, my * 0.04 + t * 1.3) - 0.36) * 9 * whip;
        if (hair !== 0) {
          const ah = Math.abs(hair);          // mane runs right, tail runs left: the wave travels away from the body
          qy += ah * 5.5 * whip * Math.sin(mx * 0.1 - hair / ah * t * 2.6 + my * 0.04);
          qx += ah * 3 * whip * Math.sin(my * 0.12 - t * 1.9 + mx * 0.03);
        }
      } else if (near < 0.02) {
        if (my < SEA_Y) qx += (fbm(mx * 0.008 + t * 0.022, my * 0.016 + 3) - 0.5) * 38 + (fbm(mx * 0.03 + t * 0.05, my * 0.05) - 0.5) * 8;   // cloud moving across
        else qx += Math.sin(my * 0.9 + t * 0.8 + fbm(mx * 0.03, my * 0.2 + t * 0.1) * 6) * 2.2 * sstep(SEA_Y, SEA_Y + 30, my);                // the swell
      }
    }
    sample(qx, qy);
    let l = sl, s = sf;
    if (hair !== 0 && s > 0.02) { const ah = Math.abs(hair); s = Math.min(1, s * (1 + 0.9 * ah)); l = Math.min(1, l * (1 + 0.5 * ah)); }   // the wisps of mane and tail are thin: give them their colour back
    if (s > 0.02) {
      // heat going up through the body, quicker and rougher at the edges
      const heat = fbm(qx * 0.05 + 3, qy * 0.05 + t * 0.85), lick = fbm(qx * 0.11, qy * 0.11 + t * 2.2);
      l *= 1.06 * (1 + s * ((heat - 0.5) * 0.5 + flow * (lick - 0.5) * 0.9));
      l = lerp(sl, l * breath, s);
    } else if (inside) {
      if (my < SEA_Y) l *= 1 + (fbm(mx * 0.014 - t * 0.03, my * 0.022 + t * 0.01) - 0.5) * 0.7;                       // cloud thinning and thickening
      else l += (fbm(mx * 0.06 + t * 0.12, my * 0.5 - t * 0.5) - 0.5) * 0.1 * sstep(SEA_Y, SEA_Y + 16, my) * (1 - near);   // light on the water
    }
    if (near > 0.02 && s < 0.5) l *= 1 + (1 - s) * near * (breath - 1) * 2.5;      // the glow the horse throws on the air and the rock
    // the star
    const ex = mx - STAR.x, ey = my - STAR.y;
    if (ex * ex + ey * ey < 1600) {
      const u = ex * sca + ey * ssa, v = -ex * ssa + ey * sca, au = Math.abs(u), av = Math.abs(v);
      const st = Math.max(Math.exp(-au * 0.8) * Math.max(0, 1 - av / (sLen * 2.3)), Math.exp(-av * 0.8) * Math.max(0, 1 - au / (sShort * 2.3)), Math.exp(-(au + av) * 0.34)) * (0.8 + starFlash);
      if (st > 0.03) { const k = Math.min(1, st * 1.5); l = lerp(l, 1, k); s *= 1 - k; }
    }
    l = clamp(l, 0, 1);
    let g = 0;
    if (PL[i] > 0.05 && PL[i] > l * (0.4 + 0.6 * s)) { l = Math.max(l, PL[i]); s = 1; g = 100 + PG[i]; }
    else if (flow > 0.45 && s > 0.1) g = 50;
    if (arriving) {
      const a = te - REV[i];
      if (a < 0) { l = 0; g = 0; }
      else if (a < 0.4) { l = clamp(l + 0.5, 0, 1) * sstep(0, 0.12, a); g = 200; }
      else l *= sstep(0.2, 1.3, a) * 0.35 + 0.65;
    }
    if (compact) {
      // Use the flame map as the header silhouette, preserving airborne embers.
      const coverage = g >= 100 && PL[i] > 0.05 ? 1 : sstep(0.025, 0.28, sf);
      bd[i * 4 + 3] = Math.round(255 * coverage);
      l *= coverage;
    }
    L[i] = l; S[i] = s; Gc[i] = g;
    const k = (l * 255) | 0, j = i * 4, k3 = k * 3, dim = (0.4 + 0.22 * l) * (arriving ? sstep(0, 0.9, te - REV[i]) : 1);
    bd[j] = lerp(GREY[k3], FLAME[k3], s) * dim; bd[j + 1] = lerp(GREY[k3 + 1], FLAME[k3 + 1], s) * dim; bd[j + 2] = lerp(GREY[k3 + 2], FLAME[k3 + 2], s) * dim;
  }

  // the picture itself, soft, under the type
  if (compact) {
    ctx.clearRect(0, 0, W, H);
    g1x.clearRect(0, 0, g1.width, g1.height);
    g2x.clearRect(0, 0, g2.width, g2.height);
  }
  bgx.putImageData(bgImg, 0, 0);
  ctx.imageSmoothingEnabled = true; ctx.drawImage(bgc, 0, 0, GW * cw, GH * ch);

  // pass 2: type
  ctx.font = `bold ${Math.round(ch * 1.08)}px ${MONO}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  let lastInk = '';
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
    const i = y * GW + x, l = L[i]; if (l < 0.02) continue;
    const h = ((x * 73856093) ^ (y * 19349663)) >>> 0, gc = Gc[i];
    let g;
    if (gc >= 200) g = SPARK[(h + tick) % 10];
    else if (gc >= 100) g = EMBER[gc - 100];
    else {
      let idx = (l * (NR - 1) + ((h & 255) / 255 - 0.5) * 0.9 + 0.5) | 0;
      if (gc === 50) idx += ((h >>> 5) + ftick * 5) % 3 - 1;                 // flame edges never hold a mark for long
      else if (((h >>> 8) + tick * 7) % 61 === 0) idx += (h & 1) ? 1 : -1;   // elsewhere, now and then a mark slips to its neighbour
      idx = clamp(idx, 0, NR - 1); if (!idx) continue;
      g = RAMP[idx];
    }
    const c = ink(Math.min(255, (l * 280 + 30) | 0), S[i]);
    if (c !== lastInk) { ctx.fillStyle = c; lastInk = c; }
    ctx.fillText(g, (x + 0.5) * cw, (y + 0.5) * ch);
  }

  // halation: the fire bleeds into the night
  g1x.drawImage(cv, 0, 0, g1.width, g1.height); g2x.drawImage(g1, 0, 0, g2.width, g2.height);
  ctx.globalCompositeOperation = 'screen';
  ctx.globalAlpha = 0.5; ctx.drawImage(g2, 0, 0, W, H);
  ctx.globalAlpha = 0.22; ctx.drawImage(g1, 0, 0, W, H);
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
}

const touch = matchMedia("(pointer: coarse)");
function frame(ms) {
  if (!motion.matches) {
    raf = requestAnimationFrame(frame);
    if (touch.matches && ms - last * 1000 < 31) return;
  }
  const now = ms / 1000, dt = Math.min(0.05, now - last || 0.016); last = now;
  const te = now - t0, t = now;
  // the fire flares once it has caught, then every so often, and on click
  if (te > nextFlare) { flareV += te < 4 ? 2.2 : rnd(0.8, 1.6); starFlash = 1; nextFlare = te + rnd(7, 12); for (let i = 0; i < 22; i++) shed(null, null, 12); }
  flareV += (-14 * flare - 3.4 * flareV) * dt; flare += flareV * dt;
  starFlash *= Math.pow(0.08, dt);
  // the head nods slowly; the lifted leg hangs, and now and then strikes at the air
  if (te > nextPaw) { pawV -= 2.6; nextPaw = te + rnd(3.5, 7); }
  pawV += (-30 * paw - 4 * pawV) * dt; paw += pawV * dt;
  const hd = 0.03 * Math.sin(t * 0.55) + 0.014 * Math.sin(t * 1.3 + 2) + flare * 0.05, lg = 0.05 * Math.sin(t * 0.8 + 1) + paw * 0.4;
  LIMBS[0].cos = Math.cos(hd); LIMBS[0].sin = Math.sin(hd); LIMBS[1].cos = Math.cos(lg); LIMBS[1].sin = Math.sin(lg);
  if (te > 1.2) { let k = dt * (14 + 60 * Math.max(0, flare)); while (k > 0) { if (Math.random() < k) shed(); k -= 1; } }
  stepWind(dt); stepEmbers(dt, t);
  draw(t, te);
}

/* ───────────────────────── controls ───────────────────────── */
const toCanvas = e => { const r = cv.getBoundingClientRect(); return [(blue ? r.right - e.clientX : e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
cv.addEventListener('pointermove', e => {
  if (!LUMA) return;
  const [x, y] = toCanvas(e);
  if (ptr.has) {
    const mvx = clamp((x - ptr.x) / sc, -30, 30), mvy = clamp((y - ptr.y) / sc, -30, 30);
    if (mvx || mvy) gust(x, y, mvx, mvy, 0);
    const mx = (x - ox) / sc, my = (y - oy) / sc;
    if (FIRE && at(FIRE, mx, my) > 0.5 && Math.random() < 0.6) shed(mx, my, 12);
  }
  ptr.x = x; ptr.y = y; ptr.has = true;
}, { signal: events.signal });
cv.addEventListener('pointerleave', () => { ptr.has = false; }, { signal: events.signal });
cv.addEventListener('pointerdown', e => {
  if (!LUMA) return;
  const [x, y] = toCanvas(e), mx = (x - ox) / sc, my = (y - oy) / sc;
  flareV += 2.4; starFlash = 1; pawV -= 2; gust(x, y, 0, 0, 60);
  const onFire = at(FIRE, mx, my) > 0.4;
  for (let i = 0; i < 40; i++) onFire ? shed(mx + rnd(-8, 8), my + rnd(-8, 8), 34) : shed(null, null, 22);
}, { signal: events.signal });

/* ───────────────────────── start ───────────────────────── */
const segDist = (x, y, s) => {
  const vx = s[2] - s[0], vy = s[3] - s[1], u = clamp(((x - s[0]) * vx + (y - s[1]) * vy) / (vx * vx + vy * vy), 0, 1);
  return Math.hypot(x - s[0] - vx * u, y - s[1] - vy * u);
};
const img = new Image();
img.onload = () => {
  const c = document.createElement('canvas'); c.width = MW; c.height = MH;
  const x = c.getContext('2d'); x.drawImage(img, 0, 0);
  const d = x.getImageData(0, 0, MW, MH).data, N = MW * MH;
  LUMA = new Float32Array(N + MW + 2); FIRE = new Float32Array(N + MW + 2); NEAR = new Float32Array(N); FLOW = new Float32Array(N); HAIR = new Float32Array(N);
  for (const l of LIMBS) l.W = new Float32Array(N);
  for (let py = 0; py < MH; py++) for (let px = 0; px < MW; px++) {
    const i = py * MW + px, f = d[i * 4 + 1] / 255, b = d[i * 4 + 2] / 255;
    LUMA[i] = d[i * 4] / 255; FIRE[i] = f; NEAR[i] = b;
    // mane: right of the neck and over the head. tail: out to the left of the quarters. Signed, so each knows its way.
    const mane = Math.max(sstep(214, 246, px) * sstep(88, 104, py) * (1 - sstep(196, 222, py)), sstep(176, 196, px) * (1 - sstep(112, 126, py)) * sstep(84, 96, py));
    const tail = (1 - sstep(124, 146, px)) * sstep(196, 210, py) * (1 - sstep(258, 272, py));
    HAIR[i] = b > 0.03 ? mane - tail : 0;
    // how freely this pixel moves: the soft edge of the fire a little, the hair a lot, the rock and hooves not at all
    const edge = sstep(0.04, 0.3, b) * (1 - sstep(0.62, 0.92, b)) * (1 - sstep(318, 344, py));
    FLOW[i] = Math.min(1, edge * 0.55 + Math.max(mane, tail) * sstep(0.03, 0.2, b));
    for (const l of LIMBS) l.W[i] = (1 - sstep(l.r0, l.r1, segDist(px, py, l.seg))) * sstep(0.02, 0.12, b);
    if (f > 0.8 && py < 330) { if (hash(px, py) < 0.3) firePts.push(i); if (HAIR[i] !== 0 && Math.abs(HAIR[i]) > 0.5) hairPts.push(i); }
    else if (f > 0.3 && Math.abs(HAIR[i]) > 0.5) hairPts.push(i);
  }
  if (!hairPts.length) hairPts.push(...firePts);
  // edge tone per row: the mean of the outer columns, smoothed down the picture
  const prof = x0 => {
    const raw = new Float32Array(MH), out = new Float32Array(MH);
    for (let y = 0; y < MH; y++) { let a = 0; for (let k = 0; k < 16; k++) a += LUMA[y * MW + x0 + k]; raw[y] = a / 16; }
    for (let y = 0; y < MH; y++) { let a = 0, n = 0; for (let k = -6; k <= 6; k++) if (y + k >= 0 && y + k < MH) { a += raw[y + k]; n++; } out[y] = a / n; }
    return out;
  };
  PROF_L = prof(0); PROF_R = prof(MW - 16);
  last = performance.now() / 1000;
  t0 = last - 8;
  updateSize();
};
function sync() {
  cancelAnimationFrame(raf);
  if (visible && drawable && LUMA && !document.hidden) raf = requestAnimationFrame(frame);
}
function updateSize() {
  if (LUMA) resize();
  sync();
}
const sizes = new ResizeObserver(updateSize);
sizes.observe(cv);
const seen = new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  sync();
});
seen.observe(cv);
document.addEventListener('visibilitychange', sync, { signal: events.signal });
motion.addEventListener('change', sync, { signal: events.signal });
// Prepare the pixel map only as the illustration approaches the viewport.
const prepare = new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) return;
  prepare.disconnect();
  img.src = '/assets/ranch-horse-map.png';
}, { rootMargin: '320px' });
prepare.observe(cv);
return () => {
  img.onload = null;
  cancelAnimationFrame(raf);
  prepare.disconnect();
  seen.disconnect();
  sizes.disconnect();
  events.abort();
};
}
