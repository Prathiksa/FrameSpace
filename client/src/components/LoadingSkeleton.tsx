export function PhotoGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="columns-1 sm:columns-2 lg:columns-3 gap-6">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="break-inside-avoid mb-6 space-y-2.5 animate-pulse">
          <div
            className={`w-full rounded-xl bg-[#1e1f1a] ${
              idx % 2 === 0 ? 'aspect-[4/5]' : 'aspect-[4/3]'
            }`}
          />
          <div className="h-3 w-2/3 rounded bg-[#1e1f1a]" />
          <div className="h-2.5 w-1/3 rounded bg-[#1a1b17]" />
        </div>
      ))}
    </div>
  );
}

export function CardRowSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="rounded-xl border border-white/10 bg-[#161714] p-5 h-44 animate-pulse" />
      ))}
    </div>
  );
}
