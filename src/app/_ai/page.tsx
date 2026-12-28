import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/Cards";
import { AtlasHeader } from "@/components/SectionBackdrops";
import { TILE_COLORS } from "@/lib/colors";
import { Arrow, Icon, iconByName } from "@/components/PixelArt";
import { getDomains } from "@/lib/content";

export const metadata: Metadata = { title: "AI notes", description: "Field notes on the areas of AI I work in and read about." };

const STATUS_LABEL = { written: "Notes", drafting: "Drafting", planned: "Planned" } as const;

export default function AiPage() {
  const domains = getDomains();
  const written = domains.filter((d) => d.status === "written").length;
  return (
    <>
      <PageHeader
        tab="AI notes"
        title="A field guide to AI"
        blurb="My running notes on the areas of AI I work in and read about: what each one is, what I have done in it, and the questions I have not answered yet."
        dot="var(--indigo)"
        backdrop={<AtlasHeader />}
      >
        <p className="mt-6 flex flex-wrap gap-1.5">
          <span className="chip">{domains.length} areas</span>
          <span className="chip">{written} written up</span>
          <span className="chip">{domains.length - written} on the way</span>
        </p>
      </PageHeader>

      <div className="wrap pt-12 pb-24 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {domains.map((d, i) => {
          const color = TILE_COLORS[(d.tile - 1) % TILE_COLORS.length];
          const ready = d.status === "written";
          const work = d.papers.length + d.projects.length;
          return (
            <Link
              key={d.slug}
              href={`/ai/${d.slug}`}
              className={`group relative flex flex-col min-h-[15rem] p-5 border transition-transform duration-150 ease-[steps(3)] hover:-translate-y-1 ${
                i % 2 ? "hover:rotate-[0.7deg]" : "hover:-rotate-[0.7deg]"
              } ${ready ? "border-transparent text-on-accent" : "border-dashed border-line bg-panel hover:border-ink"}`}
              style={ready ? { background: color, boxShadow: `0 0 0 4px color-mix(in srgb, ${color} 35%, transparent)` } : undefined}
            >
              <div className="flex items-start justify-between">
                <span
                  className="w-14 h-14 grid place-items-center text-[#11102b]"
                  style={{ background: ready ? "rgba(255,255,255,0.55)" : color, ["--px-accent" as string]: ready ? "#11102b" : "#ffffff" }}
                >
                  <Icon name={iconByName(d.icon)} size={34} />
                </span>
                <span className="flex flex-col items-end gap-1.5">
                  <span className="font-pixel text-[10px] uppercase tracking-wider opacity-70">Area {String(i + 1).padStart(2, "0")}</span>
                  <span className={`label px-1.5 py-0.5 ${ready ? "bg-[#11102b] text-white" : "border border-line text-ink-soft"}`}>{STATUS_LABEL[d.status]}</span>
                </span>
              </div>
              <h2 className="mt-auto pt-8 text-2xl font-bold leading-tight tracking-tight">{d.title}</h2>
              <p className={`mt-2 text-sm leading-snug ${ready ? "opacity-80" : "text-ink-soft"}`}>{d.summary}</p>
              <div className="mt-4 flex items-center justify-between">
                <span className="label opacity-70">{work ? `${work} linked ${work === 1 ? "piece" : "pieces"} of work` : "no linked work yet"}</span>
                <Arrow size={11} className="transition-transform duration-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </Link>
          );
        })}
      </div>
    </>
  );
}
