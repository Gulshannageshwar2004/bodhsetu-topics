export default function CreatorStudioLoading() {
  return (
    <div className="min-h-screen bg-[#F7F7F5]">
      <div className="fixed inset-x-0 top-0 z-50 h-[2.5px] overflow-hidden bg-[#E4E4E0]">
        <div className="h-full w-2/3 animate-pulse bg-[#141413]" />
      </div>
      <div className="h-14 sm:h-16 border-b border-[#E4E4E0] bg-white" />
      <div className="mx-auto max-w-6xl px-3.5 py-6 sm:px-6 lg:px-8">
        <div className="h-7 w-48 animate-pulse rounded-lg bg-[#E9E9E4]" />
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="h-24 animate-pulse rounded-xl border border-[#E4E4E0] bg-white"
            />
          ))}
        </div>
        <div className="mt-5 h-64 animate-pulse rounded-xl border border-[#E4E4E0] bg-white" />
      </div>
    </div>
  );
}