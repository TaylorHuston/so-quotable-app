"use client";

export default function AdminError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="grid gap-4">
      <h1 className="mb-2 text-[28px] font-semibold leading-[1.15]">
        Admin dashboard unavailable
      </h1>
      <p className="max-w-prose text-sm leading-6 text-muted-foreground">
        User accounts could not be loaded. Try again in a moment.
      </p>
      <div>
        <button
          type="button"
          onClick={reset}
          className="inline-flex min-h-[38px] items-center justify-center rounded-md border border-border bg-[hsl(var(--sq-button))] px-3.5 text-sm font-semibold text-foreground"
        >
          Try again
        </button>
      </div>
    </section>
  );
}
