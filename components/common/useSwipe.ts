import { useRef, type TouchEvent, type MouseEvent } from "react";

// Leave vertical scrolling, pinch zoom, and the audio scrubber to the browser.
export function useSwipe(step: (direction: number) => void) {
  const start = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  return {
    onTouchStart(e: TouchEvent) {
      swiped.current = false;
      const touch = e.touches[0];
      start.current =
        e.touches.length === 1 && !(e.target instanceof HTMLInputElement)
          ? { x: touch.clientX, y: touch.clientY }
          : null;
    },
    onTouchCancel() {
      start.current = null;
    },
    onTouchEnd(e: TouchEvent) {
      const from = start.current;
      start.current = null;
      if (!from || e.touches.length) return;
      const dx = e.changedTouches[0].clientX - from.x;
      const dy = e.changedTouches[0].clientY - from.y;
      if (Math.abs(dx) < 42 || Math.abs(dx) < 1.5 * Math.abs(dy)) return;
      swiped.current = true;
      step(dx < 0 ? 1 : -1);
    },
    onClickCapture(e: MouseEvent) {
      if (swiped.current && e.detail !== 0) {
        e.preventDefault();
        e.stopPropagation();
      }
      swiped.current = false;
    },
  };
}
