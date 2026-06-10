import { Button } from "@/components/ui/button";
import Link from "next/link";

export const GetStarted = () => {
  return (
    <div className="flex grow flex-col">
      <section className="container flex grow flex-col justify-center py-16 md:py-24">
        <div className="mx-auto max-w-3xl text-center">
          <p className="mb-4 text-sm font-medium uppercase tracking-[0.25em] text-muted-foreground">
            Verified quotes, ready to share
          </p>
          <h1 className="mb-6 text-5xl font-extrabold leading-none tracking-tight md:text-7xl">
            So Quoteable
          </h1>
          <p className="mx-auto mb-8 max-w-2xl text-lg leading-8 text-muted-foreground md:text-xl">
            Turn sourced quotes and images into polished quote cards you can
            save, remix, and share without losing the context that makes them
            trustworthy.
          </p>
        </div>
        <div className="mb-16 flex flex-col justify-center gap-3 sm:flex-row">
          <Button asChild size="lg">
            <Link href="/signin">Create account</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/signin">Sign in</Link>
          </Button>
        </div>
        <div className="rounded-3xl border bg-muted/40 p-6 md:p-10">
          <div className="grid gap-6 md:grid-cols-3">
            <div>
              <h2 className="mb-2 text-lg font-semibold">Capture the source</h2>
              <p className="text-sm leading-6 text-muted-foreground">
                Start from a quote with enough attribution to stay useful after
                it leaves your notes.
              </p>
            </div>
            <div>
              <h2 className="mb-2 text-lg font-semibold">Shape the image</h2>
              <p className="text-sm leading-6 text-muted-foreground">
                Pair words with visuals that feel intentional, not like another
                disposable social template.
              </p>
            </div>
            <div>
              <h2 className="mb-2 text-lg font-semibold">Share with context</h2>
              <p className="text-sm leading-6 text-muted-foreground">
                Keep the path from quote to card clear so a saved image can lead
                people back to the original idea.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
