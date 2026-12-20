export default function SubjectLoading() {
  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Top Progress Pulse */}
      <div className="fixed inset-x-0 top-0 z-50 h-[2.5px] overflow-hidden bg-slate-200/70">
        <div className="h-full w-2/3 animate-pulse bg-blue-600" />
      </div>

      {/* Navbar Skeleton */}
      <div className="h-14 sm:h-16 border-b border-slate-200/80 bg-white px-4">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between">
          <div className="h-7 w-36 animate-pulse rounded-lg bg-slate-200/80" />
          <div className="h-8 w-24 animate-pulse rounded-xl bg-slate-200/70" />
        </div>
      </div>

      {/* Subject Header Skeleton */}
      <div className="border-b border-slate-200/80 bg-white">
        <div className="mx-auto max-w-6xl px-3.5 py-6 sm:px-6 lg:px-8">
          <div className="h-3.5 w-32 animate-pulse rounded bg-slate-200/80" />
          <div className="mt-3 h-7 w-2/3 max-w-md animate-pulse rounded-lg bg-slate-200/80" />
          <div className="mt-2.5 h-3.5 w-full max-w-xl animate-pulse rounded bg-slate-100" />
          <div className="mt-4 flex gap-2">
            <div className="h-7 w-20 animate-pulse rounded-lg bg-slate-100" />
            <div className="h-7 w-24 animate-pulse rounded-lg bg-slate-100" />
          </div>
        </div>
      </div>

      {/* Unit-Wise Syllabus Skeleton */}
      <div className="mx-auto max-w-6xl space-y-3.5 px-3.5 py-6 sm:px-6 lg:px-8">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="animate-pulse rounded-2xl border border-slate-200/75 bg-white p-4 sm:p-5"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="space-y-2 flex-1">
                <div className="h-3 w-16 rounded bg-blue-100/80" />
                <div className="h-4 w-3/4 max-w-sm rounded bg-slate-200/80" />
              </div>
              <div className="h-7 w-7 rounded-lg bg-slate-100" />
            </div>
            {idx === 0 && (
              <div className="mt-4 space-y-2 border-t border-slate-100 pt-3.5">
                <div className="h-9 w-full rounded-xl bg-slate-50" />
                <div className="h-9 w-full rounded-xl bg-slate-50" />
                <div className="h-9 w-5/6 rounded-xl bg-slate-50" />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}