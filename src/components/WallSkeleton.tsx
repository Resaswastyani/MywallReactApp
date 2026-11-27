import { WallTabs } from "./WallTabs";

/** Shown in the static shell while the latest posts load. */
export default function WallSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading wall">
      <WallTabs />
      <div className="h-[132px] border border-fb-border bg-fb-blue-pale" />
      <div className="mt-4 border-b border-fb-blue-light pb-1 text-[11px] font-bold text-fb-gray">Loading wall posts...</div>
      <ul>
        {[0, 1, 2].map((i) => (
          <li key={i} className="flex animate-pulse gap-2.5 border-t border-fb-line py-3 first:border-t-0">
            <span className="size-10 bg-fb-blue-light" />
            <span className="flex-1 space-y-2 pt-1">
              <span className="block h-2.5 w-24 bg-fb-blue-light" />
              <span className="block h-2.5 w-4/5 bg-fb-blue-pale" />
              <span className="block h-2.5 w-3/5 bg-fb-blue-pale" />
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
