import { getFire, type FireOrigin } from "./branchFire";
import { block, type Plate, type View } from "./screen";

// R, G, B and an opacity multiplier for the original printed dots.
const night = {
  blue: [[5, 79, 205, .78], [10, 153, 255, .95], [36, 202, 255, 1], [90, 222, 255, 1.22], [160, 243, 255, 1.65]],
  red: [[180, 28, 8, .95], [232, 49, 12, 1.15], [255, 80, 21, 1.26], [255, 135, 49, 1.43], [255, 215, 124, 1.78]],
};
const day = {
  blue: [[19, 30, 130, .98], [13, 55, 198, 1.24], [5, 95, 210, 1.55], [0, 118, 255, 1.95], [0, 157, 239, 2.4]],
  red: [[132, 8, 38, 1.05], [186, 21, 26, 1.31], [212, 53, 12, 1.62], [249, 70, 7, 2], [255, 114, 0, 2.5]],
};

const travel = 1650;
const burn = 580;
const mix = (a: number, b: number, fraction: number) => a + (b - a) * fraction;
function smooth(value: number) {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
}

// Cache the two soft glows so the moving edge needs no full-screen blur.
function makeHalo(core: string, edge: string) {
  const halo = document.createElement("canvas");
  halo.width = halo.height = block * 5;
  const ctx = halo.getContext("2d")!;
  const r = halo.width / 2;
  const gradient = ctx.createRadialGradient(r, r, 0, r, r, r);
  gradient.addColorStop(0, core);
  gradient.addColorStop(.22, edge + "99");
  gradient.addColorStop(.55, edge + "33");
  gradient.addColorStop(1, edge + "00");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, halo.width, halo.height);
  return halo;
}

function wavePoint(red: number) {
  return { delay: 0, red, from: red, glow: 0, haloRed: red, residual: 0 };
}
type WavePoint = ReturnType<typeof wavePoint>;

