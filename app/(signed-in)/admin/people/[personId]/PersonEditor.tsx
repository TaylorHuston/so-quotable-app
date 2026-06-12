"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { useMutation, useQuery } from "convex/react";
import Link from "next/link";
import { FormEvent, useState } from "react";

type EditablePerson = {
  _id: Id<"people">;
  displayName: string;
  slug: string;
};

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "The request failed.";
}

export function PersonEditor({ personId }: { personId: string }) {
  const viewer = useQuery(api.users.viewerAdminStatus);
  const personResult = useQuery(
    api.people.getForAdmin,
    viewer?.isAdmin
      ? {
          personId: personId as Id<"people">,
        }
      : "skip",
  );

  if (viewer === undefined) {
    return (
      <section className="grid gap-4">
        <h1 className="text-[28px] font-semibold leading-[1.15]">
          Checking access
        </h1>
        <p role="status" className="text-sm text-muted-foreground">
          Checking admin access...
        </p>
      </section>
    );
  }

  if (!viewer.isAdmin) {
    return (
      <section className="grid gap-4">
        <h1 className="text-[28px] font-semibold leading-[1.15]">
          Access denied
        </h1>
        <p className="max-w-prose text-sm leading-6 text-muted-foreground">
          Your account is not authorized to edit People.
        </p>
        <div>
          <Button asChild variant="outline">
            <Link href="/admin">Back to admin</Link>
          </Button>
        </div>
      </section>
    );
  }

  if (personResult === undefined) {
    return (
      <section className="grid gap-4">
        <h1 className="text-[28px] font-semibold leading-[1.15]">
          Loading Person
        </h1>
        <p role="status" className="text-sm text-muted-foreground">
          Loading Person editor...
        </p>
      </section>
    );
  }

  if (personResult.state !== "editable") {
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

  return (
    <EditablePersonEditor
      key={personResult.person._id}
      person={personResult.person}
    />
  );
}

function EditablePersonEditor({ person }: { person: EditablePerson }) {
  const renamePerson = useMutation(api.people.renameForAdmin);
  const [displayName, setDisplayName] = useState(person.displayName);
  const [formError, setFormError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSaving) {
      return;
    }

    const nextDisplayName = displayName.trim().replace(/\s+/g, " ");
    if (nextDisplayName.length === 0) {
      setFormError("Enter a Person name.");
      setStatusMessage(null);
      return;
    }

    setIsSaving(true);
    setFormError(null);
    setStatusMessage(null);
    renamePerson({
      personId: person._id,
      displayName: nextDisplayName,
    })
      .then((updatedPerson) => {
        setDisplayName(updatedPerson.displayName);
        setStatusMessage("Person saved.");
      })
      .catch((error) => {
        setFormError(getErrorMessage(error));
      })
      .finally(() => {
        setIsSaving(false);
      });
  }

  return (
    <section
      aria-labelledby="person-editor-heading"
      className="grid gap-[18px]"
    >
      <div className="flex items-start justify-between gap-5 max-[720px]:flex-col">
        <div>
          <p className="mb-2 font-mono text-xs text-[hsl(var(--sq-mono))]">
            {person._id}
          </p>
          <h1
            id="person-editor-heading"
            className="text-[28px] font-semibold leading-[1.15]"
          >
            {person.displayName}
          </h1>
          <p className="mt-2 font-mono text-xs text-muted-foreground">
            {person.slug}
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/admin">Back to admin</Link>
        </Button>
      </div>

      <section className="rounded-md border border-border bg-card">
        <div className="border-b border-border px-[18px] py-4">
          <h2 className="text-base font-bold">Person details</h2>
        </div>
        <form
          action={`/admin/people/${person._id}`}
          className="grid max-w-[560px] gap-4 p-[18px]"
          method="post"
          onSubmit={handleSubmit}
        >
          <div className="grid gap-1.5">
            <label
              className="text-sm font-medium"
              htmlFor="person-editor-display-name"
            >
              Display name
            </label>
            <Input
              id="person-editor-display-name"
              name="displayName"
              value={displayName}
              disabled={isSaving}
              aria-describedby={
                formError
                  ? "person-editor-error"
                  : statusMessage
                    ? "person-editor-status"
                    : undefined
              }
              aria-invalid={formError ? "true" : undefined}
              onChange={(event) => {
                setDisplayName(event.target.value);
                if (formError !== null) {
                  setFormError(null);
                }
                if (statusMessage !== null) {
                  setStatusMessage(null);
                }
              }}
            />
          </div>
          {formError ? (
            <p
              id="person-editor-error"
              role="alert"
              className="text-sm text-destructive"
            >
              {formError}
            </p>
          ) : null}
          {statusMessage ? (
            <p
              id="person-editor-status"
              role="status"
              className="text-sm text-muted-foreground"
            >
              {statusMessage}
            </p>
          ) : null}
          <div>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? "Saving..." : "Save Person"}
            </Button>
          </div>
        </form>
      </section>
    </section>
  );
}
