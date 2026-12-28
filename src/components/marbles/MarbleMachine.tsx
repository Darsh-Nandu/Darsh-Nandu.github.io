"use client";

import { useEffect, useRef } from "react";
import { PaintedScene } from "@/components/PaintedScene";
import { COLOURS, MarbleRun, R, seeded } from "@/components/marbles/run";

/* One marble, 6 art pixels across: w is the shine, then light, base, shade and dark. */
const BALL = [".bbbb.", "blwbbs", "bwlbbs", "blbbss", "bbbssd", ".ssdd."];
const TONES: Record<string, string>[] = [
  { w: "#ffffff", l: "#ffcf96", b: "#ff8a1f", s: "#dd6210", d: "#a43f22" },
  { w: "#ffffff", l: "#b7b0ff", b: "#7468f7", s: "#5346d8", d: "#3a2f9c" },
  { w: "#ffffff", l: "#ffc3e2", b: "#f57fbb", s: "#d3579a", d: "#97357a" },
  { w: "#ffffff", l: "#fff0b0", b: "#ffcb33", s: "#e59f13", d: "#ad6b1c" },
  { w: "#ffffff", l: "#b6e4ff", b: "#4fabf7", s: "#2580dc", d: "#1b559f" },
  { w: "#ffffff", l: "#bdf0c0", b: "#4fc273", s: "#2a9657", d: "#1c6a4d" },
  { w: "#ffffff", l: "#ffb49c", b: "#f2553a", s: "#c93528", d: "#8e2138" },
];
/** Where the painting's zero is, and how wide and tall it is, in art pixels. */
const [ZERO, WIDE, TALL] = [580, 1284, 260];

/** What the button beside the title does. */
let drop: () => void = () => {};

/** All seven colours side by side, at `s` screen pixels to an art pixel. */
function sheet(s: number) {
  const c = document.createElement("canvas");
  c.width = Math.ceil(COLOURS * 7 * s);
  c.height = Math.ceil(6 * s);
  const g = c.getContext("2d")!;
  TONES.forEach((tones, k) =>
    BALL.forEach((row, y) =>
      [...row].forEach((t, x) => {
        if (t === ".") return;
        g.fillStyle = tones[t];
        const [x0, y0] = [Math.round((k * 7 + x) * s), Math.round(y * s)];
        g.fillRect(x0, y0, Math.round((k * 7 + x + 1) * s) - x0, Math.round((y + 1) * s) - y0);
      }),
    ),
  );
  return c;
}

/** The marble machine behind the title of the Experiments page. It is a Galton board: at every pin a marble goes left
 *  or right by chance, and the pile still comes out as a bell curve. The bins empty onto the rail, and it starts again. */
export function MarbleMachine() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const count = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = canvas.current!;
    const set = el.parentElement!;
    const desk = set.parentElement!;
    const g = el.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let run = new MarbleRun(still ? seeded(11) : Math.random);
    run.fill(still ? 48 : 14);
    let before = 0;
    let [s, left, balls] = [0, 0, sheet(1)];
    let frame = 0;
    let last = 0;

    const size = () => {
      const [a, b] = [set.getBoundingClientRect(), desk.getBoundingClientRect()];
      // Hidden, for example in print: nothing to draw
      if (!a.width || !b.width) return (s = 0);
      const [wide, tall] = [Math.round(b.width), Math.round(Math.min(b.height, a.height))];
      left = a.left - b.left;
      if (a.width / WIDE !== s) balls = sheet((s = a.width / WIDE));
      el.width = wide;
      el.height = tall;
      el.style.cssText = `left:${-left}px;width:${wide}px;height:${tall}px`;
    };
    const paint = (dt: number) => {
      if (!s) return;
      g.clearRect(0, 0, el.width, el.height);
      const ball = Math.round(6 * s);
      run.step(dt, -ZERO - left / s, (x, h, k) => {
        g.drawImage(balls, Math.round(k * 7 * s), 0, ball, balls.height, Math.round(left + (x + ZERO - R) * s), Math.round(el.height - (h + R) * s), ball, balls.height);
      });
      if (run.dropped !== before && count.current) count.current.textContent = String((before = run.dropped)).padStart(4, "0");
    };
    const tick = (t: number) => {
      paint(Math.min(0.05, (t - last) / 1000));
      last = t;
      frame = requestAnimationFrame(tick);
    };
    const go = (on: boolean) => {
      cancelAnimationFrame(frame);
      if (!on || still) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    size();
    paint(0);
    drop = () => {
      if (!still) return run.more(14);
      // Without movement, a click shows the next pile
      const seen = run.dropped;
      run = new MarbleRun();
      run.fill(48);
      run.dropped += seen;
      paint(0);
    };
    const resize = new ResizeObserver(() => {
      size();
      paint(0);
    });
    resize.observe(desk);
    const view = new IntersectionObserver(([e]) => go(e.isIntersecting));
    view.observe(desk);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      view.disconnect();
      drop = () => {};
    };
  }, []);

  return (
    <PaintedScene scene="marbles" lamp="Light bulb">
      <span aria-hidden className="marbles-gears">
        <span className="desk-day" />
        <span className="desk-night" />
      </span>
      <span ref={count} aria-hidden className="marbles-count">
        0000
      </span>
      <canvas ref={canvas} aria-hidden className="marbles-balls" height={TALL} />
      <span aria-hidden className="marbles-front">
        <span className="desk-day" />
        <span className="desk-night" />
      </span>
      <span aria-hidden className="marbles-tap" title="A Galton board. Each marble goes left or right by chance, and the pile still makes a bell curve." onClick={() => drop()} />
    </PaintedScene>
  );
}

export function DropButton() {
  return (
    <button type="button" onClick={() => drop()} className="home-btn cursor-pointer !bg-[var(--tile)] hover:!bg-orange hover:!text-on-accent">
      <span aria-hidden className="marbles-dot" /> Drop some marbles
    </button>
  );
}
