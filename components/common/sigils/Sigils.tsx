"use client";

import { useEffect, useRef } from "react";
import { animate } from "./animate";
import { GlyphScroll } from "./GlyphScroll";
import type { Plate, View } from "./screen";
import "./sigils.css";

function firstVisit() {
  try {
    if (sessionStorage.getItem("sigils-seen")) return false;
    sessionStorage.setItem("sigils-seen", "1");
  } catch {
    // Private browsing can disable storage. The print still works.
  }
  return true;
}

export function Sigils() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let previous = "";
    let stop: (() => void) | undefined;
    let worker: Worker | undefined;
    let timer = 0;

    const prepare = () => {
      const width = canvas.clientWidth, height = canvas.clientHeight;
      if (!width || !height) return;
      const dark = document.documentElement.classList.contains("dark");
      // Keep the dither crisp without allocating a 3x full-screen canvas on phones.
      const touch = matchMedia("(pointer: coarse)").matches;
      const budget = touch ? 1_600_000 : 6_000_000;
      const ratio = Math.min(devicePixelRatio, touch ? 2 : 3, Math.sqrt(budget / (width * height)));
      const view: View = { width, height, dark, ratio };
      const key = JSON.stringify(view);
      if (key === previous) return;
      previous = key;
      worker?.terminate();

      const display = (plate: Plate) => {
        if (key !== previous) return;
        worker?.terminate();
        const intro = !stop && firstVisit();
        canvas.toggleAttribute("data-reveal", intro);
        stop?.();
        stop = animate(canvas, view, plate, intro);
      };
      const fallback = async () => {
        const { render } = await import("./render");
        if (key === previous) display(render(view));
      };
      if (typeof OffscreenCanvas === "undefined" || typeof Worker === "undefined") {
        void fallback();
        return;
      }
      try {
        worker = new Worker(new URL("./print.worker.ts", import.meta.url));
        worker.onmessage = ({ data }: MessageEvent<Plate>) => display(data);
        worker.onerror = fallback;
        worker.postMessage(view);
      } catch {
        void fallback();
      }
    };

    const schedule = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(prepare, 100);
    };
    const observer = new MutationObserver(schedule);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    const sizes = new ResizeObserver(schedule);
    sizes.observe(canvas);
    window.addEventListener("resize", schedule);
    prepare();
    return () => {
      previous = "";
      sizes.disconnect();
      observer.disconnect();
      window.removeEventListener("resize", schedule);
      clearTimeout(timer);
      worker?.terminate();
      stop?.();
    };
  }, []);

  return (
    <>
      <canvas ref={ref} className="sigils" aria-hidden="true" />
      <GlyphScroll side="left" />
      <GlyphScroll side="right" />
    </>
  );
}
