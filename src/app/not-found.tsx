import Link from "next/link";
import { Arrow, PixelArt, ROBOT_A } from "@/components/PixelArt";

export default function NotFound() {
  return (
    <div className="grid-paper">
      <div className="wrap py-28 text-center">
        <span className="inline-block bob">
          <PixelArt rows={ROBOT_A} size={84} />
        </span>
        <h1 className="mt-6 font-display font-bold text-8xl leading-none">404</h1>
        <p className="mt-4 text-ink-soft">This activation leads nowhere. The page does not exist.</p>
        <Link href="/" className="btn btn-primary mt-8">
          Back home <Arrow />
        </Link>
      </div>
    </div>
  );
}