export function createEmbers({ image, dots }: Plate, { width, height, dark, ratio }: View, glyphs: NodeListOf<HTMLSpanElement>) {
  const stride = Math.ceil(width / block);
  const pixels = image.data;
  const palette = dark ? night : day;
  const blueHalo = dark ? makeHalo("#52deff", "#008aff") : makeHalo("#00beff", "#2261ff");
  const redHalo = dark ? makeHalo("#ffa42e", "#ff3808") : makeHalo("#ff9200", "#ff3510");
  // On white, a saturated core stays visible inside the lighter halo.
  const blueCore = dark ? [200, 250, 255] : [0, 48, 204];
  const redCore = dark ? [255, 230, 143] : [199, 15, 9];
  let ignition = -Infinity;
  let target = getFire() === "red" ? 1 : 0;
  const letters = Array.from(glyphs, element => ({ element, ...wavePoint(target) }));
  const blueInk = palette.blue[2], redInk = dark ? [255, 80, 32] : palette.red[2];
  const bluePeak = dark ? [153, 243, 255] : palette.blue[4];
  const redPeak = dark ? [255, 209, 97] : palette.red[4];
  let waveDirty = true;
  let portraits: (SVGSVGElement | HTMLElement)[] = [];
  const tile = block * ratio;
  const cells = Array.from({ length: stride * Math.ceil(height / block) }, (_, id) => {
    const x = id % stride, y = Math.floor(id / stride);
    return {
      phase: y * .26 + Math.sin(x * .24) * 2,
      spark: id * 7.17,
      strength: 0,
      x: (x + .5) * block,
      y: (y + .5) * block,
      ...wavePoint(target),
    };
  });
  const strokes = Array.from(dots, ([id, offsets]) => {
    const cell = cells[id];
    cell.strength = Math.min(1, Math.sqrt(offsets.length / (6 * ratio * ratio)));
    return { cell, offsets, alpha: Uint8Array.from(offsets, p => pixels[p + 3]) };
  });

  function spread(origin: FireOrigin) {
    waveDirty = true;
    ignition = performance.now();
    target = getFire() === "red" ? 1 : 0;
    const reach = Math.hypot(Math.max(origin.x, width - origin.x), Math.max(origin.y, height - origin.y));
    function start(point: WavePoint, x: number, y: number, ripple = 0) {
      // A second click starts from the mix already visible at this position.
      point.from = point.red;
      point.residual = point.glow;
      const distance = Math.hypot(x - origin.x, y - origin.y);
      point.delay = Math.max(0, Math.min(travel, travel * distance / reach + ripple));
    }
    for (const cell of cells) {
      start(cell, cell.x, cell.y, 32 * Math.sin(cell.phase) + 13 * Math.sin(cell.spark));
    }
    portraits = Array.from(document.querySelectorAll<SVGSVGElement | HTMLElement>("[data-avatar-hair], [data-mobile-kana]"));
    for (const portrait of portraits) {
      portrait.style.setProperty("--wave-hair", getComputedStyle(portrait).fill);
    }
    for (const letter of letters) {
      const rect = letter.element.getBoundingClientRect();
      start(letter, rect.left + rect.width / 2, rect.top + rect.height / 2);
    }
  }

  // The lettering and the dotted lines share a single moving front and cooling tail.
  function advance(point: WavePoint, elapsed: number, residual: number) {
    const age = (elapsed - point.delay) / burn;
    point.red = mix(point.from, target, smooth(age / .46));
    const front = smooth(age / .30) * (1 - smooth((age - .36) / .64));
    const fading = point.residual * residual;
    // A new wave has the incoming horse's halo. An interrupted one fades in place.
    if (front > fading) point.haloRed = target;
    point.glow = Math.max(front, fading);
  }

  function paintLetter(letter: typeof letters[number]) {
    const { element, red, glow } = letter;
    const fire = red >= .5 ? "red" : "blue";
    if (element.dataset.fire !== fire) element.dataset.fire = fire;
    if (!glow && (red === 0 || red === 1)) {
      if (element.hasAttribute("data-burning")) {
        element.removeAttribute("data-burning");
        element.style.removeProperty("--ink");
      }
      return;
    }
    const rgb = [0, 1, 2].map(i => {
      const ink = mix(blueInk[i], redInk[i], red);
      const peak = mix(bluePeak[i], redPeak[i], red);
      return Math.round(mix(ink, peak, glow));
    });
    element.toggleAttribute("data-burning", true);
    element.style.setProperty("--ink", rgb.join(" "));
  }

  // Tint the grain without changing its density. Strokes get their hotter ink
  // in a separate pass, keeping the cursor and ambient flicker on the lines.
  function tintTile(id: number, red: number, glow: number) {
    const col = id % stride, row = Math.floor(id / stride);
    const left = Math.ceil(col * tile), top = Math.ceil(row * tile);
    const right = Math.min(image.width, Math.ceil((col + 1) * tile));
    const bottom = Math.min(image.height, Math.ceil((row + 1) * tile));
    const r = mix(mix(blueInk[0], redInk[0], red), mix(bluePeak[0], redPeak[0], red), glow);
    const g = mix(mix(blueInk[1], redInk[1], red), mix(bluePeak[1], redPeak[1], red), glow);
    const b = mix(mix(blueInk[2], redInk[2], red), mix(bluePeak[2], redPeak[2], red), glow);
    for (let y = top; y < bottom; y++) {
      for (let x = left; x < right; x++) {
        const p = 4 * (y * image.width + x);
        if (!pixels[p + 3]) continue;
        pixels[p] = r;
        pixels[p + 1] = g;
        pixels[p + 2] = b;
      }
    }
  }

  // Sample the front at the hairline, including when the page scrolls mid-wave.
  function paintHair(avatar: SVGSVGElement | HTMLElement, waving: boolean) {
    const rect = avatar.getBoundingClientRect();
    if (!waving || !rect.width || rect.bottom < 0 || rect.top > height) {
      avatar.style.removeProperty("--wave-hair");
      return;
    }
    const x = Math.floor((rect.left + rect.width / 2) / block);
    const y = Math.floor((rect.top + rect.height * .24) / block);
    const cell = cells[y * stride + x];
    if (!cell) {
      avatar.style.removeProperty("--wave-hair");
      return;
    }
    const { red, glow } = cell;
    const r = mix(8, 237, red), g = mix(127, 66, red), b = mix(255, 22, red);
    avatar.style.setProperty("--wave-hair", `rgb(${r} ${g + 52 * glow} ${b})`);
  }

  let firstPaint = true;
  function paint(now: number, reduced: boolean) {
    if (reduced) ignition = -Infinity;
    const elapsed = now - ignition;
    const waving = elapsed < travel + burn;
    const time = reduced ? 0 : Math.floor(now / 100) * 100;
    const residual = 1 - smooth(elapsed / burn);
    if (waveDirty) {
      for (const letter of letters) {
        advance(letter, elapsed, residual);
        paintLetter(letter);
      }
      for (let id = 0; id < cells.length; id++) {
        const cell = cells[id];
        const { red, glow } = cell;
        advance(cell, elapsed, residual);
        if (firstPaint || red !== cell.red || glow !== cell.glow) {
          tintTile(id, cell.red, cell.glow);
        }
      }
      firstPaint = false;
      for (const portrait of portraits) paintHair(portrait, waving);
      if (!waving) portraits = [];
      waveDirty = waving;
    }
    for (const { cell, offsets, alpha } of strokes) {
      const { phase, spark, red, glow } = cell;
      const rise = Math.sin(phase + time * .0038);
      const flicker = Math.sin(spark + time * .011);
      const heat = Math.round(2 + rise * 1.2 + flicker * .85);
      const blueInk = palette.blue[heat], redInk = palette.red[heat];
      const r = mix(mix(blueInk[0], redInk[0], red), mix(blueCore[0], redCore[0], red), glow);
      const g = mix(mix(blueInk[1], redInk[1], red), mix(blueCore[1], redCore[1], red), glow);
      const b = mix(mix(blueInk[2], redInk[2], red), mix(blueCore[2], redCore[2], red), glow);
      const gain = mix(mix(blueInk[3], redInk[3], red), 3.1, glow);
      for (let i = 0; i < offsets.length; i++) {
        const p = offsets[i];
        pixels[p] = r;
        pixels[p + 1] = g;
        pixels[p + 2] = b;
        pixels[p + 3] = alpha[i] * gain;
      }
    }
    return waving;
  }

  function haloAt(ctx: CanvasRenderingContext2D, cell: typeof cells[number], red: boolean, intensity: number) {
    const halo = red ? redHalo : blueHalo;
    const size = halo.width * ratio;
    ctx.globalAlpha = (dark ? .52 : .41) * cell.strength * intensity ** 1.5;
    ctx.drawImage(halo, cell.x * ratio - size / 2, cell.y * ratio - size / 2, size, size);
  }

  function drawGlow(ctx: CanvasRenderingContext2D) {
    ctx.save();
    // Put the light behind the printed dots, leaving their pixel edges sharp.
    ctx.globalCompositeOperation = "destination-over";
    for (const { cell } of strokes) {
      if (cell.glow >= .02) haloAt(ctx, cell, !!cell.haloRed, cell.glow);
    }
    ctx.restore();
  }

  // Sample the local wave for both the trail and its softer halo.
  function drawTrailGlow(ctx: CanvasRenderingContext2D, id: number, heat: number) {
    const cell = cells[id];
    const red = cell.red < .5;
    haloAt(ctx, cell, red, heat * .7);
    return red;
  }

  function dispose() {
    for (const portrait of portraits) portrait.style.removeProperty("--wave-hair");
  }

  return { spread, paint, drawGlow, drawTrailGlow, dispose };
}
