"use client";

import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function AdminPersonEditorError() {
  return (
    <section className="grid gap-4">
      <h1 className="text-[28px] font-semibold leading-[1.15]">
        Person unavailable
      </h1>
      <p className="max-w-prose text-sm leading-6 text-muted-foreground">
        This Person cannot be edited from the admin editor.
      </p>
      <div>
        <Button asChild variant="outline">
          <Link href="/admin">Back to admin</Link>
        </Button>
      </div>
    </section>
  );
}
