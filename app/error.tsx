"use client";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-navy text-2xl font-bold">Something went wrong</h1>
      <p className="text-sm text-gray-600">
        An unexpected error occurred while loading this page.
      </p>
      <button
        type="button"
        onClick={reset}
        className="border-navy text-navy hover:border-coral hover:text-coral border px-4 py-2 text-xs font-bold tracking-wider uppercase transition-colors"
      >
        Try again
      </button>
    </main>
  );
}
