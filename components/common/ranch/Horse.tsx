"use client";

import { useEffect, useRef } from "react";
import { ignite, useBranchFire } from "../sigils/branchFire";
import { mountHorse } from "./horseRenderer";

export function HorseCanvas({ blue = false, compact = false }: { blue?: boolean; compact?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (canvas.current) return mountHorse(canvas.current, blue, compact);
  }, [blue, compact]);
  return <canvas ref={canvas} aria-hidden="true" className={blue ? "blue-horse" : undefined} />;
}

export function Horse() {
  const selected = useBranchFire();
  return (
    <div className="contact-horse" role="group" aria-label="Branch flame color">
      {(["blue", "red"] as const).map(color => (
        <button key={color} type="button" aria-pressed={selected === color}
          aria-label={color === "blue" ? "Blue branch flames" : "Red branch flames"}
          onClick={event => {
            const rect = event.currentTarget.getBoundingClientRect();
            ignite(color, { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
          }}>
          <HorseCanvas blue={color === "blue"} />
        </button>
      ))}
    </div>
  );
}
