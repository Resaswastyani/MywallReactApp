/** Shown in the static shell while the latest posts load. */
export default function WallSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading wall" className="animate-pulse">
      <div className="mb-3 h-9 w-full rounded-md bg-gray-100 sm:max-w-xs" />
      <div className="h-[112px] rounded border-2 border-dashed border-gray-200 bg-linear-to-r from-blue-50 to-transparent" />
      <div className="mt-2 mb-4 h-4 w-40 rounded bg-gray-100" />
      <div className="mb-4 h-32 rounded-lg border-2 border-dashed border-gray-200" />
      <div className="mb-6 flex justify-end">
        <div className="h-10 w-24 rounded bg-gray-200" />
      </div>
      <ul className="space-y-4">
        {[0, 1, 2].map((i) => (
          <li key={i} className="space-y-2 border-b border-gray-200 pb-4 last:border-b-0">
            <div className="flex justify-between">
              <div className="h-5 w-28 rounded bg-gray-200" />
              <div className="h-4 w-8 rounded bg-gray-100" />
            </div>
            <div className="h-4 w-11/12 rounded bg-gray-100" />
            <div className="h-4 w-2/3 rounded bg-gray-100" />
          </li>
        ))}
      </ul>
    </div>
  );
}
