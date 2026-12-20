export default function TopicsLoading() {
  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Slim Top Animated Progress Bar */}
      <div className="fixed inset-x-0 top-0 z-50 h-[3px] overflow-hidden bg-slate-200/70">
        <div className="h-full w-1/2 animate-pulse bg-blue-600" />
      </div>

      {/* Navbar Skeleton */}
      <div className="h-16 border-b border-slate-200/80 bg-white px-4">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between">
          <div className="h-7 w-36 animate-pulse rounded-lg bg-slate-200/80" />
          <div className="h-8 w-28 animate-pulse rounded-lg bg-slate-200/70" />
        </div>
      </div>

      {/* Search Header Skeleton */}
      <div className="border-b border-slate-200/80 bg-white">
        <div className="mx-auto max-w-6xl px-3.5 py-6 sm:px-6 lg:px-8">
          <div className="h-3 w-28 animate-pulse rounded bg-slate-200/80" />
          <div className="mt-3 h-7 w-3/4 max-w-md animate-pulse rounded-lg bg-slate-200/80" />
          <div className="mt-4 h-10 w-full max-w-sm animate-pulse rounded-xl bg-slate-100" />
        </div>
      </div>

      {/* 2-Column Mobile / 6-Column Desktop Department Shimmer */}
      <div className="mx-auto max-w-6xl px-3.5 py-6 sm:px-6 lg:px-8">
        <div className="mb-4 h-5 w-44 animate-pulse rounded bg-slate-200/80" />
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-28 animate-pulse rounded-2xl border border-slate-200/70 bg-white p-3.5"
            >
              <div className="h-8 w-8 rounded-xl bg-slate-200/80" />
              <div className="mt-4 h-3.5 w-3/4 rounded bg-slate-200/80" />
              <div className="mt-2 h-2.5 w-full rounded bg-slate-100" />
            </div>
          ))}
        </div>

        {/* Courses Grid Shimmer */}
        <div className="mt-8 mb-4 h-5 w-36 animate-pulse rounded bg-slate-200/80" />
        <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="h-44 animate-pulse rounded-2xl border border-slate-200/70 bg-white p-4"
            >
              <div className="h-4 w-20 rounded bg-slate-200/80" />
              <div className="mt-3 h-5 w-4/5 rounded bg-slate-200/80" />
              <div className="mt-2 h-3 w-full rounded bg-slate-100" />
              <div className="mt-1.5 h-3 w-2/3 rounded bg-slate-100" />
              <div className="mt-6 h-3 w-1/2 rounded bg-slate-200/70" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}