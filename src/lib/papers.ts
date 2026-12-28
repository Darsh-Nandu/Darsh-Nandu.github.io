import type { Publication } from "@/lib/schemas";

/** "Refusal Does Not Transfer: Why ..." -> a short headline and the rest. */
export function splitTitle(title: string): [head: string, rest: string] {
  const [, head, rest] = /^(.{12,}?)(?::\s+|\s+(?=for\s))(.+)$/.exec(title) ?? [null, title, ""];
  return [head, rest];
}

/** Everything a reader can open for a paper, most useful first. */
export function paperLinks(pub: Publication): { label: string; href: string }[] {
  return [
    pub.url && { label: "Read the paper", href: pub.url },
    pub.pdf && { label: "PDF", href: pub.pdf },
    pub.code && { label: "Code", href: pub.code },
    pub.doi && { label: "DOI", href: `https://doi.org/${pub.doi}` },
  ].filter(Boolean) as { label: string; href: string }[];
}
