import type { ReactNode } from "react";

/** The old-school profile tab strip, with only the Wall tab. */
export function WallTabs({ children }: { children?: ReactNode }) {
  return (
    <div className="mb-3 flex items-end justify-between border-b border-fb-border">
      <span className="-mb-px border border-b-white border-fb-border bg-white px-3 py-1 text-[12px] font-bold text-fb-text">
        Wall
      </span>
      <div className="pb-1">{children}</div>
    </div>
  );
}
