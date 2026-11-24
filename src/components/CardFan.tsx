import { Icon, type IconName } from "@/components/PixelArt";

export type FanCard = { icon: IconName; color: string; label: string };

const X = [-112, -38, 38, 114];
const R = [-15, -5, 5, 15];

/* A fanned hand of pixel cards for a page header (after the Mistral docs
   hero). The hand spreads when the pointer comes near and the card under
   the pointer lifts. Decorative only. */
export function CardFan({ cards }: { cards: FanCard[] }) {
  return (
    <div
      aria-hidden
      className="fan hidden lg:block absolute z-10 right-[max(2rem,calc((100vw-80rem)/2+2.5rem))] top-1/2 -translate-y-1/2 w-[430px] h-[240px]"
    >
      {cards.slice(0, 4).map((c, i) => (
        <div key={c.label} className="fan-card absolute left-1/2 top-1/2 w-[150px] h-[200px]" style={{ ["--x" as string]: `${X[i]}px`, ["--r" as string]: `${R[i]}deg`, zIndex: i + 1 }}>
          <div className="bob w-full h-full" style={{ animationDelay: `${-i * 0.6}s` }}>
            <div className="step-corners relative w-full h-full p-3 text-white" style={{ background: c.color, ["--px-accent" as string]: "#ffd98a" }}>
              <span className="font-pixel text-[10px] uppercase tracking-wider opacity-80">{c.label}</span>
              <span className="absolute right-3 top-3 w-2 h-2 bg-white/70" />
              <span className="absolute left-3 bottom-3">
                <Icon name={c.icon} size={64} />
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
