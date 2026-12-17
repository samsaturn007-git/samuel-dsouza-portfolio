// Ordered threshold for an 8 by 8 Bayer matrix. Use the same screen on the
// lettering and the contours so their dot spacing stays in sync.
export function bayer(x: number, y: number) {
  let rank = 0;
  for (let bit = 1; bit <= 4; bit *= 2) {
    rank = rank * 4 + ((x ^ y) & bit ? 2 : 0) + (y & bit ? 1 : 0);
  }
  return (rank + 0.5) / 64;
}

export const block = 8;
export type View = { width: number; height: number; ratio: number; dark: boolean };
export type Plate = { image: ImageData; dots: Map<number, number[]> };
