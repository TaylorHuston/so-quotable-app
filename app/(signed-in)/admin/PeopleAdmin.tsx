"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { useMutation, useQuery } from "convex/react";
import { FormEvent, useState } from "react";

type PendingAction = null | "create" | `rename:${string}` | `remove:${string}`;

const adminPeopleLimit = 100;

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "The request failed.";
}

export function PeopleAdmin() {
  const people = useQuery(api.people.listActiveForAdmin, {
    limit: adminPeopleLimit,
  });
  const createPerson = useMutation(api.people.createForAdmin);
  const renamePerson = useMutation(api.people.renameForAdmin);
  const removePerson = useMutation(api.people.removeForAdmin);
  const [displayName, setDisplayName] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [editingPersonId, setEditingPersonId] = useState<Id<"people"> | null>(
    null,
  );
  const [editingDisplayName, setEditingDisplayName] = useState("");
  const [confirmingRemovalId, setConfirmingRemovalId] =
    useState<Id<"people"> | null>(null);
  const [rowError, setRowError] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const hasPendingAction = pendingAction !== null;
  const isSubmitting = pendingAction === "create";
  const peopleCountLabel =
    people === undefined
      ? "Loading people"
      : people.length >= adminPeopleLimit
        ? `Showing first ${adminPeopleLimit} people`
        : `Showing ${people.length} people`;

  function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (hasPendingAction) {
      return;
    }

    const nextDisplayName = displayName.trim().replace(/\s+/g, " ");
    if (nextDisplayName.length === 0) {
      setFormError("Enter a Person name.");
      return;
    }

    setPendingAction("create");
    setFormError(null);
    createPerson({ displayName: nextDisplayName })
      .then(() => {
        setDisplayName("");
        setPendingAction(null);
      })
      .catch((error) => {
        setFormError(getErrorMessage(error));
        setPendingAction(null);
      });
  }

  function startRename(person: {
    _id: Id<"people">;
    displayName: string;
  }) {
    if (hasPendingAction) {
      return;
    }

    setEditingPersonId(person._id);
    setEditingDisplayName(person.displayName);
    setConfirmingRemovalId(null);
    setRowError(null);
  }

  function saveRename(personId: Id<"people">) {
    if (hasPendingAction) {
      return;
    }

    const nextDisplayName = editingDisplayName.trim().replace(/\s+/g, " ");
    if (nextDisplayName.length === 0) {
      setRowError("Enter a Person name.");
      return;
    }

    setPendingAction(`rename:${personId}`);
    setRowError(null);
    renamePerson({ personId, displayName: nextDisplayName })
      .then(() => {
        setEditingPersonId(null);
        setEditingDisplayName("");
        setPendingAction(null);
      })
      .catch((error) => {
        setRowError(getErrorMessage(error));
        setPendingAction(null);
      });
  }

  function remove(personId: Id<"people">) {
    if (hasPendingAction) {
      return;
    }

    setPendingAction(`remove:${personId}`);
    setRowError(null);
    removePerson({ personId })
      .then(() => {
        setConfirmingRemovalId(null);
        setPendingAction(null);
      })
      .catch((error) => {
        setRowError(getErrorMessage(error));
        setPendingAction(null);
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
          {peopleCountLabel}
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
            disabled={hasPendingAction}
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
        <Button type="submit" disabled={hasPendingAction}>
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
                <th className="border-b border-border px-[18px] py-[13px] text-xs font-bold uppercase text-muted-foreground">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {people.map((person) => {
                const isEditing = editingPersonId === person._id;
                const isConfirmingRemoval =
                  confirmingRemovalId === person._id;
                const isRenaming = pendingAction === `rename:${person._id}`;
                const isRemoving = pendingAction === `remove:${person._id}`;

                return (
                  <tr key={person._id} className="last:[&_td]:border-b-0">
                    <td className="border-b border-border px-[18px] py-[13px]">
                      {isEditing ? (
                        <div className="grid gap-1.5">
                          <label
                            htmlFor={`person-rename-${person._id}`}
                            className="sr-only"
                          >
                            Rename {person.displayName}
                          </label>
                          <Input
                            id={`person-rename-${person._id}`}
                            value={editingDisplayName}
                            disabled={hasPendingAction}
                            aria-describedby={
                              rowError ? "person-row-error" : undefined
                            }
                            aria-invalid={rowError ? "true" : undefined}
                            onChange={(event) => {
                              setEditingDisplayName(event.target.value);
                              if (rowError !== null) {
                                setRowError(null);
                              }
                            }}
                          />
                        </div>
                      ) : (
                        person.displayName
                      )}
                    </td>
                    <td className="whitespace-nowrap border-b border-border px-[18px] py-[13px] font-mono text-xs text-[hsl(var(--sq-mono))]">
                      {person.slug}
                    </td>
                    <td className="whitespace-nowrap border-b border-border px-[18px] py-[13px] font-mono text-xs text-[hsl(var(--sq-mono))]">
                      {person._id}
                    </td>
                    <td className="whitespace-nowrap border-b border-border px-[18px] py-[13px]">
                      <div className="flex flex-wrap items-center gap-2">
                        {isEditing ? (
                          <>
                            <Button
                              type="button"
                              size="sm"
                              disabled={hasPendingAction}
                              onClick={() => saveRename(person._id)}
                            >
                              {isRenaming ? "Saving..." : "Save"}
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              disabled={hasPendingAction}
                              onClick={() => {
                                setEditingPersonId(null);
                                setEditingDisplayName("");
                                setRowError(null);
                              }}
                            >
                              Cancel
                            </Button>
                          </>
                        ) : (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={hasPendingAction}
                            onClick={() => startRename(person)}
                          >
                            Rename
                          </Button>
                        )}

                        {isConfirmingRemoval ? (
                          <>
                            <span className="text-xs text-muted-foreground">
                              Confirm removal?
                            </span>
                            <Button
                              type="button"
                              size="sm"
                              variant="destructive"
                              disabled={hasPendingAction}
                              onClick={() => remove(person._id)}
                            >
                              {isRemoving ? "Removing..." : "Confirm Remove"}
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              disabled={hasPendingAction}
                              onClick={() => setConfirmingRemovalId(null)}
                            >
                              Cancel
                            </Button>
                          </>
                        ) : (
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            disabled={hasPendingAction}
                            onClick={() => {
                              setConfirmingRemovalId(person._id);
                              setEditingPersonId(null);
                              setRowError(null);
                            }}
                          >
                            Remove
                          </Button>
                        )}
                      </div>
                      {rowError && (isEditing || isConfirmingRemoval) ? (
                        <p
                          id="person-row-error"
                          role="alert"
                          className="mt-2 text-sm text-destructive"
                        >
                          {rowError}
                        </p>
                      ) : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
