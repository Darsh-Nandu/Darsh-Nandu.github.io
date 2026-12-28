/* The coloured header shared by the paper and experiment pages: a sky with large
   quiet blocks, loose squares drifting in it, and a scene standing on its bottom
   edge. Colours come from data-sky on .sky-hero; the motion is in globals.css. */

/* [right %, top %, size in rem, colour]. They stay in the right quarter, clear
   of the title at every width. */
const LOOSE: [number, number, number, string][] = [
  [6, 16, 1.5, "var(--orange)"],
  [10, 25, 1.5, "#ffffff"],
  [21, 11, 1, "#ffffff"],
  [24, 31, 1.5, "var(--amber)"],
  [3, 42, 1, "#ffffff"],
  [16, 46, 1, "var(--red)"],
];

/** Places something in a scene, in units of --s (one pixel of the art). */
export const at = (left: number, bottom: number, z = 1) => ({ left: `calc(var(--s) * ${left})`, bottom: `calc(var(--s) * ${bottom})`, zIndex: z });

export const SkyBlocks = () => (
  <>
    <span className="sky-block right-[24%] top-0 h-[34%] w-[22%]" />
    <span className="sky-block right-0 top-[34%] h-[33%] w-[24%]" />
    <span className="sky-block right-[46%] top-[67%] h-[33%] w-[20%]" />
  </>
);

/** `children` stand in the scene box on the right. */
export function SkyScene({ loose = true, children }: { loose?: boolean; children: React.ReactNode }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <SkyBlocks />
      {loose &&
        LOOSE.map(([right, top, size, color], i) => (
          <span key={i} className="bob absolute max-md:hidden" style={{ right: `${right}%`, top: `${top}%`, width: `${size}rem`, height: `${size}rem`, background: color, animationDelay: `${-i * 0.7}s` }} />
        ))}
      <div className="absolute inset-0">
        <div className="frame h-full !border-transparent">
          <div className="scene">{children}</div>
        </div>
      </div>
    </div>
  );
}
