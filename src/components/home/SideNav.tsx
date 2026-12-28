"use client";

import { useEffect, useState } from "react";
import { Chevron } from "@/components/Sprite";

/** Section list that stays in view and marks the row being read. */
export function SideNav({ items }: { items: { id: string; label: string }[] }) {
  const [active, setActive] = useState(items[0]?.id);
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((e) => e.isIntersecting);
        if (hit) setActive(hit.target.id);
      },
      // A thin line 40% down the window decides which row counts as current.
      { rootMargin: "-40% 0px -60% 0px" },
    );
    for (const { id } of items) {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, [items]);

  return (
    <nav aria-label="Research questions" className="sticky top-24 border border-line rounded-[4px] divide-y divide-line">
      {items.map((i) => (
        <a
          key={i.id}
          href={`#${i.id}`}
          aria-current={active === i.id ? "true" : undefined}
          className={`flex items-center justify-between gap-3 px-4 py-3 text-[0.95rem] font-medium transition-colors hover:text-ink ${active === i.id ? "text-ink bg-[var(--shade)]" : "text-ink-soft"}`}
        >
          {i.label}
          {active === i.id && <Chevron />}
        </a>
      ))}
    </nav>
  );
}
