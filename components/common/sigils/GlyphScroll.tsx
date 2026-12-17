import { useEffect, useRef } from "react";
import { useBranchFire } from "./branchFire";
import { bayer } from "./screen";

const names = {
  left: { label: "Samuel", glyphs: Array.from("サミュエル") },
  right: { label: "Prajyotsna", glyphs: Array.from("プラジョーツナ") },
};
const range = () => document.documentElement.scrollHeight - document.documentElement.clientHeight;
const seek = (top: number) => window.scrollTo({ top, behavior: "instant" });

function mask(random: boolean) {
  // Keep the individual squares crisp when scaling from 16 to 51 pixels.
  let path = "M0 0H16V16H0Z";
  for (let y = 0; y < 6; y++) {
    for (let x = 0; x < 16; x++) {
      if ((random ? Math.random() : bayer(x, y)) < (6 - y) / 7) {
        path += `M${x} ${16 + y}h1v1h-1Z`;
      }
    }
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="38" shape-rendering="crispEdges"><path d="${path}"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

// In the header these are decorative, leaving both margins free for scrolling.
export function MobileNames() {
  const fire = useBranchFire();
  return (
    <div aria-hidden="true" className="mobile-names" lang="ja"
      style={{ color: fire === "blue" ? "#087fff" : "#ed4216" }}>
      {[names.left, names.right].map(({ label, glyphs }) => (
        <div key={label} data-mobile-kana="">
          {glyphs.map(char => <span key={char} className={char === "ー" ? "long-vowel" : undefined}>{char}</span>)}
        </div>
      ))}
    </div>
  );
}

export function GlyphScroll({ side }: { side: keyof typeof names }) {
  const { label, glyphs } = names[side];
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; index: number; moved: boolean } | null>(null);

  useEffect(() => {
    const control = ref.current!;
    const desktop = matchMedia("(min-width: 920px) and (any-hover: hover) and (any-pointer: fine)");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const fills = control.querySelectorAll("b");
    const still = mask(false);
    control.style.setProperty("--settled", still);
    const moving = Array.from({ length: 6 }, () => mask(true));
    let timer = 0, frame = 0;
    const settle = () => control.style.setProperty("--screen", still);
    const sync = () => {
      if (!desktop.matches) return;
      const max = range();
      const progress = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 1;
      control.setAttribute("aria-valuenow", String(Math.round(progress * 100)));
      control.setAttribute("aria-disabled", String(max <= 0));
      control.tabIndex = max > 0 ? 0 : -1;
      fills.forEach((el, index) => {
        const unfilled = Math.min(1, Math.max(0, index + 1 - progress * fills.length));
        el.style.maskPosition = "0 " + (-Math.round(22 * unfilled) / 16) + "em";
      });
      clearTimeout(timer);
      if (progress > 0 && progress < 1 && !reduced.matches) {
        control.style.setProperty("--screen", moving[frame++ % moving.length]);
        timer = window.setTimeout(settle, 160);
      } else settle();
    };
    const observer = new ResizeObserver(sync);
    observer.observe(document.body);
    desktop.addEventListener("change", sync);
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    sync();
    return () => {
      observer.disconnect();
      desktop.removeEventListener("change", sync);
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
      clearTimeout(timer);
    };
  }, []);

  return (
    <div ref={ref} className="glyph-scroll" data-side={side}
      role="slider" aria-label={`Page scroll position — ${label}`}
      aria-orientation="vertical" aria-valuemin={0} aria-valuemax={100} aria-valuenow={0}
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0 || !range()) return;
        e.preventDefault();
        const bounds = e.currentTarget.getBoundingClientRect();
        const fraction = (e.clientY - bounds.top) / bounds.height;
        const index = Math.min(glyphs.length - 1, Math.floor(glyphs.length * Math.max(0, fraction)));
        drag.current = { x: e.clientX, y: e.clientY, moved: false, index };
        e.currentTarget.focus({ preventScroll: true });
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        const start = drag.current;
        if (!start || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
        if (Math.abs(e.clientY - start.y) >= 3) start.moved = true;
        if (start.moved) {
          const rect = e.currentTarget.getBoundingClientRect();
          seek(range() * (e.clientY - rect.top) / rect.height);
        }
      }}
      onPointerUp={(e) => {
        const start = drag.current;
        if (start && !start.moved && Math.abs(e.clientX - start.x) < 6) seek(range() * start.index / (glyphs.length - 1));
        drag.current = null;
      }}
      onLostPointerCapture={() => { drag.current = null; }}
      onKeyDown={(e) => {
        const max = range(), step = Math.max(1, Math.round(max / 20));
        const positions: Record<string, number> = {
          Home: 0, End: max, PageUp: scrollY - innerHeight, PageDown: scrollY + innerHeight,
          ArrowRight: scrollY + step, ArrowDown: scrollY + step,
          ArrowLeft: scrollY - step, ArrowUp: scrollY - step,
        };
        if (Object.hasOwn(positions, e.key)) {
          e.preventDefault();
          seek(positions[e.key]);
        }
      }}>
      {glyphs.map((char, index) => (
        <span key={char} lang="ja" aria-hidden="true" style={{ animationDelay: `${index * 90}ms` }}
          className={char === "ー" ? "long-vowel" : undefined}>
          {char}<b>{char}</b>
        </span>
      ))}
    </div>
  );
}
