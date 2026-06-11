"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/convex/_generated/api";
import { useMutation, useQuery } from "convex/react";
import { FormEvent, useState } from "react";

type MutationStatus = "idle" | "submitting";

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "The request failed.";
}

export function PeopleAdmin() {
  const people = useQuery(api.people.listActiveForAdmin, { limit: 100 });
  const createPerson = useMutation(api.people.createForAdmin);
  const [displayName, setDisplayName] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [status, setStatus] = useState<MutationStatus>("idle");
  const isSubmitting = status === "submitting";

  function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextDisplayName = displayName.trim().replace(/\s+/g, " ");
    if (nextDisplayName.length === 0) {
      setFormError("Enter a Person name.");
      return;
    }

    setStatus("submitting");
    setFormError(null);
    createPerson({ displayName: nextDisplayName })
      .then(() => {
        setDisplayName("");
        setStatus("idle");
      })
      .catch((error) => {
        setFormError(getErrorMessage(error));
        setStatus("idle");
      });
  }

  return (
    <section className="rounded-md border border-border bg-card">
      <div className="flex items-center justify-between gap-3 border-b border-border px-[18px] py-4 max-[720px]:flex-col max-[720px]:items-stretch">
        <div>
          <h2 className="text-base font-bold">People</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Public people available for quote attribution.
          </p>
        </div>
        <span className="text-xs text-muted-foreground">
          Showing {people?.length ?? 0} people
        </span>
      </div>

      <form
        action="/admin"
        className="grid grid-cols-[minmax(220px,1fr)_auto] items-end gap-3 border-b border-border p-[18px] max-[720px]:grid-cols-1"
        method="post"
        onSubmit={handleCreate}
      >
        <div className="grid gap-1.5">
          <label className="text-sm font-medium" htmlFor="person-display-name">
            Person name
          </label>
          <Input
            id="person-display-name"
            name="displayName"
            value={displayName}
            disabled={isSubmitting}
            aria-describedby={formError ? "person-form-error" : undefined}
            aria-invalid={formError ? "true" : undefined}
            onChange={(event) => {
              setDisplayName(event.target.value);
              if (formError !== null) {
                setFormError(null);
              }
            }}
          />
        </div>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Adding..." : "Add Person"}
        </Button>
        {formError ? (
          <p
            id="person-form-error"
            role="alert"
            className="col-span-2 text-sm text-destructive max-[720px]:col-span-1"
          >
            {formError}
          </p>
        ) : null}
      </form>

      {people === undefined ? (
        <p role="status" className="p-[18px] text-sm text-muted-foreground">
          Loading people...
        </p>
      ) : people.length === 0 ? (
        <p className="p-[18px] text-sm text-muted-foreground">
          No People found.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr>
                <th className="border-b border-border px-[18px] py-[13px] text-xs font-bold uppercase text-muted-foreground">
                  Name
                </th>
                <th className="border-b border-border px-[18px] py-[13px] text-xs font-bold uppercase text-muted-foreground">
                  Slug
                </th>
                <th className="border-b border-border px-[18px] py-[13px] text-xs font-bold uppercase text-muted-foreground">
                  Person ID
                </th>
              </tr>
            </thead>
            <tbody>
              {people.map((person) => (
                <tr key={person._id} className="last:[&_td]:border-b-0">
                  <td className="whitespace-nowrap border-b border-border px-[18px] py-[13px]">
                    {person.displayName}
                  </td>
                  <td className="whitespace-nowrap border-b border-border px-[18px] py-[13px] font-mono text-xs text-[hsl(var(--sq-mono))]">
                    {person.slug}
                  </td>
                  <td className="whitespace-nowrap border-b border-border px-[18px] py-[13px] font-mono text-xs text-[hsl(var(--sq-mono))]">
                    {person._id}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
