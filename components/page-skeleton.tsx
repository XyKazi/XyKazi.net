export function PageSkeleton() {
  return (
    <main>
      {/* Hero */}
      <section className="relative min-h-screen overflow-hidden pt-14">
        <div className="relative mx-auto flex min-h-[calc(100vh-3.5rem)] max-w-5xl flex-col justify-center px-4 py-16">
          <div className="space-y-10 animate-pulse">
            {/* Profile row */}
            <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
              <div className="h-28 w-28 rounded-2xl bg-card sm:h-32 sm:w-32" />
              <div className="flex flex-col items-center gap-3 sm:items-start">
                <div className="h-9 w-52 rounded-lg bg-card" />
                <div className="h-4 w-28 rounded-md bg-card/70" />
                <div className="h-4 w-72 rounded-md bg-card/50" />
              </div>
            </div>

            {/* Stats grid */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-20 rounded-xl bg-card" />
              ))}
            </div>

            {/* Completion rings */}
            <div className="flex flex-wrap items-center justify-center gap-8 rounded-xl border border-border/50 bg-card/30 p-6 sm:justify-between">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-24 w-24 rounded-full bg-card" />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Game showcase placeholder */}
      <section className="w-full border-t border-border/50 bg-card/15 py-10 md:py-12">
        <div className="w-full animate-pulse px-4 sm:px-8 lg:px-12">
          <div className="aspect-[21/9] min-h-[160px] w-full rounded-none bg-card/70 sm:rounded-2xl" />
          <div className="mt-4 h-24 max-w-2xl rounded-lg bg-card/50" />
        </div>
      </section>

      {/* Achievements */}
      <section className="border-t border-border/50 bg-card/20 py-16">
        <div className="mx-auto max-w-5xl space-y-4 px-4 animate-pulse">
          <div className="h-6 w-52 rounded-lg bg-card" />
          <div className="h-4 w-36 rounded-md bg-card/60" />
          <div className="mt-6 space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-20 rounded-xl bg-card" />
            ))}
          </div>
        </div>
      </section>

      {/* Library */}
      <section className="py-16">
        <div className="mx-auto max-w-5xl px-4 animate-pulse">
          <div className="mb-8 h-6 w-40 rounded-lg bg-card" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {Array.from({ length: 18 }).map((_, i) => (
              <div key={i} className="aspect-[3/4] rounded-xl bg-card" />
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
