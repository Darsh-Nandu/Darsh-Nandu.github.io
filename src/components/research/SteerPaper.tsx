import type { ReactNode } from "react";
import { Band, Fig, Legend, Wide } from "@/components/Figure";
import { Mosaic } from "@/components/home/Art";
import { Change, Closing, Limits, Piles } from "@/components/research/Charts";
import { ABLATION, LLAMAS } from "@/lib/steer";

const Fact = ({ children }: { children: string }) => <b className="rp-fact">{children}</b>;
const Slot = ({ children }: { children: string }) => <span className="rp-slot">{children}</span>;

const STEPS: [title: string, what: string, text: ReactNode][] = [
  [
    "The customer writes",
    "Facts are found and stored in a small graph.",
    <>
      Hi, this is <Fact>Asha</Fact>. The <Fact>kettle</Fact> from order <Fact>401</Fact> arrived broken.
    </>,
  ],
  [
    "Facts come out",
    "Typed placeholders take their places.",
    <>
      Hi, this is <Slot>CUSTOMER_NAME</Slot>. The <Slot>PRODUCT</Slot> from order <Slot>ORDER_ID</Slot> arrived broken.
    </>,
  ],
  [
    "The model replies, steered",
    "A nudge to its hidden states sets the tone.",
    <>
      I am so sorry, <Slot>CUSTOMER_NAME</Slot>. A new <Slot>PRODUCT</Slot> for order <Slot>ORDER_ID</Slot> is on its way.
    </>,
  ],
  [
    "Facts go back",
    "The stored values are looked up, not guessed.",
    <>
      I am so sorry, <Fact>Asha</Fact>. A new <Fact>kettle</Fact> for order <Fact>401</Fact> is on its way.
    </>,
  ],
];

/** The top of the page: one message on its way through the method. */
export function SteerHero() {
  return (
    <figure>
      <ol className="rp-steps frame !border-transparent">
        {STEPS.map(([title, what, text], i) => (
          <li key={title}>
            <p className="flex items-baseline gap-2.5 font-medium">
              <span className="tabular-nums text-ink-soft">{i + 1}</span>
              {title}
            </p>
            <p className="mt-1 text-sm leading-snug text-ink-soft">{what}</p>
            <p className="rp-steps-text">{text}</p>
          </li>
        ))}
      </ol>
      <div aria-hidden className="rp-ground">
        <Mosaic tone="blue" seed="shrivastava2026kggated" cols={34} rows={2} />
      </div>
      <figcaption className="rp-names">
        <span className="frame frame-pad block !border-transparent py-3 text-sm text-ink-soft">A made-up message, to show the method. Filled boxes are facts, and dashed boxes are the placeholders that stand in for them.</span>
      </figcaption>
    </figure>
  );
}

const TONES = [
  { kind: "anon" as const, name: "Warm" },
  { kind: "peer" as const, name: "Formal" },
];

