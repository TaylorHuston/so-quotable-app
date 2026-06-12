"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { useAction, useMutation, useQuery } from "convex/react";
import Link from "next/link";
import { ChangeEvent, FormEvent, useState } from "react";

type PendingAction =
  | null
  | "create"
  | `rename:${string}`
  | `remove:${string}`
  | `image:${string}`;
type ImageState = {
  error: string | null;
  status: string | null;
};

const adminPeopleLimit = 100;
const maxUploadByteSize = 20 * 1024 * 1024;
const minSourceSide = 1000;
const normalizedMaxEdge = 2400;
const supportedMimeTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "The request failed.";
}

function getSelectedFile(
  selectedFiles: Record<string, File | undefined>,
  personId: Id<"people">,
) {
  return selectedFiles[personId];
}

async function getImageDimensions(file: File) {
  const bitmap = await createImageBitmap(file);
  const dimensions = {
    width: bitmap.width,
    height: bitmap.height,
  };
  bitmap.close();
  return dimensions;
}

async function normalizeImageFile(file: File, width: number, height: number) {
  const maxEdge = Math.max(width, height);

  if (maxEdge <= normalizedMaxEdge) {
    return {
      file,
      normalizedWidth: width,
      normalizedHeight: height,
    };
  }

  const scale = normalizedMaxEdge / maxEdge;
  const normalizedWidth = Math.round(width * scale);
  const normalizedHeight = Math.round(height * scale);
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  canvas.width = normalizedWidth;
  canvas.height = normalizedHeight;

  const context = canvas.getContext("2d");
  if (context === null) {
    bitmap.close();
    throw new Error("Could not prepare image for upload.");
  }

  context.drawImage(bitmap, 0, 0, normalizedWidth, normalizedHeight);
  bitmap.close();

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, file.type, 0.92);
  });

  if (blob === null) {
    throw new Error("Could not prepare image for upload.");
  }

  return {
    file: new File([blob], file.name, {
      type: file.type,
      lastModified: file.lastModified,
    }),
    normalizedWidth,
    normalizedHeight,
  };
}

async function validateAndNormalizeImage(file: File) {
  if (!supportedMimeTypes.has(file.type)) {
    throw new Error("Choose a JPEG, PNG, or WebP image.");
  }

  if (file.size > maxUploadByteSize) {
    throw new Error("Image must be 20MB or smaller.");
  }

  let dimensions: { width: number; height: number };
  try {
    dimensions = await getImageDimensions(file);
  } catch {
    throw new Error("Choose a valid image file.");
  }

  if (dimensions.width < minSourceSide || dimensions.height < minSourceSide) {
    throw new Error(
      `Image must be at least ${minSourceSide}px on each side.`,
    );
  }

  return {
    originalWidth: dimensions.width,
    originalHeight: dimensions.height,
    ...(await normalizeImageFile(file, dimensions.width, dimensions.height)),
  };
}

