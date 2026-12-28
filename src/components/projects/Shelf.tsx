import type { CSSProperties } from "react";
import { PaintedScene } from "@/components/PaintedScene";
import { ShelfObject } from "@/components/projects/ShelfObject";

/** Left and bottom of each object in the painting, in art pixels (from Portfolio-saved/projects-shelf/export.py). */
const AT = [[606, 133], [672, 135], [737, 133], [605, 85], [671, 88], [738, 85], [606, 42], [672, 42], [739, 43]];

/** A cabinet with one object for each project. Every object leads to its project. */
export function Shelf({ projects }: { projects: { slug: string; title: string }[] }) {
  return (
    <PaintedScene scene="shelf">
      {projects.slice(0, AT.length).map((p, i) => (
        <a key={p.slug} href={`#${p.slug}`} className="shelf-spot" style={{ "--x": AT[i][0], "--y": AT[i][1] } as CSSProperties}>
          <ShelfObject i={i} />
          <span className="desk-name">{p.title}</span>
        </a>
      ))}
    </PaintedScene>
  );
}
