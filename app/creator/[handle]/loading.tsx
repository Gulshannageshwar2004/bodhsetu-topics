export default function CreatorProfileLoading() {
  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <div className="fixed inset-x-0 top-0 z-50 h-[2.5px] overflow-hidden bg-slate-200/70">
        <div className="h-full w-2/3 animate-pulse bg-blue-600" />
      </div>
      <div className="h-14 sm:h-16 border-b border-slate-200/80 bg-white" />
      <div className="mx-auto max-w-5xl px-3.5 py-6 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white animate-pulse">
          <div className="h-24 sm:h-32 w-full bg-slate-200" />
          <div className="p-5 sm:p-7">
            <div className="-mt-14 h-20 w-20 rounded-2xl border-4 border-white bg-slate-300" />
            <div className="mt-4 h-6 w-48 rounded bg-slate-200" />
            <div className="mt-2 h-3.5 w-72 rounded bg-slate-100" />
          </div>
        </div>
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-40 animate-pulse rounded-2xl border border-slate-200/75 bg-white p-5"
            />
          ))}
        </div>
      </div>
    </div>
  );
}