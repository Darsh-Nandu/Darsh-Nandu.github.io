import { Card, CardFoot, CardLink, CardText, CardTitle, Dotted, Panel } from "@/components/CardGroup";
import { Sprite } from "@/components/Sprite";
import { experimentLook } from "@/lib/experiment-art";
import type { Experiment } from "@/lib/schemas";

export const STATUS: Record<Experiment["status"], { label: string }> = {
  idea: { label: "Just an idea" },
  tinkering: { label: "Tinkering" },
  working: { label: "It works" },
  shelved: { label: "Shelved" },
};

export function fmtMonth(d: string) {
  const [y, m] = d.split("-");
  return `${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][Number(m) - 1]} ${y}`;
}

export function StatusTag({ status }: { status: Experiment["status"] }) {
  return (
    <span className="label border bg-raised/60 px-1.5 py-0.5" style={{ color: `var(--${status})`, borderColor: "currentColor" }}>
      {STATUS[status].label}
    </span>
  );
}

const KIND = { experiment: "Experiment", toy: "Toy", idea: "Idea" };
const cardFacts = (e: Experiment) => [KIND[e.kind], STATUS[e.status].label, fmtMonth(e.date)];

/** One experiment, toy or idea: its moving picture on top, the words below. */
export function ExperimentCard({ exp }: { exp: Experiment }) {
  const { icon, ground } = experimentLook(exp.slug);
  return (
    <Card
      id={exp.slug}
      picture={
        <Panel ground={ground} seed={exp.slug.length}>
          <span className="mx-auto grid w-fit place-items-center">
            <Sprite name={icon} px={6} ms={3200} />
          </span>
        </Panel>
      }
    >
      <p className="mb-2 text-sm text-ink-soft">
        <Dotted items={cardFacts(exp)} />
      </p>
      <CardTitle href={`/experiments/${exp.slug}`}>{exp.title}</CardTitle>
      <CardText>{exp.summary}</CardText>
      <CardFoot>
        <p className="flex gap-4 font-medium">
          {exp.demo && <CardLink href={exp.demo}>Try it</CardLink>}
          {exp.repo && <CardLink href={exp.repo}>Code</CardLink>}
        </p>
      </CardFoot>
    </Card>
  );
}
