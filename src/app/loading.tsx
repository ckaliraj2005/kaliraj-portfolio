export default function Loading() {
  return (
    <div className="min-h-screen bg-[var(--bg-primary)] px-4 py-12 sm:px-6">
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="h-14 animate-pulse rounded-2xl bg-[var(--bg-surface)]" />
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="h-80 animate-pulse rounded-3xl bg-[var(--bg-surface)] lg:col-span-7" />
          <div className="h-80 animate-pulse rounded-3xl bg-[var(--bg-surface)] lg:col-span-5" />
        </div>
      </div>
    </div>
  );
}
