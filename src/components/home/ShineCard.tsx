"use client";

import { useEffect, useRef } from "react";

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/** A card with a glossy surface. It tilts a little towards the pointer and a
 *  band of light slides across it, trailing the pointer slightly. On touch
 *  screens the light moves as the carousel is swiped instead. The light itself
 *  is drawn by <Glare>, from the variables set here. */
export function ShineCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    // The list item stays flat while the card tilts, so it gives steady numbers.
    const host = el?.parentElement;
    if (!el || !host || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const at = { x: -0.4, y: 0.5, on: 0 };
    const to = { ...at };
    let raf = 0;
    let last = 0;
    let idle: ReturnType<typeof setTimeout> | undefined;

    const paint = (now: number) => {
      const ease = 1 - Math.exp(-Math.min(now - last, 50) / 110);
      last = now;
      let moving = false;
      for (const k of ["x", "y", "on"] as const) {
        const gap = to[k] - at[k];
        if (Math.abs(gap) < 0.002) at[k] = to[k];
        else {
          at[k] += gap * ease;
          moving = true;
        }
        el.style.setProperty(`--${k}`, at[k].toFixed(4));
      }
      el.style.setProperty("--lift", at.on.toFixed(4));
      const turn = (clamp(at.x) - 0.5) * at.on * 10;
      const lean = (0.5 - clamp(at.y)) * at.on * 7;
      el.style.transform = at.on ? `perspective(1100px) rotateX(${lean.toFixed(2)}deg) rotateY(${turn.toFixed(2)}deg)` : "";
      raf = moving ? requestAnimationFrame(paint) : 0;
    };
    const run = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(paint);
    };
    const aim = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      to.x = (e.clientX - r.left) / r.width;
      to.y = (e.clientY - r.top) / r.height;
    };
    const enter = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      el.style.setProperty("--h", `${el.offsetHeight}px`);
      aim(e);
      // The light comes in from the side the pointer came from.
      if (at.on < 0.05) at.x = to.x < 0.5 ? -0.4 : 1.4;
      to.on = 1;
      run();
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      aim(e);
      run();
    };
    const leave = () => {
      to.on = 0;
      to.x = at.x < 0.5 ? -0.4 : 1.4;
      run();
    };
    const swipe = () => {
      const r = host.getBoundingClientRect();
      if (r.right < 0 || r.left > innerWidth) return;
      el.style.setProperty("--h", `${el.offsetHeight}px`);
      // Kept flat (no tilt) while a finger is moving it.
      at.on = to.on = 0;
      el.style.setProperty("--on", "1");
      el.style.setProperty("--x", (0.5 + (r.left + r.width / 2 - innerWidth / 2) / (innerWidth * 1.1)).toFixed(4));
      clearTimeout(idle);
      idle = setTimeout(() => el.style.setProperty("--on", "0"), 500);
    };

    const track = host.closest(".carousel");
    const touch = matchMedia("(hover: none)").matches;
    host.addEventListener("pointerenter", enter);
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", leave);
    if (touch) track?.addEventListener("scroll", swipe, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(idle);
      host.removeEventListener("pointerenter", enter);
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
      track?.removeEventListener("scroll", swipe);
    };
  }, []);
  return (
    <article ref={ref} className={`shine ${className}`}>
      {children}
    </article>
  );
}
