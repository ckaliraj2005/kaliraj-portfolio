import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFoundPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg-primary)] px-4 text-center text-[var(--text-primary)]">
      <div className="surface-card max-w-md rounded-3xl p-8">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500/15 text-blue-500">
          <Compass className="h-6 w-6" />
        </div>
        <p className="mt-4 font-mono text-xs uppercase tracking-[0.2em] text-blue-500">404 — Not Found</p>
        <h1 className="mt-2 text-2xl font-semibold">Page Could Not Be Found</h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          The page you requested does not exist or may have been moved.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-500"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Portfolio</span>
        </Link>
      </div>
    </main>
  );
}
