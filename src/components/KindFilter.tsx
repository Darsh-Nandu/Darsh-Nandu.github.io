"use client";

import { useState } from "react";
import { TitleRow } from "@/components/home/TitleRow";

/** A titled section whose list items (each with a data-kind) can be narrowed to
 *  one kind. The hiding is one CSS rule per kind, so the items stay server-made. */
export function KindFilter({ title, total, kinds, children }: { title: string; total: number; kinds: { kind: string; label: string; count: number }[]; children: React.ReactNode }) {
  const [show, setShow] = useState("all");
  return (
    <section id="bench" className="scroll-mt-14 border-b border-line" data-show={show}>
      <TitleRow title={title}>
        <div role="group" aria-label="Show" className="flex flex-wrap gap-2">
          {[{ kind: "all", label: "All", count: total }, ...kinds].map((k) => (
            <button key={k.kind} type="button" aria-pressed={show === k.kind} onClick={() => setShow(k.kind)} className="home-btn cursor-pointer !gap-2 !px-3.5 !py-2.5 aria-pressed:!bg-ink aria-pressed:!text-paper">
              {k.label} <span className="tabular-nums opacity-60">{k.count}</span>
            </button>
          ))}
        </div>
      </TitleRow>
      {children}
    </section>
  );
}
