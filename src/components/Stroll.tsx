"use client";

import { useEffect, useRef } from "react";

type Poses = Record<"idle" | "walk" | "hello", React.ReactNode>;

/** Someone on the footer's ground. They wander about now and then, walk over to
 *  the mouse when it is in the footer, and wave when it is on them. */
export function Stroll({ idle, walk, hello }: Poses) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    const host = el?.closest("footer");
    if (!el || !host || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Everything is measured from the middle of the footer.
    let [x, goal, raf, last, timer] = [0, 0, 0, 0, 0];
    let led = false;
    const edge = () => Math.max(0, (host.clientWidth - el.offsetWidth) / 2 - 12);

    const step = (now: number) => {
      const gap = goal - x;
      const speed = Math.min(240, 80 + Math.abs(gap) * 0.4);
      x += Math.sign(gap) * Math.min(Math.abs(gap), (speed * Math.min(now - last, 50)) / 1000);
      last = now;
      el.style.setProperty("--face", gap < 0 ? "-1" : "1");
      el.style.transform = `translateX(${Math.round(x)}px)`;
      if (x === goal) {
        raf = 0;
        delete el.dataset.walk;
      } else raf = requestAnimationFrame(step);
    };
    const go = (to: number) => {
      const next = Math.max(-edge(), Math.min(edge(), to));
      // Small moves are not worth getting up for.
      if (!raf && Math.abs(next - x) < 28) return;
      goal = next;
      if (raf) return;
      el.dataset.walk = "";
      last = performance.now();
      raf = requestAnimationFrame(step);
    };

    const wander = () => {
      timer = window.setTimeout(
        () => {
          if (!led) go((Math.random() * 1.6 - 0.8) * edge());
          wander();
        },
        4000 + Math.random() * 5000,
      );
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      led = true;
      const r = host.getBoundingClientRect();
      go(e.clientX - r.left - r.width / 2);
    };
    const leave = () => {
      led = false;
    };
    const seen = new IntersectionObserver(([entry]) => {
      clearTimeout(timer);
      if (entry.isIntersecting) wander();
    });
    seen.observe(el);
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", leave);
    return () => {
      seen.disconnect();
      clearTimeout(timer);
      cancelAnimationFrame(raf);
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div className="stroll-row">
      <div ref={ref} className="stroll">
        <div className="stroll-body">
          <span data-pose="idle">{idle}</span>
          <span data-pose="walk">{walk}</span>
          <span data-pose="hello">{hello}</span>
        </div>
      </div>
    </div>
  );
}
