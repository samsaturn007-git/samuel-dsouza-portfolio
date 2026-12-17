import { subscribeFire } from "./branchFire";
import { createEmbers } from "./embers";
import { block, type Plate, type View } from "./screen";

const radius = 52;
const lifetime = (100 / 30) * 1000;
const flash = 560;

// The two print heads follow the curls of the artwork, including its
// quarter turn in portrait orientation.
function spiral({ width, height }: View) {
  const centers = [[98, 607, 1], [1517, 290, -1]].map(([u, v, sign]) =>
    height > width ? [width * (1 - v / 983), height * u / 1601, sign]
      : [width * u / 1601, height * v / 983, sign]);
  let reach = 1;
  for (let x = 0; x <= width + block; x += block) {
    for (let y = 0; y <= height + block; y += block) {
      reach = Math.max(reach, Math.min(...centers.map(([a, b]) => Math.hypot(a - x, b - y))));
    }
  }
  return (x: number, y: number) => Math.min(...centers.map(([a, b, sign]) => {
    const phase = (1 + Math.atan2(y - b, (x - a) * sign) / (2 * Math.PI)) % 1;
    return phase * 500 + Math.hypot(x - a, y - b) * 800 / reach;
  }));
}

export function animate(canvas: HTMLCanvasElement, view: View, plate: Plate, enter: boolean) {
  const { width, height, ratio, dark } = view;
  const { image, dots } = plate;
  const ctx = canvas.getContext("2d")!;
  canvas.width = image.width;
  canvas.height = image.height;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const touch = matchMedia("(pointer: coarse)").matches;
  const stride = Math.ceil(width / block);
  const revealInk = dark ? "#94eeff" : "#002074";
  const blueFlame = dark
    ? ["#063ba6", "#055fd2", "#0a9eff", "#24caff", "#75eaff", "#cefbff"]
    : ["#001c78", "#0036a8", "#0552ca", "#027ae6", "#009fef", "#23c7fa"];
  const redFlame = dark
    ? ["#a3210c", "#dc350f", "#ff4616", "#ff7826", "#ffac4b", "#ffe39a"]
    : ["#801d0b", "#ad280c", "#d63b0d", "#eb5511", "#f97d1d", "#ffa732"];
  const heatLevels = redFlame.length;
  const cooling = lifetime / heatLevels;
  const surface = document.createElement("canvas");
  surface.width = image.width;
  surface.height = image.height;
  const base = surface.getContext("2d")!;
  const glyphs = document.querySelectorAll<HTMLSpanElement>(".glyph-scroll > span");
  const embers = createEmbers(plate, view, glyphs);
  let lastTick = -1, lastPaint = -Infinity, waving = false;

  // Cache locations in document coordinates. Scroll only shifts the clear
  // areas, leaving the original plasma visible underneath every line.
  let lines: DOMRect[] = [];
  let dirty = true;
  function measure() {
    lines = [];
    const range = document.createRange();
    for (const area of document.querySelectorAll("main, footer")) {
      for (const icon of area.querySelectorAll("a > svg, button > svg")) {
        const rect = icon.getBoundingClientRect();
        if (rect.width && rect.height) {
          lines.push(new DOMRect(rect.x - 3, rect.y + scrollY - 3, rect.width + 6, rect.height + 6));
        }
      }
      const walker = document.createTreeWalker(area, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        if (!node.textContent?.trim() || node.parentElement?.closest("svg, [hidden], .sr-only")) continue;
        range.selectNodeContents(node);
        for (const rect of range.getClientRects()) {
          if (rect.width && rect.height) {
            lines.push(new DOMRect(rect.x - 4, rect.y + scrollY - 3, rect.width + 8, rect.height + 6));
          }
        }
      }
    }
    dirty = false;
  }

  const paths = new Map<number, Path2D>();
  function path(id: number) {
    let shape = paths.get(id);
    if (!shape) {
      shape = new Path2D();
      for (const p of dots.get(id)!) {
        const pixel = p / 4;
        shape.rect(pixel % image.width, Math.floor(pixel / image.width), 1, 1);
      }
      paths.set(id, shape);
    }
    return shape;
  }

  // Entry flashes stay blue. Pointer marks cool one color at a time.
  const active = new Map<number, { start: number; heat: number }>();
  const start = performance.now() + 220;
  if (enter && !reduced.matches && !document.hidden) {
    const delay = spiral(view);
    for (const id of dots.keys()) {
      const x = (id % stride + 0.5) * block;
      const y = (Math.floor(id / stride) + 0.5) * block;
      const col = id % stride, row = Math.floor(id / stride);
      let jitter = Math.imul(73856093, col) ^ Math.imul(19349663, row) ^ 0x9e3779b9;
      jitter = Math.imul(jitter ^ (jitter >>> 16), 0x85ebca6b);
      jitter = Math.imul(jitter ^ (jitter >>> 13), 0xc2b2ae35);
      const variation = ((jitter ^ (jitter >>> 16)) >>> 0) / 2 ** 32;
      active.set(id, { start: start + delay(x, y) + variation * 90, heat: 0 });
    }
  }

  let frame = 0, timer = 0;
  function queue() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function draw(now: number) {
    frame = 0;
    clearTimeout(timer);
    if (document.hidden) {
      active.clear();
      return;
    }
    if (dirty) measure();
    if (reduced.matches) active.clear();
    // Reuse the cached frame between wave updates on high-refresh touch screens.
    const tick = reduced.matches ? 0 : Math.floor(now / 100);
    const paintWave = waving && (!touch || now - lastPaint >= 30);
    if (lastTick === -1 || paintWave || ((!waving || reduced.matches) && tick !== lastTick)) {
      waving = embers.paint(now, reduced.matches);
      base.putImageData(image, 0, 0);
      if (waving) embers.drawGlow(base);
      lastTick = tick;
      lastPaint = now;
    }
    let next = reduced.matches ? Infinity : 100 - now % 100;
    const warm: Path2D[] = [], cool: Path2D[] = [], intro: Path2D[] = [];
    const pending = new Path2D();
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "copy";
    ctx.drawImage(surface, 0, 0);
    ctx.globalCompositeOperation = "destination-over";
    for (const [id, mark] of active) {
      const age = now - mark.start;
      if (age < 0) {
        pending.addPath(path(id));
        next = Math.min(next, -age);
        continue;
      }
      const interval = mark.heat ? cooling : flash / 4;
      const step = Math.floor(age / interval);
      const remaining = (mark.heat || 4) - step;
      if (remaining <= 0) {
        active.delete(id);
        continue;
      }
      // Let the hottest specks flicker independently while they cool.
      // The grain, the blue entry flash and the final embers stay still.
      let level = remaining - 1;
      if (mark.heat && remaining >= 3) {
        const tick = Math.floor(age / 100);
        const flicker = Math.sin(id * 7.17 + tick * 2.41);
        if (flicker > 0.65 && level < heatLevels - 1) level++;
        else if (flicker < -0.65) level--;
        next = Math.min(next, 100 - age % 100);
      }
      // Recheck fading marks too, so a passing wave can split a stationary trail.
      let levels = intro;
      if (mark.heat) {
        const heat = (mark.heat - age / cooling) / heatLevels;
        levels = embers.drawTrailGlow(ctx, id, heat) ? warm : cool;
      }
      (levels[level] ??= new Path2D()).addPath(path(id));
      next = Math.min(next, (step + 1) * interval - age);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "destination-out";
    ctx.fill(pending);
    ctx.globalCompositeOperation = "source-over";
    function drawTrail(levels: Path2D[], flame: string[]) {
      levels.forEach((shape, level) => {
        ctx.fillStyle = flame[level];
        ctx.globalAlpha = Math.min(1, (level + 1) / 3);
        ctx.fill(shape);
      });
    }
    drawTrail(warm, redFlame);
    drawTrail(cool, blueFlame);
    intro.forEach((shape, level) => {
      ctx.fillStyle = revealInk;
      ctx.globalAlpha = 0.95 * (level + 1) / 4;
      ctx.fill(shape);
    });
    const top = scrollY;
    for (const rect of lines) {
      if (rect.bottom >= top && rect.y < top + height) {
        ctx.clearRect(rect.x * ratio, (rect.y - top) * ratio, rect.width * ratio, rect.height * ratio);
      }
    }
    if (waving && touch) timer = window.setTimeout(queue, Math.max(1, 24 - (now - lastPaint)));
    else if (waving) queue();
    else if (next < Infinity) timer = window.setTimeout(queue, Math.max(16, next - 12));
  }

  function light(x: number, y: number, now: number) {
    const first = Math.max(0, Math.floor((x - radius) / block));
    const end = Math.min(stride, Math.ceil((x + radius) / block));
    for (let row = Math.floor((y - radius) / block); row < (y + radius) / block; row++) {
      for (let col = first; col < end; col++) {
        const id = row * stride + col;
        if (!dots.has(id)) continue;
        const distance = Math.hypot((col + 0.5) * block - x, (row + 0.5) * block - y);
        if (distance >= radius) continue;
        // Vary adjacent tiles slightly and keep the hottest pass as the
        // edge of the brush crosses a freshly lit part of the drawing.
        const variation = ((id * 37) % 13) / 13 - 0.5;
        const heat = Math.min(heatLevels, Math.round(2 + 4 * (1 - distance / radius) + variation));
        const last = active.get(id);
        if (!last || last.start + last.heat * cooling < now + heat * cooling || !last.heat) {
          active.set(id, { start: now, heat });
        }
      }
    }
  }
  let last: PointerEvent | undefined;
  function move(event: PointerEvent) {
    if (event.pointerType === "touch" && event.target instanceof Element &&
        event.target.closest("a,button,input,textarea,summary,nav,.feature-stage,.contribution-scroll")) return;
    if (reduced.matches || document.hidden || document.querySelector("dialog[open]") ||
        (event.target instanceof Element && event.target.closest(".glyph-scroll, .contact-horse"))) {
      last = undefined;
      return;
    }
    const now = performance.now();
    const { clientX: x, clientY: y } = event;
    if (last && event.type === "pointermove" && event.pointerId === last.pointerId && event.timeStamp - last.timeStamp < 130) {
      const dx = last.clientX - x, dy = last.clientY - y;
      const count = Math.ceil(Math.hypot(dx, dy) / 18);
      for (let k = 1; k < count; k++) light(x + dx * k / count, y + dy * k / count, now);
    }
    light(x, y, now);
    last = event;
    if (active.size) queue();
  }
  const unsubscribe = subscribeFire(origin => {
    embers.spread(origin);
    lastTick = -1;
    for (const [id, mark] of active) if (!mark.heat) active.delete(id);
    queue();
  });
  const invalidate = () => { dirty = true; queue(); };
  const resize = new ResizeObserver(invalidate);
  resize.observe(document.body);
  const changes = new MutationObserver(invalidate);
  changes.observe(document.body, { childList: true, subtree: true, characterData: true });
  const controller = new AbortController();
  const options = { passive: true, signal: controller.signal };
  window.addEventListener("scroll", queue, options);
  window.addEventListener("pointermove", move, options);
  window.addEventListener("pointerdown", move, options);
  for (const type of ["pointerleave", "pointercancel", "pointerup"]) {
    document.documentElement.addEventListener(type, () => { last = undefined; }, options);
  }
  document.addEventListener("visibilitychange", queue, options);
  reduced.addEventListener("change", queue, options);
  queue();
  return () => {
    unsubscribe();
    embers.dispose();
    controller.abort();
    resize.disconnect();
    changes.disconnect();
    clearTimeout(timer);
    cancelAnimationFrame(frame);
  };
}
