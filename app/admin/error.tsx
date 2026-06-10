"use client";

import { Button } from "@/components/ui/button";

export default function AdminError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="min-h-screen bg-background px-6 py-8">
      <section className="mx-auto flex w-full max-w-5xl flex-col gap-4">
        <h1 className="text-2xl font-semibold tracking-tight">
          Admin dashboard unavailable
        </h1>
        <p className="max-w-prose text-sm leading-6 text-muted-foreground">
          User accounts could not be loaded. Try again in a moment.
        </p>
        <div>
          <Button type="button" onClick={reset}>
            Try again
          </Button>
        </div>
      </section>
    </main>
  );
}
