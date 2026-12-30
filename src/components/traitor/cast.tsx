import { vars, type Cut } from "@/components/peer/cast";
import type { Tile } from "@/components/traitor/types";

/* Where each cut-out goes in the workshop and where it is in the atlas, in art pixels: x, y, width, height, atlas x,
   atlas y. Made by Portfolio-saved/traitor-room/layers.sh. In the order Ada, Ben, Cleo, Dev, Eli: body, then shadow. */
const SEATED: [Cut, Cut][] = [
  [[89, 98, 28, 56, 245, 380], [0, 64, 160, 131, 0, 0]],
  [[138, 55, 33, 48, 396, 461], [101, 42, 122, 80, 0, 380]],
  [[196, 52, 32, 50, 363, 461], [155, 47, 121, 60, 123, 380]],
  [[253, 55, 33, 48, 430, 461], [216, 37, 112, 85, 361, 257]],
  [[307, 102, 28, 52, 274, 380], [260, 72, 180, 122, 0, 257]],
];
/* On the way out, with the door open. */
const GONE: [Cut, Cut][] = [
  [[324, 36, 35, 96, 181, 257], [316, 13, 124, 124, 161, 0]],
  [[324, 39, 35, 93, 253, 257], [316, 13, 124, 124, 286, 0]],
  [[324, 37, 35, 95, 217, 257], [316, 13, 124, 124, 0, 132]],
  [[324, 39, 35, 93, 289, 257], [316, 13, 124, 124, 125, 132]],
  [[324, 39, 35, 93, 325, 257], [316, 13, 124, 124, 250, 132]],
];
/** All twenty tiles in each colour, as [atlas x, atlas y]. */
const TILES: Record<string, [number, number]> = { red: [303, 380], blue: [0, 461], green: [121, 461], yellow: [242, 461] };

const place = ([x, y, w, h, ax, ay]: Cut) => vars({ x, y, w, h, ax, ay });
type LayerProps = { i: number; part: "body" | "shadow"; on: boolean };
export const Seated = ({ i, part, on }: LayerProps) => <span className="tt-layer" data-on={on || undefined} style={place(SEATED[i][part === "body" ? 0 : 1])} />;
export const Gone = ({ i, part, on }: LayerProps) => <span className="tt-layer tt-gone" data-on={on || undefined} style={place(GONE[i][part === "body" ? 0 : 1])} />;

/** The spot above a worker's head, at the table or at the door. */
export function headOf(i: number, gone: boolean) {
  const [x, y, w] = (gone ? GONE : SEATED)[i][0];
  return gone ? vars({ x: x + 20, y: y - 2 }) : vars({ x: [98, 154, 212, 269, 326][i] ?? x + w / 2, y: y - 2 });
}

export function TileLayer({ tile, lit, dim, mark, onOver }: { tile: Tile; lit?: boolean; dim?: boolean; mark?: string; onOver?: (cell: string | null) => void }) {
  const c = tile.cell.charCodeAt(0) - 65;
  const r = Number(tile.cell[1]) - 1;
  const [ax, ay] = TILES[tile.placed];
  return (
    <span
      className="tt-stone"
      data-lit={lit || undefined}
      data-dim={dim || undefined}
      data-mark={mark}
      style={vars({ x: c * 24, y: r * 13, ax: ax + c * 24, ay: ay + r * 13 })}
      onPointerEnter={onOver && (() => onOver(tile.cell))}
      onPointerLeave={onOver && (() => onOver(null))}
    />
  );
}

/** One worker, the door or a chair cut out of the painting, at its own size: s screen pixels to an art pixel. */
export function Cutout({ who, gone, s = 1 }: { who: number; gone?: boolean; s?: number }) {
  const [, , w, h, ax, ay] = (gone ? GONE : SEATED)[who][0];
  return <i aria-hidden className="tt-cut" style={vars({ w, h, ax, ay, s })} />;
}
