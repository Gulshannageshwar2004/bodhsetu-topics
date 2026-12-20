export default function TopicReaderLoading() {
  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Top Progress Pulse */}
      <div className="fixed inset-x-0 top-0 z-50 h-[2.5px] overflow-hidden bg-slate-200/70">
        <div className="h-full w-3/4 animate-pulse bg-blue-600" />
      </div>

      {/* Navbar Skeleton */}
      <div className="h-14 sm:h-16 border-b border-slate-200/80 bg-white px-4">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between">
          <div className="h-7 w-36 animate-pulse rounded-lg bg-slate-200/80" />
          <div className="h-8 w-24 animate-pulse rounded-xl bg-slate-200/70" />
        </div>
      </div>

      {/* Reader Split Layout Skeleton */}
      <div className="mx-auto max-w-6xl px-3.5 py-5 sm:px-6 lg:grid lg:grid-cols-12 lg:gap-7 lg:px-8 lg:py-8">
        {/* Desktop Left Syllabus Sidebar Shimmer */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="animate-pulse space-y-2.5 rounded-2xl border border-slate-200/75 bg-white p-4">
            <div className="h-4 w-28 rounded bg-slate-200/80" />
            <div className="mt-3 space-y-2">
              {Array.from({ length: 7 }).map((_, i) => (
                <div key={i} className="h-8 w-full rounded-lg bg-slate-100" />
              ))}
            </div>
          </div>
        </aside>

        {/* Main Article Shimmer */}
        <div className="lg:col-span-9">
          {/* Mobile Collapsible Topics Bar Placeholder */}
          <div className="mb-3.5 h-11 w-full animate-pulse rounded-xl border border-slate-200/75 bg-white lg:hidden" />

          <div className="animate-pulse rounded-2xl border border-slate-200/75 bg-white p-4 sm:p-7">
            {/* Breadcrumb & Title */}
            <div className="h-3.5 w-44 rounded bg-slate-200/80" />
            <div className="mt-3.5 h-7 w-4/5 rounded-lg bg-slate-200/90" />

            {/* YouTube-Style Creator Strip Shimmer */}
            <div className="mt-4 flex items-center justify-between gap-3 border-y border-slate-100 py-3">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-full bg-slate-200/80" />
                <div className="space-y-1.5">
                  <div className="h-3.5 w-28 rounded bg-slate-200/80" />
                  <div className="h-2.5 w-20 rounded bg-slate-100" />
                </div>
              </div>
              <div className="flex gap-2">
                <div className="h-8 w-16 rounded-lg bg-slate-100" />
                <div className="h-8 w-8 rounded-lg bg-slate-100" />
              </div>
            </div>

            {/* Article Paragraphs & Code Block Shimmer */}
            <div className="mt-6 space-y-3">
              <div className="h-3.5 w-full rounded bg-slate-100" />
              <div className="h-3.5 w-11/12 rounded bg-slate-100" />
              <div className="h-3.5 w-4/5 rounded bg-slate-100" />
              <div className="mt-5 h-32 w-full rounded-xl bg-slate-900/10" />
              <div className="mt-5 h-3.5 w-full rounded bg-slate-100" />
              <div className="h-3.5 w-3/4 rounded bg-slate-100" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}