"use client";

import { useEffect, useRef, useState } from "react";

/* A tiny live neural network drawn on a low-resolution canvas and scaled up
   with crisp pixels. Hovering (or tapping) a hidden unit adds a steering
   offset to its activation; everything downstream is recomputed each frame,
   so the output read-out shifts. That is activation steering in miniature. */

const W = 184;
const H = 112;
const LAYERS = [4, 6, 6, 5, 3];
const OUTPUTS = ["formal", "concise", "playful"];

function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

type Node = { x: number; y: number; l: number; i: number };

function build() {
  const r = rng(7);
  const nodes: Node[][] = LAYERS.map((n, l) => {
    const x = Math.round(14 + (l * (W - 28)) / (LAYERS.length - 1));
    const gap = 16;
    const y0 = Math.round(H / 2 - ((n - 1) * gap) / 2);
    return Array.from({ length: n }, (_, i) => ({ x, y: y0 + i * gap, l, i }));
  });
  const weights = LAYERS.slice(1).map((n, l) =>
    Array.from({ length: n }, () => Array.from({ length: LAYERS[l] }, () => (r() * 2 - 1) * 1.6)),
  );
  const phases = Array.from({ length: LAYERS[0] }, () => [0.4 + r() * 0.9, r() * 6.28]);
  return { nodes, weights, phases };
}

function line(x0: number, y0: number, x1: number, y1: number, put: (x: number, y: number, k: number) => void) {
  const dx = Math.abs(x1 - x0);
  const dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  let k = 0;
  for (;;) {
    put(x0, y0, k++);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) {
      err += dy;
      x0 += sx;
    }
    if (e2 <= dx) {
      err += dx;
      y0 += sy;
    }
  }
}

function mix(a: number[], b: number[], t: number) {
  return `rgb(${Math.round(a[0] + (b[0] - a[0]) * t)},${Math.round(a[1] + (b[1] - a[1]) * t)},${Math.round(a[2] + (b[2] - a[2]) * t)})`;
}

