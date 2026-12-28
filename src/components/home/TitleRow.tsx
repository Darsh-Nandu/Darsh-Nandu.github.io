import { InView, Roll } from "@/components/home/Motion";

/** Squares where a section's rule crosses the page frame. */
export const Knots = () => (
  <span aria-hidden className="pointer-events-none absolute inset-0 hidden lg:block">
    <span className="knot -bottom-[3px] -left-[3px]" />
    <span className="knot -bottom-[3px] -right-[3px]" />
  </span>
);

/** Heading on the left, a link or controls on the right, a full-width rule underneath. */
export function TitleRow({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="border-b border-line">
      <InView className="frame frame-pad py-9 flex flex-wrap items-center justify-between gap-x-8 gap-y-5">
        <h2 className="home-title">
          <Roll text={title} />
        </h2>
        {children}
        <Knots />
      </InView>
    </div>
  );
}
