"use client";

import { useEffect, useRef } from "react";

export type Blob = { name: string; group: string; level: number };

const GROUP_COLOR: Record<string, [string, string]> = {
  language: ["#ffffff", "#11102b"],
  framework: ["#f9a8e8", "#11102b"],
  model: ["#6fdcdd", "#11102b"],
  infrastructure: ["#2c2580", "#ffffff"],
};

/* Tools as pixel blobs that drop into a tank and pile up (after ModelScope's
   model cloud). The pointer shoves them around; clicking shakes the tank.
   Without JS or with reduced motion they sit in a plain wrapped row. */
export function BlobField({ blobs }: { blobs: Blob[] }) {
  const tank = useRef<HTMLDivElement>(null);
  const els = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const el = tank.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const nodes = els.current.filter(Boolean) as HTMLDivElement[];
    let W = el.clientWidth;
    let H = el.clientHeight;
    const body = nodes.map((n, i) => {
      const r = n.offsetWidth / 2;
      Object.assign(n.style, { position: "absolute", left: "0", top: "0" });
      return { n, r, x: r + Math.random() * (W - 2 * r), y: -r - i * 46, vx: (Math.random() - 0.5) * 2, vy: 0 };
    });
    el.dataset.live = "1";
    let mx = -999;
    let my = -999;
    let raf = 0;
    let idle = 0;
    let running = false;

    const step = () => {
      let energy = 0;
      for (const b of body) {
        b.vy += 0.45;
        const dx = b.x - mx;
        const dy = b.y - my;
        const d = Math.hypot(dx, dy);
        if (d < b.r + 46 && d > 0.01) {
          const f = (b.r + 46 - d) * 0.06;
          b.vx += (dx / d) * f;
          b.vy += (dy / d) * f;
        }
        b.vx *= 0.985;
        b.vy *= 0.985;
        b.x += b.vx;
        b.y += b.vy;
      }
      for (let k = 0; k < 3; k++) {
        for (let i = 0; i < body.length; i++) {
          const a = body[i];
          for (let j = i + 1; j < body.length; j++) {
            const b = body[j];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const d = Math.hypot(dx, dy) || 0.01;
            const min = (a.r + b.r) * 0.96;
            if (d < min) {
              const nx = dx / d;
              const ny = dy / d;
              const push = (min - d) / 2;
              a.x -= nx * push;
              a.y -= ny * push;
              b.x += nx * push;
              b.y += ny * push;
              const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
              if (rel < 0) {
                a.vx += nx * rel * 0.6;
                a.vy += ny * rel * 0.6;
                b.vx -= nx * rel * 0.6;
                b.vy -= ny * rel * 0.6;
              }
            }
          }
          if (a.x < a.r) {
            a.x = a.r;
            a.vx = Math.abs(a.vx) * 0.4;
          }
          if (a.x > W - a.r) {
            a.x = W - a.r;
            a.vx = -Math.abs(a.vx) * 0.4;
          }
          if (a.y > H - a.r) {
            a.y = H - a.r;
            a.vy = -Math.abs(a.vy) * 0.3;
            a.vx *= 0.9;
          }
        }
      }
      for (const b of body) {
        energy += Math.abs(b.vx) + Math.abs(b.vy);
        // Snap to whole pixels so the blobs move like sprites.
        b.n.style.transform = `translate(${Math.round(b.x - b.r)}px,${Math.round(b.y - b.r)}px)`;
      }
      idle = energy / body.length < 0.9 ? idle + 1 : 0;
      if (idle > 90) {
        running = false;
        return;
      }
      raf = requestAnimationFrame(step);
    };
    const wake = () => {
      idle = 0;
      if (!running) {
        running = true;
        raf = requestAnimationFrame(step);
      }
    };
    const move = (e: PointerEvent) => {
      const b = el.getBoundingClientRect();
      mx = e.clientX - b.left;
      my = e.clientY - b.top;
      wake();
    };
    const leave = () => {
      mx = -999;
      my = -999;
    };
    const shake = () => {
      for (const b of body) {
        b.vy -= 9 + Math.random() * 6;
        b.vx += (Math.random() - 0.5) * 10;
      }
      wake();
    };
    const ro = new ResizeObserver(() => {
      W = el.clientWidth;
      H = el.clientHeight;
      wake();
    });
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        wake();
        io.disconnect();
      }
    });
    io.observe(el);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("click", shake);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("click", shake);
    };
  }, [blobs]);

  return (
    <div
      ref={tank}
      className="group/tank relative h-[27rem] overflow-hidden bg-indigo flex flex-wrap content-end gap-2 p-3 data-[live]:block data-[live]:p-0 cursor-pointer select-none"
    >
      <span className="absolute top-3 right-3 label text-white/70 z-10 pointer-events-none">click to shake</span>
      {blobs.map((b, i) => {
        const [bg, fg] = GROUP_COLOR[b.group] ?? GROUP_COLOR.language;
        const size = 52 + b.level * 10;
        return (
          <div
            key={b.name}
            ref={(el) => {
              els.current[i] = el;
            }}
            className="step-corners grid place-items-center text-center font-bold leading-tight will-change-transform"
            style={{ width: size, height: size, background: bg, color: fg, fontSize: Math.max(10, 9 + b.level) }}
          >
            <span className="px-1 break-words">{b.name}</span>
          </div>
        );
      })}
    </div>
  );
}
