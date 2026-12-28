"use client";

import { useRef, useState, type ReactNode } from "react";

/** One tooltip for a whole chart: it shows the `data-tip` of whatever is under the pointer. The charts stay server-made. */
export function Tips({ children, className }: { children: ReactNode; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState<{ text: string; x: number; y: number; flip: boolean } | null>(null);
  const move = (e: React.PointerEvent) => {
    const text = (e.target as Element).closest?.("[data-tip]")?.getAttribute("data-tip");
    if (!text) return setTip(null);
    const r = box.current!.getBoundingClientRect();
    const x = e.clientX - r.left;
    setTip({ text, x, y: e.clientY - r.top, flip: x > r.width / 2 });
  };
  return (
    <div ref={box} className={`relative ${className ?? ""}`} onPointerMove={move} onPointerDown={move} onPointerLeave={() => setTip(null)}>
      {children}
      {tip && (
        <span aria-hidden className="pp-tip" data-flip={tip.flip || undefined} style={{ left: tip.x, top: tip.y }}>
          {tip.text}
        </span>
      )}
    </div>
  );
}