export function PeopleAdmin() {
  const people = useQuery(api.people.listActiveForAdmin, {
    limit: adminPeopleLimit,
  });
  const createPerson = useMutation(api.people.createForAdmin);
  const renamePerson = useMutation(api.people.renameForAdmin);
  const removePerson = useMutation(api.people.removeForAdmin);
  const generateUploadUrl = useMutation(
    api.personImages.generateUploadUrlForAdmin,
  );
  const discardUnlinkedUpload = useMutation(
    api.personImages.discardUnlinkedUploadForAdmin,
  );
  const saveUploadedImage = useAction(api.personImages.saveUploadedForAdmin);
  const [displayName, setDisplayName] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [editingPersonId, setEditingPersonId] = useState<Id<"people"> | null>(
    null,
  );
  const [editingDisplayName, setEditingDisplayName] = useState("");
  const [confirmingRemovalId, setConfirmingRemovalId] =
    useState<Id<"people"> | null>(null);
  const [confirmingReplacementId, setConfirmingReplacementId] =
    useState<Id<"people"> | null>(null);
  const [selectedFiles, setSelectedFiles] = useState<
    Record<string, File | undefined>
  >({});
  const [imageStates, setImageStates] = useState<Record<string, ImageState>>({});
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

  function setImageState(personId: Id<"people">, nextState: ImageState) {
    setImageStates((current) => ({
      ...current,
      [personId]: nextState,
    }));
  }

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
    setConfirmingReplacementId(null);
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

  function selectImageFile(
    personId: Id<"people">,
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];

    setSelectedFiles((current) => ({
      ...current,
      [personId]: file,
    }));
    setConfirmingReplacementId(null);
    setImageState(personId, {
      error: null,
      status: file ? `${file.name} selected.` : null,
    });
  }

  async function uploadImage(person: {
    _id: Id<"people">;
    displayName: string;
    primaryImage: { _id: Id<"personImages"> } | null;
  }) {
    if (hasPendingAction) {
      return;
    }

    const file = getSelectedFile(selectedFiles, person._id);
    if (file === undefined) {
      setImageState(person._id, {
        error: "Choose an image file first.",
        status: null,
      });
      return;
    }

    if (person.primaryImage !== null && confirmingReplacementId !== person._id) {
      setConfirmingReplacementId(person._id);
      setImageState(person._id, {
        error: null,
        status: `Confirm replacement for ${person.displayName}.`,
      });
      return;
    }

    setPendingAction(`image:${person._id}`);
    setImageState(person._id, {
      error: null,
      status: "Validating image...",
    });

    let uploadedStorageId: Id<"_storage"> | null = null;
    let metadataSaved = false;

    try {
      const normalized = await validateAndNormalizeImage(file);
      setImageState(person._id, {
        error: null,
        status: "Uploading image...",
      });
      const uploadUrl = await generateUploadUrl({
        personId: person._id,
        fileName: file.name,
        mimeType: normalized.file.type as
          | "image/jpeg"
          | "image/png"
          | "image/webp",
        byteSize: normalized.file.size,
        width: normalized.originalWidth,
        height: normalized.originalHeight,
      });
      const uploadResponse = await fetch(uploadUrl, {
        method: "POST",
        headers: {
          "Content-Type": normalized.file.type,
        },
        body: normalized.file,
      });

      if (!uploadResponse.ok) {
        throw new Error("Image upload failed.");
      }

      const uploadResult = (await uploadResponse.json()) as {
        storageId?: Id<"_storage">;
      };
      if (uploadResult.storageId === undefined) {
        throw new Error("Image upload did not return a storage id.");
      }
      uploadedStorageId = uploadResult.storageId;

      setImageState(person._id, {
        error: null,
        status: "Saving image metadata...",
      });
      await saveUploadedImage({
        personId: person._id,
        storageId: uploadResult.storageId,
        originalFileName: file.name,
        mimeType: normalized.file.type as
          | "image/jpeg"
          | "image/png"
          | "image/webp",
        byteSize: normalized.file.size,
        width: normalized.originalWidth,
        height: normalized.originalHeight,
        normalizedWidth: normalized.normalizedWidth,
        normalizedHeight: normalized.normalizedHeight,
        replacementIntent: "replacePrimary",
      });
      metadataSaved = true;

      setSelectedFiles((current) => ({
        ...current,
        [person._id]: undefined,
      }));
      setConfirmingReplacementId(null);
      setImageState(person._id, {
        error: null,
        status: "Image saved.",
      });
    } catch (error) {
      if (uploadedStorageId !== null && !metadataSaved) {
        await discardUnlinkedUpload({ storageId: uploadedStorageId }).catch(
          () => null,
        );
      }

      setImageState(person._id, {
        error: getErrorMessage(error),
        status: null,
      });
    } finally {
      setPendingAction(null);
    }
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
          <table className="w-full min-w-[980px] border-collapse text-left text-sm">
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
                  Image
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
                const isConfirmingReplacement =
                  confirmingReplacementId === person._id;
                const isRenaming = pendingAction === `rename:${person._id}`;
                const isRemoving = pendingAction === `remove:${person._id}`;
                const isUploading = pendingAction === `image:${person._id}`;
                const imageState = imageStates[person._id];
                const selectedFile = getSelectedFile(selectedFiles, person._id);
                const imageStatusId = `person-image-status-${person._id}`;
                const imageInputId = `person-image-${person._id}`;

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
                    <td className="w-[340px] border-b border-border px-[18px] py-[13px]">
                      <div className="grid gap-2">
                        <div>
                          <span className="font-medium">
                            {person.primaryImage === null
                              ? "No image"
                              : "Image present"}
                          </span>
                          {person.primaryImage?.originalFileName ? (
                            <span className="ml-2 text-xs text-muted-foreground">
                              {person.primaryImage.originalFileName}
                            </span>
                          ) : null}
                        </div>
                        <label
                          className="sr-only"
                          htmlFor={imageInputId}
                        >{`Image for ${person.displayName}`}</label>
                        <Input
                          id={imageInputId}
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          disabled={hasPendingAction}
                          aria-describedby={imageStatusId}
                          aria-invalid={imageState?.error ? "true" : undefined}
                          onChange={(event) => selectImageFile(person._id, event)}
                        />
                        <div className="flex flex-wrap items-center gap-2">
                          <Button
                            type="button"
                            size="sm"
                            variant={
                              person.primaryImage === null
                                ? "outline"
                                : "secondary"
                            }
                            disabled={hasPendingAction}
                            onClick={() => uploadImage(person)}
                          >
                            {isUploading
                              ? "Uploading..."
                              : person.primaryImage === null
                                ? "Upload Image"
                                : "Replace Image"}
                          </Button>
                          {isConfirmingReplacement ? (
                            <>
                              <span className="text-xs text-muted-foreground">
                                Confirm replacement?
                              </span>
                              <Button
                                type="button"
                                size="sm"
                                disabled={hasPendingAction}
                                onClick={() => uploadImage(person)}
                              >
                                Confirm Replace
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                disabled={hasPendingAction}
                                onClick={() => setConfirmingReplacementId(null)}
                              >
                                Cancel
                              </Button>
                            </>
                          ) : null}
                        </div>
                        <p
                          id={imageStatusId}
                          role={imageState?.error ? "alert" : "status"}
                          className={
                            imageState?.error
                              ? "text-sm text-destructive"
                              : "text-xs text-muted-foreground"
                          }
                        >
                          {imageState?.error ??
                            imageState?.status ??
                            (selectedFile
                              ? `${selectedFile.name} selected.`
                              : "Select a 1000px or larger source image.")}
                        </p>
                      </div>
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
                          <>
                            <Button asChild size="sm" variant="outline">
                              <Link href={`/admin/people/${person._id}`}>
                                Edit
                              </Link>
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={hasPendingAction}
                              onClick={() => startRename(person)}
                            >
                              Rename
                            </Button>
                          </>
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
                              setConfirmingReplacementId(null);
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