export function SteerPaper() {
  return (
    <>
      <Wide
        id="tone"
        title="Steering sets the tone"
        text="A small nudge to the hidden states changes the tone without retraining the model. The clearest sign was how easy the replies were to read. In five of the six models, warm replies were easier to read than formal ones. The base model, the only one without chat training, went the other way."
      >
        <Fig
          n={1}
          title="Reading ease of warm and formal replies"
          caption="Flesch reading ease, where a higher score means easier to read. One square is one point. 100 cases per model, each written in both tones. The difference is significant in all six models."
          legend={<Legend items={TONES} />}
          head={["Reading ease", "Warm", "Formal"]}
          rows={LLAMAS.map((m) => [m.name, m.warm.toFixed(1), m.formal.toFixed(1)])}
        >
          <div className="grid grid-cols-2 gap-x-8 gap-y-9 md:grid-cols-3 lg:grid-cols-6">
            {LLAMAS.map((m) => (
              <div key={m.name} className="flex flex-col">
                <Piles
                  label={m.name}
                  items={[
                    { name: "Warm", n: m.warm, kind: "anon" },
                    { name: "Formal", n: m.formal, kind: "peer" },
                  ]}
                />
                <p className="mt-3 text-[0.95rem] font-medium leading-snug">{m.name}</p>
              </div>
            ))}
          </div>
        </Fig>
      </Wide>

      <Band
        title="The style stayed"
        text={
          <>
            <p>Adding the graph should not spoil the tone. We compared the same 100 cases with and without it.</p>
            <p>None of the style scores changed significantly. Only the length did: the replies got about 10% shorter.</p>
          </>
        }
      >
        <Fig
          n={2}
          title="What changed when the graph was added"
          caption="Effect sizes (Cohen's d) for LLaMA-2-7B-chat, warm replies. One square is 0.02. Significance is after Bonferroni correction."
          legend={
            <Legend
              items={[
                { kind: "third", name: "Significant" },
                { kind: "kept", name: "Not significant", pale: true },
              ]}
            />
          }
          head={["Measure", "With the graph", "Steering alone", "d", "Significant"]}
          rows={ABLATION.map((a) => [a.name, a.withGraph, a.alone, a.d.toFixed(3), a.sure ? "Yes" : "No"])}
        >
          <p aria-hidden className="rp-row rp-change !border-0 !pb-1 text-sm text-ink-soft">
            <span className="max-sm:hidden" />
            <span className="flex max-w-[24rem] justify-between">
              <span>Less with the graph</span>
              <span>More with the graph</span>
            </span>
          </p>
          {ABLATION.map((a) => (
            <div key={a.name} className="rp-row rp-change" data-soft={!a.sure || undefined}>
              <span>{a.name}</span>
              <Change d={a.d} kind={a.sure ? "third" : "kept"} pale={!a.sure} name={a.name} />
              <b>
                {a.d > 0 && "+"}
                {a.d.toFixed(3)}
              </b>
            </div>
          ))}
        </Fig>
      </Band>

      <Wide
        id="facts"
        title="How many facts come back"
        text="This is still the weak point. A fact counts only if it appears word for word in the reply. With the graph, between 1.2 and 3.7% of the stored facts did, depending on the model. Mostly the model writes its reply without the placeholder, and then there is nothing to fill in."
      >
        <Fig
          n={3}
          title="Facts found word for word in the reply, per 1,000 stored"
          caption="One square is one fact in a thousand. 100 cases per model, warm and formal replies together, all with the graph. The count is strict, because the graph also holds labels such as the customer's mood, which a reply rarely repeats."
          head={["Model", "Facts found"]}
          rows={LLAMAS.map((m) => [m.name, `${(m.facts * 100).toFixed(1)}%`])}
        >
          <div className="grid grid-cols-3 gap-x-6 gap-y-8 sm:grid-cols-6 lg:gap-x-14">
            {LLAMAS.map((m) => (
              <div key={m.name} className="flex flex-col">
                <Piles label={m.name} step={14} items={[{ name: "Facts found", n: m.facts * 1000, kind: "third" }]} className="!max-w-[7.5rem]" />
                <p className="mt-3 text-sm leading-snug max-lg:min-h-[2.75em]">{m.name}</p>
              </div>
            ))}
          </div>
        </Fig>
      </Wide>

      <Band title="What this does not show" text={<p>The main limits, as the paper states them.</p>}>
        <Limits
          items={[
            ["Facts are not guaranteed to survive.", "Most stored facts did not appear word for word in the replies."],
            ["One model was tested both ways.", "The test with and without the graph used LLaMA-2-7B-chat only. Repeating it on all six is future work."],
            ["Bigger was not better.", "Neither the style nor the number of facts kept grew steadily with the size of the model."],
            ["The facts must be in the message.", "The method protects what the customer wrote. It does not look anything up elsewhere."],
            ["The conversations are generated.", "Two AI agents wrote the 600 support cases. Real customers may write differently."],
            ["One message at a time.", "Longer conversations would need a graph that is kept between turns."],
          ]}
        />
      </Band>

      <Closing>The idea is to handle style and facts separately: steering sets the tone, and a graph holds the facts. Getting those facts back into the reply is the part that is still open.</Closing>
    </>
  );
}
