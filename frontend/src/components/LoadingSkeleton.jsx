export default function LoadingSkeleton({ count = 4 }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="glass-card animate-pulse p-6"
          aria-hidden="true"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-full bg-white/10" />
              <div className="space-y-1.5">
                <div className="h-3 w-28 rounded bg-white/10" />
                <div className="h-2.5 w-16 rounded bg-white/5" />
              </div>
            </div>
            <div className="h-6 w-20 rounded-full bg-white/10" />
          </div>
          <div className="mt-5 space-y-2.5">
            <div className="h-3.5 w-full rounded bg-white/10" />
            <div className="h-3.5 w-11/12 rounded bg-white/10" />
            <div className="h-3.5 w-3/4 rounded bg-white/10" />
          </div>
          <div className="mt-6 flex gap-2 border-t border-white/5 pt-4">
            <div className="h-7 w-14 rounded-xl bg-white/5" />
            <div className="h-7 w-14 rounded-xl bg-white/5" />
            <div className="h-7 w-14 rounded-xl bg-white/5" />
          </div>
        </div>
      ))}
    </div>
  );
}
