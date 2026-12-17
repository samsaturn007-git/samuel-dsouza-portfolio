import { useSyncExternalStore } from "react";

type Fire = "blue" | "red";
export type FireOrigin = { x: number; y: number };
type Listener = (origin: FireOrigin) => void;

// Keep the selection through canvas rebuilds, starting each page load in blue.
let color: Fire = "blue";
const listeners = new Set<Listener>();

export function getFire() {
  return color;
}

export function subscribeFire(listener: Listener) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function useBranchFire() {
  return useSyncExternalStore(subscribeFire, getFire, () => "blue" as const);
}

export function ignite(next: Fire, origin: FireOrigin) {
  color = next;
  // Clicking the active horse also sends a fresh flare up the branches.
  for (const listener of listeners) listener(origin);
}
