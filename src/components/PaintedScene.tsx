import type { ReactNode } from "react";
import { DeskLamp } from "@/components/DeskLamp";

/** A painted scene behind a page title: "desk" on Research, "bench" on Apps, "shelf" on
 *  Projects, "marbles" on Experiments.
 *  Day and night are two paintings that cross-fade, and the lamp switches
 *  between them. Children are placed in art pixels; `--s` in the stylesheet is
 *  the size of one. */
export function PaintedScene({ scene, lamp, children }: { scene: "desk" | "bench" | "shelf" | "marbles"; lamp?: string; children: ReactNode }) {
  return (
    <div className="desk" data-scene={scene}>
      <div className="desk-set">
        <span aria-hidden className="desk-art desk-day" />
        <span aria-hidden className="desk-art desk-night" />
        {children}
        <DeskLamp name={lamp} />
      </div>
    </div>
  );
}
