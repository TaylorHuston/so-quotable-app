"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { useAction, useMutation, useQuery } from "convex/react";
import Link from "next/link";
import { ChangeEvent, FormEvent, useState } from "react";
import { validateAndNormalizeImage } from "../../personImageUpload";

type EditablePerson = {
  _id: Id<"people">;
  displayName: string;
  slug: string;
};

type ImageState = {
  error: string | null;
  status: string | null;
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
  const personImages = useQuery(api.personImages.listForAdmin, {
    personId: person._id,
  });
  const generateUploadUrl = useMutation(
    api.personImages.generateUploadUrlForAdmin,
  );
  const discardUnlinkedUpload = useMutation(
    api.personImages.discardUnlinkedUploadForAdmin,
  );
  const deleteImage = useMutation(api.personImages.deleteForAdmin);
  const saveUploadedImage = useAction(api.personImages.saveUploadedForAdmin);
  const [displayName, setDisplayName] = useState(person.displayName);
  const [formError, setFormError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imageState, setImageState] = useState<ImageState>({
    error: null,
    status: null,
  });
  const [isUploading, setIsUploading] = useState(false);
  const [confirmingDeleteId, setConfirmingDeleteId] =
    useState<Id<"personImages"> | null>(null);
  const [deletingImageId, setDeletingImageId] =
    useState<Id<"personImages"> | null>(null);
  const primaryImage =
    personImages?.find((personImage) => personImage.isPrimary) ?? null;
  const imageStatusId = "person-editor-image-status";
  const imageInputId = "person-editor-image-file";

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

  function selectImageFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    setSelectedFile(file);
    setImageState({
      error: null,
      status: file ? `${file.name} selected.` : null,
    });
  }

  async function uploadImage() {
    if (isUploading) {
      return;
    }

    if (selectedFile === null) {
      setImageState({
        error: "Choose an image file first.",
        status: null,
      });
      return;
    }

    setIsUploading(true);
    setImageState({
      error: null,
      status: "Validating image...",
    });

    let uploadedStorageId: Id<"_storage"> | null = null;
    let metadataSaved = false;

    try {
      const normalized = await validateAndNormalizeImage(selectedFile);
      setImageState({
        error: null,
        status: "Uploading image...",
      });
      const uploadUrl = await generateUploadUrl({
        personId: person._id,
        fileName: selectedFile.name,
        mimeType: normalized.mimeType,
        byteSize: normalized.file.size,
        width: normalized.originalWidth,
        height: normalized.originalHeight,
      });
      const uploadResponse = await fetch(uploadUrl, {
        method: "POST",
        headers: {
          "Content-Type": normalized.mimeType,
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

      setImageState({
        error: null,
        status: "Saving image metadata...",
      });
      await saveUploadedImage({
        personId: person._id,
        storageId: uploadResult.storageId,
        originalFileName: selectedFile.name,
        mimeType: normalized.mimeType,
        byteSize: normalized.file.size,
        width: normalized.originalWidth,
        height: normalized.originalHeight,
        normalizedWidth: normalized.normalizedWidth,
        normalizedHeight: normalized.normalizedHeight,
        replacementIntent: "replacePrimary",
      });
      metadataSaved = true;

      setSelectedFile(null);
      setImageState({
        error: null,
        status: "Image saved.",
      });
    } catch (error) {
      if (uploadedStorageId !== null && !metadataSaved) {
        await discardUnlinkedUpload({ storageId: uploadedStorageId }).catch(
          () => null,
        );
      }

      setImageState({
        error: getErrorMessage(error),
        status: null,
      });
    } finally {
      setIsUploading(false);
    }
  }

  async function removeImage(personImageId: Id<"personImages">) {
    if (deletingImageId !== null) {
      return;
    }

    setDeletingImageId(personImageId);
    setImageState({
      error: null,
      status: "Deleting image...",
    });

    try {
      await deleteImage({
        personId: person._id,
        personImageId,
      });
      setConfirmingDeleteId(null);
      setImageState({
        error: null,
        status: "Image deleted.",
      });
    } catch (error) {
      setImageState({
        error: getErrorMessage(error),
        status: null,
      });
    } finally {
      setDeletingImageId(null);
    }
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

      <section
        aria-labelledby="person-editor-images-heading"
        className="rounded-md border border-border bg-card"
      >
        <div className="border-b border-border px-[18px] py-4">
          <h2 id="person-editor-images-heading" className="text-base font-bold">
            Person images
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Images for {person.displayName}
          </p>
        </div>
        <div className="grid gap-4 p-[18px]">
          {personImages === undefined ? (
            <p role="status" className="text-sm text-muted-foreground">
              Loading images...
            </p>
          ) : personImages.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No image is attached to this Person.
            </p>
          ) : (
            <ul className="grid gap-2">
              {personImages.map((personImage) => (
                <li
                  key={personImage._id}
                  className="flex items-center justify-between gap-3 rounded-md border border-border px-3 py-2 max-[640px]:grid"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {personImage.originalFileName ?? "Person image"}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {personImage.isPrimary ? "Primary image" : "Image"} -{" "}
                      {personImage.width && personImage.height
                        ? `${personImage.width} x ${personImage.height}`
                        : "Dimensions unavailable"}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-end gap-2 max-[640px]:justify-start">
                    {confirmingDeleteId === personImage._id ? (
                      <>
                        <span className="text-xs text-muted-foreground">
                          Confirm deletion?
                        </span>
                        <Button
                          type="button"
                          size="sm"
                          variant="destructive"
                          disabled={deletingImageId !== null || isUploading}
                          onClick={() => removeImage(personImage._id)}
                        >
                          {deletingImageId === personImage._id
                            ? "Deleting..."
                            : "Confirm Delete"}
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          disabled={deletingImageId !== null}
                          onClick={() => setConfirmingDeleteId(null)}
                        >
                          Cancel
                        </Button>
                      </>
                    ) : (
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        disabled={deletingImageId !== null || isUploading}
                        onClick={() => {
                          setConfirmingDeleteId(personImage._id);
                          setImageState({
                            error: null,
                            status: `Confirm deletion for ${
                              personImage.originalFileName ?? "Person image"
                            }.`,
                          });
                        }}
                      >
                        Delete
                      </Button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="grid max-w-[560px] gap-3">
            <div className="grid gap-1.5">
              <label className="text-sm font-medium" htmlFor={imageInputId}>
                Image for {person.displayName}
              </label>
              <Input
                id={imageInputId}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={isUploading}
                aria-describedby={imageStatusId}
                aria-invalid={imageState.error ? "true" : undefined}
                onChange={selectImageFile}
              />
            </div>
            <div>
              <Button type="button" disabled={isUploading} onClick={uploadImage}>
                {isUploading
                  ? "Uploading..."
                  : primaryImage === null
                    ? "Upload Image"
                    : "Replace Image"}
              </Button>
            </div>
            <p
              id={imageStatusId}
              role={imageState.error ? "alert" : "status"}
              className={
                imageState.error
                  ? "text-sm text-destructive"
                  : "text-sm text-muted-foreground"
              }
            >
              {imageState.error ??
                imageState.status ??
                (selectedFile
                  ? `${selectedFile.name} selected.`
                  : "Select a 1000px or larger source image.")}
            </p>
          </div>
        </div>
      </section>
    </section>
  );
}
