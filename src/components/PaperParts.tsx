import type { Publication } from "@/lib/schemas";

const ME = /nandu/i;

export function Authors({ authors }: { authors: string[] }) {
  return (
    <>
      {authors.map((a, i) => (
        <span key={a} className="[&>span]:whitespace-nowrap">
          {ME.test(a) ? <span className="font-semibold text-ink underline decoration-orange decoration-2 underline-offset-4">{a}</span> : <span>{a}</span>}
          {i < authors.length - 1 ? ", " : ""}
        </span>
      ))}
    </>
  );
}

/** A paper's key numbers in a ruled strip. */
export const KeyNumbers = ({ of: pub }: { of: Publication }) =>
  pub.highlights.length > 0 && (
    <div className="border-t border-line">
      <dl className="frame grid grid-cols-2 md:grid-cols-4">
        {pub.highlights.map((h) => (
          <div key={h.label} className="flex flex-col-reverse justify-end border-line px-5 py-6 max-md:[&:nth-child(even)]:border-l max-md:[&:nth-child(n+3)]:border-t md:px-9 md:[&:not(:first-child)]:border-l">
            <dt className="mt-2 text-sm leading-snug text-ink-soft text-pretty">{h.label}</dt>
            <dd className="whitespace-nowrap text-[1.75rem] font-medium leading-none tracking-[-0.03em] tabular-nums md:text-[2rem]">{h.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
