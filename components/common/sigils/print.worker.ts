import { render } from "./render";
import type { View } from "./screen";

self.onmessage = ({ data }: MessageEvent<View>) => {
  const plate = render(data);
  self.postMessage(plate, { transfer: [plate.image.data.buffer] });
};
