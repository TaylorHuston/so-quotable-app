export default function GeneratorPage() {
  return (
    <section className="grid gap-[18px]">
      <div className="mb-[4px] flex items-end justify-between gap-5 max-[820px]:flex-col max-[820px]:items-stretch">
        <div>
          <h1 className="mb-2 text-[28px] font-semibold leading-[1.15]">
            Quote generator
          </h1>
          <p className="text-sm text-muted-foreground">
            Prepare a verified quote image draft.
          </p>
        </div>
        <button
          type="button"
          className="inline-flex min-h-[38px] items-center justify-center rounded-md border border-border bg-[hsl(var(--sq-button))] px-3.5 text-sm font-semibold text-foreground"
        >
          Save draft
        </button>
      </div>

      <div className="grid grid-cols-[1.45fr_.85fr] gap-[18px] max-[820px]:grid-cols-1">
        <section className="rounded-md border border-border bg-card">
          <div className="flex items-center justify-between gap-3 border-b border-border px-[18px] py-4">
            <h2 className="text-base font-bold">Quote draft</h2>
            <span className="text-xs text-muted-foreground">Unsaved</span>
          </div>
          <div className="grid gap-4 p-[18px]">
            <label className="grid gap-2 text-xs font-bold uppercase text-muted-foreground">
              Quote
              <textarea
                className="min-h-36 resize-y rounded-md border border-border bg-[hsl(var(--panel-2))] p-3 text-sm normal-case text-foreground outline-none"
                defaultValue="Good systems make the right thing easier to repeat."
              />
            </label>
            <label className="grid gap-2 text-xs font-bold uppercase text-muted-foreground">
              Source
              <input
                className="min-h-[38px] rounded-md border border-border bg-[hsl(var(--panel-2))] px-3 text-sm normal-case text-foreground outline-none"
                defaultValue="Design Notes"
              />
            </label>
          </div>
        </section>

        <aside className="grid gap-[18px]">
          <section className="rounded-md border border-border bg-card">
            <div className="flex items-center justify-between gap-3 border-b border-border px-[18px] py-4">
              <h2 className="text-base font-bold">Preview</h2>
              <span className="text-xs text-muted-foreground">Square</span>
            </div>
            <div className="p-[18px]">
              <div className="grid aspect-square place-items-center rounded-md border border-border bg-[hsl(var(--panel-2))] p-6">
                <div className="grid h-full w-full content-between rounded-md border border-border bg-card p-6">
                  <p className="text-2xl font-bold leading-tight">
                    Good systems make the right thing easier to repeat.
                  </p>
                  <div className="border-t border-border pt-3 text-xs text-muted-foreground">
                    Design Notes
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-md border border-border bg-card">
            <div className="grid grid-cols-2 gap-2.5 p-[18px]">
              <div className="rounded-md border border-border bg-[hsl(var(--panel-2))] p-3.5">
                <strong className="block text-[28px] leading-none">1</strong>
                <span className="mt-2 block text-xs text-muted-foreground">
                  Draft
                </span>
              </div>
              <div className="rounded-md border border-border bg-[hsl(var(--panel-2))] p-3.5">
                <strong className="block text-[28px] leading-none">0</strong>
                <span className="mt-2 block text-xs text-muted-foreground">
                  Exports
                </span>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </section>
  );
}
