"use client";

import { useEffect, useRef, useState } from "react";

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Sets data-in once the element scrolls into view; CSS does the rest. */
export function InView({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setSeen(true);
        io.disconnect();
      },
      { threshold: 0.25 },
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} data-in={seen || undefined} className={`in-view ${className ?? ""}`}>
      {children}
    </div>
  );
}

/** Letters that roll up into place, a little out of step with each other. For
 *  sighted readers only: put the same text somewhere a screen reader can find it. */
export function Letters({ text, start = 0 }: { text: string; start?: number }) {
  let n = 0;
  return text.split(" ").map((word, w) => (
    <span key={w}>
      {w > 0 && " "}
      <span className="inline-block whitespace-nowrap">
        {[...word].map((ch, i) => {
          const k = n++;
          return (
            <span key={i} className="roll">
              <span style={{ ["--d" as string]: `${start + k * 16 + ((k * 7) % 5) * 34}ms` }}>{ch}</span>
            </span>
          );
        })}
      </span>
    </span>
  ));
}

export function Roll({ text, start }: { text: string; start?: number }) {
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        <Letters text={text} start={start} />
      </span>
    </>
  );
}

/** A paragraph that darkens word by word as it is scrolled past. */
export function ScrollText({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || still()) return;
    const words = [...el.querySelectorAll<HTMLElement>("span")];
    let raf = 0;
    const paint = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const p = (innerHeight * 0.88 - r.top) / (innerHeight * 0.42 + r.height * 0.6);
      words.forEach((w, i) => (w.style.opacity = i / words.length < p ? "1" : "0.18"));
    };
    const onScroll = () => {
      raf ||= requestAnimationFrame(paint);
    };
    paint();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
    };
  }, []);
  return (
    <p ref={ref} className={className}>
      {text
        .trim()
        .split(/\s+/)
        .map((w, i) => (
          <span key={i} className="transition-opacity duration-300">
            {w}{" "}
          </span>
        ))}
    </p>
  );
}

const noise = (x: number, y: number, k: number) => {
  const n = Math.sin(x * 127.1 + y * 311.7 + k * 74.7) * 43758.5453;
  return n - Math.floor(n);
};

/** Pixels that ripple out from the cursor and flicker until it leaves. They
 *  fill the parent, which must be `relative`, and start when the pointer enters
 *  the link around it (or the parent itself, outside a link). */
export function Ripple({ cell = 9, strength = 1 }: { cell?: number; strength?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    const box = cv?.parentElement;
    const host = box?.closest("a") ?? box;
    const ctx = cv?.getContext("2d");
    if (!cv || !box || !host || !ctx || still()) return;
    let raf = 0;
    let last = 0;
    let t0 = 0;
    let gone = 0;
    let ox = 0;
    let oy = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (now - last < 45) return;
      last = now;
      const t = (now - t0) / 1000;
      const fade = gone ? 1 - (now - gone) / 320 : 1;
      ctx.clearRect(0, 0, cv.width, cv.height);
      if (fade <= 0) {
        cancelAnimationFrame(raf);
        raf = 0;
        return;
      }
      const reach = t * 95;
      for (let y = 0; y < cv.height; y++)
        for (let x = 0; x < cv.width; x++) {
          const a = noise(x, y, 1);
          if (Math.hypot(x - ox, y - oy) + a * 9 > reach) continue;
          const beat = 0.5 + 0.5 * Math.sin(t * (1.5 + a * 2.5) + a * 40);
          const v = noise(x, y, 2);
          ctx.fillStyle = v > 0.5 ? `rgba(255,255,255,${(v - 0.5) * 0.62 * beat * fade * strength})` : `rgba(17,16,43,${v * 0.24 * beat * fade * strength})`;
          ctx.fillRect(x, y, 1, 1);
        }
    };
    const enter = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const r = box.getBoundingClientRect();
      cv.width = Math.ceil(r.width / cell);
      cv.height = Math.ceil(r.height / cell);
      cv.style.width = `${cv.width * cell}px`;
      cv.style.height = `${cv.height * cell}px`;
      ox = (e.clientX - r.left) / cell;
      oy = (e.clientY - r.top) / cell;
      t0 = performance.now();
      gone = 0;
      raf ||= requestAnimationFrame(frame);
    };
    const leave = () => {
      gone = performance.now();
    };
    host.addEventListener("pointerenter", enter);
    host.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      host.removeEventListener("pointerenter", enter);
      host.removeEventListener("pointerleave", leave);
    };
  }, [cell, strength]);
  return <canvas ref={ref} aria-hidden width={0} height={0} className="pointer-events-none absolute left-0 top-0 max-w-none" style={{ imageRendering: "pixelated" }} />;
}
