import Link from "next/link";
import { Mosaic } from "@/components/home/Art";
import { Ripple } from "@/components/home/Motion";
import { SocialIcon, hasSocialIcon } from "@/components/home/SocialIcon";
import { Sprite } from "@/components/Sprite";
import { Stroll } from "@/components/Stroll";
import { isHidden } from "@/lib/sections";
import type { Profile } from "@/lib/schemas";

const PAGES = [
  { label: "Research", href: "/papers" },
  { label: "Projects", href: "/projects" },
  { label: "AI notes", href: "/ai" },
  { label: "Apps", href: "/apps" },
  { label: "Experiments", href: "/experiments" },
  { label: "Blog", href: "/blog" },
  { label: "About", href: "/#about" },
];

/** Name, links and a strip of ground with the elephant out for a walk. */
export function Footer({ profile }: { profile: Profile | null }) {
  const links = profile?.links;
  const name = profile?.name ?? "Darsh Nandu";
  const elsewhere = [
    { label: "GitHub", href: links?.github },
    { label: "LinkedIn", href: links?.linkedin },
    { label: "Scholar", href: links?.scholar },
    ...(links?.others ?? []),
  ].filter((l): l is { label: string; href: string } => Boolean(l.href));
  const files = [
    { label: "CV", href: links?.cv },
    { label: "RSS", href: "/rss.xml" },
  ].filter((l): l is { label: string; href: string } => Boolean(l.href));

  return (
    // The line on top lies over the one that ends most pages.
    <footer className="relative -mt-px border-t border-line">
      <div className="frame">
        <div className="frame-pad grid gap-x-10 gap-y-7 pb-36 pt-10 md:grid-cols-[1fr_auto] md:pt-12">
          <div>
            <p className="text-2xl font-medium leading-none tracking-[-0.02em]">{name}</p>
            <p className="mt-3 text-sm text-ink-soft">
              © {new Date().getFullYear()}, built pixel by pixel
            </p>
          </div>
          <div className="flex flex-col gap-y-4 md:items-end">
            <ul className="flex flex-wrap gap-x-6 gap-y-2 font-medium">
              {PAGES.filter((l) => !isHidden(l.href)).map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className="hover:text-accent-text">
                    {l.label}
                  </Link>
                </li>
              ))}
              {files.map((l) => (
                <li key={l.label}>
                  <a href={l.href} target="_blank" rel="noopener noreferrer" className="hover:text-accent-text">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
            <ul className="-mx-2 flex flex-wrap items-center">
              {elsewhere.map((l) => (
                <li key={l.label}>
                  <a href={l.href} target="_blank" rel="noopener noreferrer" aria-label={l.label} title={l.label} className="footer-icon">
                    {hasSocialIcon(l.label) ? <SocialIcon name={l.label} /> : l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div aria-hidden className="relative">
        <Stroll
          idle={<Sprite name="elephantIdle" px="var(--e)" ms={4800} />}
          walk={<Sprite name="elephantWalk" px="var(--e)" ms={760} />}
          hello={<Sprite name="elephantHello" px="var(--e)" ms={700} />}
        />
        <div className="relative h-20 overflow-hidden md:h-24">
          <div className="absolute inset-y-0 left-1/2 w-[max(100vw,240rem)] -translate-x-1/2">
            <Mosaic tone="orange" seed="footer-ground" cols={80} rows={2} />
          </div>
          <Ripple strength={0.7} />
        </div>
      </div>
    </footer>
  );
}