export function HeroNet() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const bars = useRef<(HTMLSpanElement | null)[]>([]);
  const vals = useRef<(HTMLSpanElement | null)[]>([]);
  const alphaRef = useRef(0.8);
  const [alpha, setAlpha] = useState(0.8);
  const [target, setTarget] = useState("auto");
  const steer = useRef<{ l: number; i: number } | null>(null);
  const user = useRef(false);

  useEffect(() => {
    const cv = canvas.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const { nodes, weights, phases } = build();
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let visible = true;
    let last = 0;
    let autoAt = 0;

    const pick = (e: PointerEvent) => {
      const b = cv.getBoundingClientRect();
      const x = ((e.clientX - b.left) / b.width) * W;
      const y = ((e.clientY - b.top) / b.height) * H;
      let best: Node | null = null;
      let bd = 10;
      for (const layer of nodes)
        for (const n of layer) {
          const d = Math.hypot(n.x - x, n.y - y);
          if (d < bd) {
            bd = d;
            best = n;
          }
        }
      return best && best.l > 0 && best.l < LAYERS.length - 1 ? best : null;
    };
    const setSteer = (n: { l: number; i: number } | null) => {
      steer.current = n;
      setTarget(n ? `h${n.l}[${n.i}]` : "none");
    };
    const onMove = (e: PointerEvent) => {
      user.current = true;
      setSteer(pick(e));
    };
    const onLeave = () => {
      user.current = false;
      autoAt = 0;
    };
    cv.addEventListener("pointermove", onMove);
    cv.addEventListener("pointerdown", onMove);
    cv.addEventListener("pointerleave", onLeave);

    const frame = (ms: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible || ms - last < 40) return;
      last = ms;
      const t = ms / 1000;
      const dark = document.documentElement.dataset.theme === "dark";
      const ink = dark ? [246, 243, 234] : [17, 16, 43];
      const cold = dark ? [38, 35, 80] : [236, 233, 255];
      const hot = [255, 130, 4];

      // Demo mode: wander between hidden units until someone takes over.
      if (!user.current && ms > autoAt) {
        autoAt = ms + 2600;
        const l = 1 + Math.floor(Math.random() * (LAYERS.length - 2));
        setSteer({ l, i: Math.floor(Math.random() * LAYERS[l]) });
      }

      const act: number[][] = [phases.map(([w, p]) => 0.5 + 0.5 * Math.sin(t * w + p))];
      for (let l = 1; l < LAYERS.length; l++) {
        act.push(
          weights[l - 1].map((row, i) => {
            let s = 0;
            for (let j = 0; j < row.length; j++) s += row[j] * (act[l - 1][j] - 0.5);
            let a = 0.5 + 0.5 * Math.tanh(s);
            const st = steer.current;
            if (st && st.l === l && st.i === i) a = Math.min(1, a + alphaRef.current);
            return a;
          }),
        );
      }

      ctx.clearRect(0, 0, W, H);
      for (let l = 1; l < LAYERS.length; l++) {
        for (const b of nodes[l]) {
          for (const a of nodes[l - 1]) {
            const w = weights[l - 1][b.i][a.i];
            const flow = Math.abs(w) * act[l - 1][a.i];
            const st = steer.current;
            const fromSteer = st && st.l === l - 1 && st.i === a.i;
            ctx.fillStyle = fromSteer
              ? `rgba(47,207,209,${0.35 + flow * 0.3})`
              : `rgba(${ink[0]},${ink[1]},${ink[2]},${0.05 + flow * 0.1})`;
            const len = Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y));
            const head = Math.floor((t * 22 + (a.i * 7 + b.i * 13 + l * 5)) % (len + 14));
            line(a.x, a.y, b.x, b.y, (x, y, k) => {
              if (flow > 0.55 && k >= head - 2 && k <= head) {
                ctx.fillStyle = fromSteer ? "#2fcfd1" : "#ff8204";
                ctx.fillRect(x, y, 1, 1);
                ctx.fillStyle = fromSteer
                  ? `rgba(47,207,209,${0.35 + flow * 0.3})`
                  : `rgba(${ink[0]},${ink[1]},${ink[2]},${0.05 + flow * 0.1})`;
              } else ctx.fillRect(x, y, 1, 1);
            });
          }
        }
      }
      for (const layer of nodes)
        for (const n of layer) {
          const st = steer.current;
          const on = st && st.l === n.l && st.i === n.i;
          const s = on ? 5 : 4;
          ctx.fillStyle = on ? "#2fcfd1" : `rgb(${ink[0]},${ink[1]},${ink[2]})`;
          ctx.fillRect(n.x - s, n.y - s, s * 2 + 1, s * 2 + 1);
          ctx.fillStyle = mix(cold, hot, act[n.l][n.i]);
          ctx.fillRect(n.x - s + 1, n.y - s + 1, s * 2 - 1, s * 2 - 1);
        }

      const out = act[LAYERS.length - 1];
      const sum = out.reduce((a, b) => a + b, 0) || 1;
      out.forEach((v, i) => {
        const p = v / sum;
        const bar = bars.current[i];
        if (bar) bar.style.width = `${Math.round(p * 100)}%`;
        const val = vals.current[i];
        if (val) val.textContent = p.toFixed(2);
      });
      if (reduced) cancelAnimationFrame(raf);
    };
    raf = requestAnimationFrame(frame);

    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(cv);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      cv.removeEventListener("pointermove", onMove);
      cv.removeEventListener("pointerdown", onMove);
      cv.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <figure className="bg-panel border border-line shadow-[8px_8px_0_var(--tint)]">
      <figcaption className="flex items-center justify-between gap-3 px-3 h-9 border-b border-line">
        <span className="flex items-center gap-2 label text-ink-soft">
          <span className="w-2 h-2 bg-orange" />
          steer.py · live
        </span>
        <span className="label text-ink-soft">
          target <span className="text-ink bg-cyan/30 px-1">{target}</span>
        </span>
      </figcaption>
      <div className="grid-paper">
        <canvas
          ref={canvas}
          width={W}
          height={H}
          className="block w-full cursor-crosshair touch-none"
          style={{ imageRendering: "pixelated", aspectRatio: `${W} / ${H}` }}
          role="img"
          aria-label="Interactive diagram of a small neural network. Hovering a hidden unit steers its activation and changes the outputs."
        />
      </div>
      <div className="grid sm:grid-cols-[1fr_auto] gap-x-6 gap-y-3 px-3 py-3 border-t border-line">
        <div className="space-y-1.5">
          {OUTPUTS.map((o, i) => (
            <div key={o} className="flex items-center gap-2">
              <span className="label w-16 text-ink-soft">{o}</span>
              <span className="flex-1 h-2.5 bg-tint">
                <span
                  ref={(el) => {
                    bars.current[i] = el;
                  }}
                  className="block h-full"
                  style={{ width: "33%", background: ["var(--indigo)", "var(--cyan)", "var(--orange)"][i] }}
                />
              </span>
              <span
                ref={(el) => {
                  vals.current[i] = el;
                }}
                className="label w-8 text-right tabular-nums"
              >
                0.33
              </span>
            </div>
          ))}
        </div>
        <label className="flex sm:flex-col sm:items-end justify-between gap-2">
          <span className="label text-ink-soft" style={{ textTransform: "none" }}>
            STEERING α <span className="text-ink tabular-nums">{alpha.toFixed(1)}</span>
          </span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.1}
            value={alpha}
            onChange={(e) => {
              const v = Number(e.target.value);
              alphaRef.current = v;
              setAlpha(v);
            }}
            className="w-32 accent-[var(--orange)]"
          />
        </label>
      </div>
      <p className="px-3 pb-3 text-xs text-ink-soft">Hover a hidden unit to steer it. The read-out is the model changing its mind.</p>
    </figure>
  );
}
