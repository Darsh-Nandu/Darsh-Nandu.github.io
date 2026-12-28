import type { CSSProperties } from "react";
import { PaintedScene } from "@/components/PaintedScene";

/** Accuracy after each epoch of the run replayed on the page below. */
const ACCURACY = [84.7, 93.6, 94.4, 93.9, 94.7, 95.8, 96.4, 96.1, 96.7, 96.9];

/** Height of the lights on each server, in art pixels from the bottom. */
const LEDS = [32, 46, 61, 75];

/** The workshop bench: the laptop trains a small model, the fans of the
 *  graphics card turn, and the servers blink. */
export function Bench() {
  return (
    <PaintedScene scene="bench">
      <span aria-hidden className="bench-fans">
        <span className="desk-day" />
        <span className="desk-night" />
      </span>
      <div aria-hidden className="bench-screen">
        <p>&gt; uci run</p>
        <p className="bench-bar">
          {ACCURACY.map((a) => (
            <i key={a} />
          ))}
        </p>
        <p className="bench-count">
          <span>
            {ACCURACY.map((a) => (
              <b key={a}>{a.toFixed(1)}%</b>
            ))}
          </span>
        </p>
      </div>
      {LEDS.map((y, i) => (
        <span key={y} aria-hidden className="bench-led" style={{ "--y": y, "--i": i } as CSSProperties} />
      ))}
    </PaintedScene>
  );
}
