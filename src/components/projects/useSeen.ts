"use client";

import { useEffect, useState, type RefObject } from "react";

export const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** True from the moment the element is first scrolled into view. */
export function useSeen(ref: RefObject<Element | null>, threshold = 0.45) {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setSeen(true);
        io.disconnect();
      },
      { threshold },
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, [ref, threshold]);
  return seen;
}
