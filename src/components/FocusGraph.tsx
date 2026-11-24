"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Icon, type IconName } from "@/components/PixelArt";

export type FocusNode = { id: string; label: string; icon?: IconName; core?: boolean };
type Seg = { a: string; b: string; x1: number; y1: number; x2: number; y2: number };

const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;

/* Rows of chips joined by thin lines (after Mistral's hero graph). Hovering a
   chip lights its edges and neighbours and dims the rest. */
export function FocusGraph({ rows, edges }: { rows: FocusNode[][]; edges: [string, string][] }) {
  const box = useRef<HTMLDivElement>(null);
  const chips = useRef<Record<string, HTMLElement | null>>({});
  const [segs, setSegs] = useState<Seg[]>([]);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [active, setActive] = useState<string | null>(null);

  useIso(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => {
      const b = el.getBoundingClientRect();
      const c = (id: string) => {
        const r = chips.current[id]?.getBoundingClientRect();
        return r ? { x: r.left - b.left + r.width / 2, y: r.top - b.top + r.height / 2 } : null;
      };
      const next: Seg[] = [];
      for (const [a, bb] of edges) {
        const p = c(a);
        const q = c(bb);
        if (p && q) next.push({ a, b: bb, x1: p.x, y1: p.y, x2: q.x, y2: q.y });
      }
      setSegs(next);
      setSize({ w: b.width, h: b.height });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, [edges]);

  const linked = (id: string) => active === id || edges.some(([a, b]) => (a === active && b === id) || (b === active && a === id));

  return (
    <div ref={box} className="relative py-4" onPointerLeave={() => setActive(null)}>
      <svg className="absolute inset-0 pointer-events-none" width={size.w} height={size.h} aria-hidden>
        {segs.map((s) => {
          const on = active !== null && (s.a === active || s.b === active);
          return (
            <line
              key={`${s.a}-${s.b}`}
              x1={s.x1}
              y1={s.y1}
              x2={s.x2}
              y2={s.y2}
              stroke={on ? "var(--orange)" : "color-mix(in srgb, var(--ink) 28%, transparent)"}
              strokeWidth={on ? 2 : 1}
              strokeDasharray={on ? "6 4" : undefined}
            >
              {on && <animate attributeName="stroke-dashoffset" from="20" to="0" dur="0.6s" repeatCount="indefinite" />}
            </line>
          );
        })}
      </svg>
      <div className="relative flex flex-col gap-7 md:gap-9">
        {rows.map((row, r) => (
          <div key={r} className="flex flex-wrap justify-center gap-x-6 gap-y-4 md:gap-x-12" style={{ paddingLeft: r % 2 ? "6%" : 0, paddingRight: r % 2 ? 0 : "6%" }}>
            {row.map((n) => {
              const dim = active !== null && !linked(n.id);
              return (
                <button
                  key={n.id}
                  type="button"
                  ref={(el) => {
                    chips.current[n.id] = el;
                  }}
                  onPointerEnter={() => setActive(n.id)}
                  onFocus={() => setActive(n.id)}
                  onBlur={() => setActive(null)}
                  className={`flex items-center gap-2.5 px-3.5 py-2 border text-base md:text-lg font-medium transition-[opacity,background-color,border-color] duration-150 ${
                    active === n.id
                      ? "bg-orange border-orange text-on-accent"
                      : n.core
                        ? "bg-panel border-ink"
                        : "bg-paper border-line text-ink-soft"
                  } ${dim ? "opacity-35" : ""}`}
                >
                  {n.icon && (
                    <span className={active === n.id ? "" : "text-ink"} style={{ ["--px-accent" as string]: active === n.id ? "#fff" : undefined }}>
                      <Icon name={n.icon} size={18} />
                    </span>
                  )}
                  {n.label}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
