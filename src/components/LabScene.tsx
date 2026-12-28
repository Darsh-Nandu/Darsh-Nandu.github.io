import { at } from "@/components/SkyScene";
import { Sprite } from "@/components/Sprite";
import type { SpriteName } from "@/lib/sprites";

/* The lab: an elephant in goggles tips a test tube into a flask, which changes
   colour with every drop. The flask on the burner boils over into bubbles, each
   with an experiment inside, that drift up and pop. */
const px2 = "calc(var(--s) * 2)";
/* ORBS: the picture inside, and how far the bubble drifts. They leave every 4s
   and go left and up in turn, so a new one never meets the last. */
const ORBS: [SpriteName, dx: number, dy: number][] = [
  ["router", -52, 28],
  ["bug", -3, 38],
  ["lora", -48, 32],
  ["network", -3, 38],
];

export function LabScene() {
  return (
    <>
      <span className="absolute" style={at(0, 24)}>
        <Sprite name="elephantLab" px={px2} ms={3600} />
      </span>
      <span className="absolute" style={at(2, 0)}>
        <Sprite name="crate" px={px2} />
      </span>
      <span className="absolute" style={at(55, 0, 2)}>
        <Sprite name="bench" px={px2} />
      </span>
      <i className="lab-drop absolute" style={at(70, 52, 2)} />
      <span className="absolute" style={at(56, 16, 3)}>
        <Sprite name="cone" px={px2} ms={8000} />
      </span>
      <span className="absolute" style={at(92, 16, 3)}>
        <Sprite name="rack" px={px2} ms={2400} />
      </span>
      <span className="absolute" style={at(125, 16, 3)}>
        <Sprite name="boil" px={px2} ms={640} />
      </span>
      {ORBS.map(([name, dx, dy], i) => (
        <span key={name} className="orb absolute" style={{ ...at(123, 54, 2), ["--dx" as string]: dx, ["--dy" as string]: -dy, ["--wait" as string]: `${i * 4}s` }}>
          <span className="orb-ball">
            <Sprite name="orbFill" px="var(--s)" className="orb-fill" />
            <Sprite name={name} px="var(--s)" className="relative" />
            <Sprite name="orbRim" px="var(--s)" className="absolute inset-0" />
          </span>
          <Sprite name="orbPop" px="var(--s)" className="orb-pop absolute inset-0" />
        </span>
      ))}
    </>
  );
}
