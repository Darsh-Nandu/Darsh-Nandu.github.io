"use client";

import { Children, useCallback, useEffect, useRef, useState } from "react";
import { Chevron } from "@/components/Sprite";

/** A row of cards that slides a screenful at a time, with dots and arrows.
 *  When every card already fits, the controls stay hidden. */
export function Carousel({ children, label }: { children: React.ReactNode; label: string }) {
  const track = useRef<HTMLUListElement>(null);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(0);

  const measure = useCallback(() => {
    const el = track.current;
    const first = el?.children[0] as HTMLElement | undefined;
    const second = el?.children[1] as HTMLElement | undefined;
    if (!el || !first || !second) return null;
    const step = second.offsetLeft - first.offsetLeft;
    const css = getComputedStyle(el);
    const room = el.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight);
    const shown = Math.max(1, Math.floor((room + 14) / step));
    return { el, jump: step * shown, count: Math.ceil(el.children.length / shown) };
  }, []);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const update = () => {
      const m = measure();
      if (!m) return;
      setPages(m.count);
      const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
      setPage(end && m.count > 1 ? m.count - 1 : Math.min(m.count - 1, Math.round(el.scrollLeft / m.jump)));
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, [measure]);

  const go = (to: number) => {
    const m = measure();
    m?.el.scrollTo({ left: to * m.jump, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  return (
    <div>
      <div className={`carousel-bar flex items-center justify-between pt-9 ${pages > 1 ? "" : "invisible -mb-10 max-sm:hidden"}`}>
        <div className="flex h-10 items-center gap-2 rounded-[4px] bg-[var(--btn)] px-3.5">
          {Array.from({ length: pages }, (_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`${label}, page ${i + 1} of ${pages}`}
              aria-current={i === page ? "true" : undefined}
              onClick={() => go(i)}
              className={`h-2 cursor-pointer rounded-full transition-all duration-300 ${i === page ? "w-8 bg-ink" : "w-2 bg-ink/25 hover:bg-ink/50"}`}
            />
          ))}
        </div>
        <div className="flex gap-2">
          {[-1, 1].map((d) => (
            <button
              key={d}
              type="button"
              aria-label={d < 0 ? "Previous" : "Next"}
              disabled={d < 0 ? page === 0 : page === pages - 1}
              onClick={() => go(page + d)}
              className="grid size-10 cursor-pointer place-items-center rounded-[4px] bg-[var(--btn)] transition-colors hover:bg-ink/15 disabled:cursor-default disabled:text-ink/30 disabled:hover:bg-[var(--btn)]"
            >
              <Chevron className={d < 0 ? "-scale-x-100" : ""} />
            </button>
          ))}
        </div>
      </div>
      <ul ref={track} aria-label={label} className="carousel">
        {Children.map(children, (c) => (
          <li>{c}</li>
        ))}
      </ul>
    </div>
  );
}
