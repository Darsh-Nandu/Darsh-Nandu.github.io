import type { CSSProperties } from "react";

/* Where each cut-out goes in the room, and where it is in the atlas, in art pixels: x, y, width, height, atlas x, atlas y.
   For everyone: the body, then the shadow. */
export type Cut = [number, number, number, number, number, number];
export const PEOPLE: [Cut, Cut][] = [
  [[212, 63, 32, 49, 32, 571], [174, 73, 109, 43, 131, 571]],
  [[180, 63, 32, 49, 65, 571], [151, 74, 110, 42, 241, 571]],
  [[244, 61, 32, 51, 470, 489], [204, 50, 116, 81, 0, 489]],
  [[148, 64, 32, 48, 98, 571], [105, 45, 124, 86, 386, 385]],
  [[275, 68, 31, 51, 0, 571], [257, 79, 130, 71, 117, 489]],
  [[118, 64, 31, 55, 405, 489], [19, 45, 191, 105, 0, 279]],
  [[88, 82, 29, 57, 248, 489], [0, 50, 154, 123, 0, 155]],
  [[89, 104, 27, 57, 278, 489], [4, 104, 134, 94, 251, 385]],
  [[174, 131, 32, 55, 437, 489], [137, 89, 100, 103, 0, 385]],
  [[218, 130, 32, 56, 306, 489], [186, 90, 105, 104, 363, 279]],
  [[133, 126, 32, 56, 339, 489], [29, 86, 170, 105, 192, 279]],
  [[259, 126, 32, 56, 372, 489], [222, 84, 201, 107, 281, 155]],
];
/* The octopus: sure of itself, and after giving in. */
export const CALM: [Cut, Cut] = [[287, 82, 125, 112, 155, 155], [254, 44, 186, 154, 0, 0]];
export const SWAY: [Cut, Cut] = [[276, 95, 149, 99, 101, 385], [254, 44, 186, 154, 187, 0]];
/* Far side first, so that whoever sits nearer is painted later. */
export const FAR = [6, 5, 3, 1, 0, 2, 4];
export const NEAR = [7, 10, 8, 9, 11];
/** The spot above a head for what that seat says. The two at the end of the table have it beside them. */
export const spot = (i: number) => {
  const [x, y, w] = PEOPLE[i][0];
  return i === 6 || i === 7 ? { x: x - 9, y: y + 14 } : { x: x + w / 2, y: y - 2 };
};
export const vars = (v: Record<string, number>) => Object.fromEntries(Object.entries(v).map(([k, n]) => [`--${k}`, n])) as CSSProperties;

export function Layer({ cut: [x, y, w, h, ax, ay], on, i = 0, who }: { cut: Cut; on: boolean; i?: number; who?: string }) {
  return <span className="room-layer" data-who={who} data-on={on || undefined} style={vars({ x, y, w, h, ax, ay, i })} />;
}
