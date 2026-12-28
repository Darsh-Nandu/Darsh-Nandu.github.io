"use client";

import { useEffect, useRef, useState } from "react";
import { PROVIDERS } from "@/lib/projects-data";
import { still, useSeen } from "./useSeen";

type Ball = { x: number; y: number; vy: number; next: number; col: number | null; slot: number; hit: number };
const N = PROVIDERS.length;
const WIDE = 3;
const ROWS = 5;
/** After three failures in a row a provider rests: 30 seconds in the real gateway, 5 here. */
const REST = 5000;

/** A small model of the gateway. Requests run along the top and drop into the first provider that is up. */
export function Gateway() {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const seen = useSeen(box, 0.3);
  const [up, setUp] = useState<boolean[]>(() => PROVIDERS.map(() => true));
  const [rests, setRests] = useState<boolean[]>(() => PROVIDERS.map(() => false));
  const [mine, setMine] = useState(false);
  const upNow = useRef(up);
  useEffect(() => {
    upNow.current = up;
  }, [up]);

  // Until someone presses a button, the first provider goes down and comes back by itself.
  useEffect(() => {
    if (!seen || mine || still()) return;
    let down = false;
    const id = window.setInterval(() => {
      down = !down;
      setUp((u) => u.map((v, i) => (i === 0 ? !down : v)));
    }, 7000);
    return () => clearInterval(id);
  }, [seen, mine]);

  useEffect(() => {
    const el = canvas.current;
    const g = el?.getContext("2d");
    if (!el || !g) return;
    const piles = [11, 5, 0, 0, 0];
    const flying = PROVIDERS.map(() => 0);
    const slide = PROVIDERS.map(() => 0);
    const fails = PROVIDERS.map(() => 0);
    const until = PROVIDERS.map(() => 0);
    const fresh: { col: number; slot: number; t: number }[] = [];
    let balls: Ball[] = [];
    let w = 0;
    let h = 0;
    let colors = { move: "", land: "", bad: "", off: "", ink: "" };
    const paint = () => {
      const css = getComputedStyle(el);
      const v = (n: string) => css.getPropertyValue(n).trim();
      colors = { move: v("--c-orange"), land: v("--c-blue"), bad: v("--c-red"), off: v("--c-off"), ink: v("--card-ink") };
    };
    const size = () => {
      const r = el.getBoundingClientRect();
      const d = Math.min(3, devicePixelRatio || 1);
      w = r.width;
      h = r.height;
      el.width = Math.round(w * d);
      el.height = Math.round(h * d);
      g.setTransform(d, 0, 0, d, 0, 0);
    };
    const draw = (now: number) => {
      const step = Math.floor(Math.min(w / (N * 4.4), (h - 58) / (ROWS + 1)));
      const sq = step - 2;
      const rail = 12;
      const mouth = rail + 24;
      const cx = (i: number) => (w * (i + 0.5)) / N;
      const at = (col: number, slot: number) => ({ x: Math.round(cx(col) + ((slot % WIDE) - WIDE / 2) * step + 1), y: Math.round(h - 2 - (Math.floor(slot / WIDE) + 1) * step - slide[col]) });
      g.clearRect(0, 0, w, h);
      g.fillStyle = colors.off;
      for (let x = 0; x < w; x += 9) g.fillRect(x, rail + sq / 2 - 1, 3, 2);
      for (let i = 0; i < N; i++) {
        const half = (WIDE * step) / 2 + 3;
        const open = upNow.current[i];
        const resting = until[i] > now;
        g.fillStyle = open && !resting ? colors.ink : colors.bad;
        g.fillRect(Math.round(cx(i) - half), mouth, 3, 9);
        g.fillRect(Math.round(cx(i) + half - 3), mouth, 3, 9);
        if (!open || resting) g.fillRect(Math.round(cx(i) - half), mouth, half * 2, 3);
        for (let k = 0; k < piles[i]; k++) {
          const p = at(i, k);
          const f = fresh.find((q) => q.col === i && q.slot === k);
          g.fillStyle = f && now - f.t < 420 ? colors.move : colors.land;
          g.fillRect(p.x, p.y, sq, sq);
        }
      }
      for (const b of balls) {
        g.fillStyle = b.hit > now || b.next > N ? colors.bad : colors.move;
        g.fillRect(Math.round(b.x - sq / 2), Math.round(b.y), sq, sq);
      }
      return { step, sq, rail, mouth, cx, at };
    };

    paint();
    size();
    draw(0);
    const look = new MutationObserver(() => {
      paint();
      draw(performance.now());
    });
    look.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const fit = new ResizeObserver(() => {
      size();
      balls = [];
      flying.fill(0);
      draw(performance.now());
    });
    fit.observe(el);

    let raf = 0;
    let last = 0;
    let spawn = 0;
    let visible = false;
    const tell = (now: number) => setRests((r) => (r.some((v, i) => v !== until[i] > now) ? until.map((u) => u > now) : r));
    const frame = (now: number) => {
      raf = visible ? requestAnimationFrame(frame) : 0;
      const dt = Math.min(40, now - (last || now)) / 1000;
      last = now;
      const { sq, step, rail, mouth, cx, at } = draw(now);
      tell(now);
      spawn -= dt;
      if (spawn <= 0) {
        spawn = 0.42;
        balls.push({ x: -sq, y: rail, vy: 0, next: 0, col: null, slot: 0, hit: 0 });
      }
      for (let i = 0; i < N; i++) slide[i] = Math.max(0, slide[i] - dt * 90);
      balls = balls.filter((b) => {
        if (b.col === null) {
          while (b.next < N && until[b.next] > now) b.next++;
          b.x += dt * Math.max(150, w * 0.42);
          if (b.next >= N) {
            b.next = N + 1;
            return b.x < w + sq;
          }
          if (b.x < cx(b.next)) return true;
          b.x = cx(b.next);
          b.col = b.next;
          b.vy = 60;
          if (upNow.current[b.col]) b.slot = piles[b.col] + flying[b.col]++;
          else b.slot = -1;
          return true;
        }
        b.vy += dt * 1500;
        b.y += b.vy * dt;
        if (b.slot < 0) {
          // The lid is shut: bounce back to the line and go on to the next provider.
          if (b.vy > 0 && b.y > mouth - sq) {
            b.y = mouth - sq;
            b.vy = -260;
            b.hit = now + 500;
            const i = b.col;
            if (++fails[i] >= 3) until[i] = now + REST;
          } else if (b.vy < 0 && b.y <= rail) {
            b.y = rail;
            b.next = b.col + 1;
            b.col = null;
          }
          return true;
        }
        const goal = at(b.col, b.slot);
        b.x += (goal.x + sq / 2 - b.x) * Math.min(1, dt * 14);
        if (b.y < goal.y) return true;
        const i = b.col;
        flying[i]--;
        fails[i] = 0;
        piles[i]++;
        fresh.push({ col: i, slot: b.slot, t: now });
        if (fresh.length > 12) fresh.shift();
        if (piles[i] >= WIDE * ROWS) {
          piles[i] -= WIDE;
          slide[i] = step;
          fresh.forEach((f) => f.col === i && (f.slot -= WIDE));
          balls.forEach((o) => o !== b && o.col === i && o.slot >= 0 && (o.slot -= WIDE));
        }
        return false;
      });
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting && !still();
      if (visible && !raf) {
        last = 0;
        raf = requestAnimationFrame(frame);
      }
    });
    io.observe(el);
    return () => {
      visible = false;
      cancelAnimationFrame(raf);
      look.disconnect();
      fit.disconnect();
      io.disconnect();
    };
  }, []);

  const first = up.indexOf(true);
  const say = first === 0 ? "Groq is first in line, so it answers." : first < 0 ? "Everyone is down, so the app gets an error." : `${first === 1 ? "Groq is" : `The first ${first} are`} down, so ${PROVIDERS[first]} answers.`;
  return (
    <div ref={box} className="gate">
      <p className="pj-say" aria-live={mine ? "polite" : "off"}>
        {say}
      </p>
      <canvas ref={canvas} aria-hidden />
      <div className="gate-keys">
        {PROVIDERS.map((name, i) => (
          <button
            key={name}
            type="button"
            aria-pressed={up[i]}
            aria-label={`${name}: ${up[i] ? "up. Take it down" : "down. Bring it back"}`}
            onClick={() => {
              setMine(true);
              setUp((u) => u.map((v, k) => (k === i ? !v : v)));
            }}
          >
            <span>{name}</span>
            <small>{!up[i] ? (rests[i] ? "Resting" : "Down") : rests[i] ? "Resting" : "Up"}</small>
          </button>
        ))}
      </div>
      <p className="pj-note">Press a name to take it down. A small model, not live data.</p>
    </div>
  );
}
