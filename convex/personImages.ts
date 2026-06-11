import { v } from "convex/values";
import type { Doc, Id } from "./_generated/dataModel";
import { mutation, query } from "./_generated/server";
import { requireAdmin } from "./users";

const maxUploadByteSize = 20 * 1024 * 1024;
const minSquareCardSourceSide = 1000;
const maxOriginalFileNameLength = 255;
const maxPrimaryImagesToDemote = 25;

const imageMimeTypeValidator = v.union(
  v.literal("image/jpeg"),
  v.literal("image/png"),
  v.literal("image/webp"),
);

type AdminCtx = Parameters<typeof requireAdmin>[0];
type ImageMimeType = "image/jpeg" | "image/png" | "image/webp";

function normalizeOriginalFileName(originalFileName: string) {
  const normalized = originalFileName.trim();

  if (normalized.length === 0) {
    throw new Error("Original file name is required.");
  }

  if (normalized.length > maxOriginalFileNameLength) {
    throw new Error(
      `Original file name must be ${maxOriginalFileNameLength} characters or fewer.`,
    );
  }

  return normalized;
}

function assertPositiveInteger(value: number, fieldName: string) {
  if (!Number.isFinite(value) || !Number.isInteger(value) || value <= 0) {
    throw new Error(`${fieldName} must be a positive integer.`);
  }
}

function assertUploadMetadata(args: {
  originalFileName: string;
  mimeType: ImageMimeType;
  byteSize: number;
  width: number;
  height: number;
}) {
  const originalFileName = normalizeOriginalFileName(args.originalFileName);

  assertPositiveInteger(args.byteSize, "Byte size");
  assertPositiveInteger(args.width, "Width");
  assertPositiveInteger(args.height, "Height");

  if (args.byteSize > maxUploadByteSize) {
    throw new Error("Image must be 20MB or smaller.");
  }

  if (
    args.width < minSquareCardSourceSide ||
    args.height < minSquareCardSourceSide
  ) {
    throw new Error(
      `Image must be at least ${minSquareCardSourceSide}px on each side.`,
    );
  }

  return {
    originalFileName,
    mimeType: args.mimeType,
    byteSize: args.byteSize,
    width: args.width,
    height: args.height,
  };
}

function assertNormalizedMetadata(args: {
  normalizedWidth: number;
  normalizedHeight: number;
  width: number;
  height: number;
}) {
  assertPositiveInteger(args.normalizedWidth, "Normalized width");
  assertPositiveInteger(args.normalizedHeight, "Normalized height");

  if (args.normalizedWidth > args.width) {
    throw new Error("Normalized width cannot exceed source width.");
  }

  if (args.normalizedHeight > args.height) {
    throw new Error("Normalized height cannot exceed source height.");
  }
}

async function getActivePerson(ctx: AdminCtx, personId: Id<"people">) {
  const person = await ctx.db.get(personId);

  if (person === null || person.status === "archived") {
    throw new Error("Person was not found.");
  }

  return person;
}

function toAdminPersonImage(
  personImage: Doc<"personImages">,
  storageUrl: string | null,
) {
  return {
    _id: personImage._id,
    _creationTime: personImage._creationTime,
    personId: personImage.personId,
    storageId: personImage.storageId ?? null,
    storageUrl,
    originalFileName: personImage.originalFileName ?? null,
    mimeType: personImage.mimeType ?? null,
    byteSize: personImage.byteSize ?? null,
    width: personImage.width ?? null,
    height: personImage.height ?? null,
    normalizedWidth: personImage.normalizedWidth ?? null,
    normalizedHeight: personImage.normalizedHeight ?? null,
    status: personImage.status,
    isPrimary: personImage.isPrimary === true,
    createdByUserId: personImage.createdByUserId ?? null,
    reviewedByUserId: personImage.reviewedByUserId ?? null,
    reviewedAt: personImage.reviewedAt ?? null,
  };
}

async function toAdminPersonImageWithUrl(
  ctx: AdminCtx,
  personImage: Doc<"personImages">,
) {
  const storageUrl =
    personImage.storageId === undefined
      ? null
      : await ctx.storage.getUrl(personImage.storageId);

  return toAdminPersonImage(personImage, storageUrl);
}

export const generateUploadUrlForAdmin = mutation({
  args: {
    personId: v.id("people"),
    fileName: v.string(),
    mimeType: imageMimeTypeValidator,
    byteSize: v.number(),
    width: v.number(),
    height: v.number(),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    await getActivePerson(ctx, args.personId);
    assertUploadMetadata({
      originalFileName: args.fileName,
      mimeType: args.mimeType,
      byteSize: args.byteSize,
      width: args.width,
      height: args.height,
    });

    return await ctx.storage.generateUploadUrl();
  },
});

export const getPrimaryForAdmin = query({
  args: {
    personId: v.id("people"),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    await getActivePerson(ctx, args.personId);

    const primaryImages = await ctx.db
      .query("personImages")
      .withIndex("by_personId_and_isPrimary", (q) =>
        q.eq("personId", args.personId).eq("isPrimary", true),
      )
      .order("desc")
      .take(1);

    const primaryImage = primaryImages[0] ?? null;
    if (primaryImage === null) {
      return null;
    }

    return await toAdminPersonImageWithUrl(ctx, primaryImage);
  },
});

export const saveUploadedForAdmin = mutation({
  args: {
    personId: v.id("people"),
    storageId: v.id("_storage"),
    originalFileName: v.string(),
    mimeType: imageMimeTypeValidator,
    byteSize: v.number(),
    width: v.number(),
    height: v.number(),
    normalizedWidth: v.number(),
    normalizedHeight: v.number(),
    replacementIntent: v.literal("replacePrimary"),
  },
  handler: async (ctx, args) => {
    const admin = await requireAdmin(ctx);
    await getActivePerson(ctx, args.personId);

    const uploadMetadata = assertUploadMetadata(args);
    assertNormalizedMetadata(args);

    const storageMetadata = await ctx.db.system.get("_storage", args.storageId);
    if (storageMetadata === null) {
      throw new Error("Uploaded image was not found in storage.");
    }

    if (storageMetadata.contentType !== uploadMetadata.mimeType) {
      throw new Error("Uploaded image content type does not match metadata.");
    }

    if (storageMetadata.size !== uploadMetadata.byteSize) {
      throw new Error("Uploaded image byte size does not match metadata.");
    }

    const existingPrimaryImages = await ctx.db
      .query("personImages")
      .withIndex("by_personId_and_isPrimary", (q) =>
        q.eq("personId", args.personId).eq("isPrimary", true),
      )
      .take(maxPrimaryImagesToDemote + 1);

    if (existingPrimaryImages.length > maxPrimaryImagesToDemote) {
      throw new Error("Too many primary images exist for this Person.");
    }

    for (const personImage of existingPrimaryImages) {
      await ctx.db.patch(personImage._id, {
        isPrimary: false,
      });
    }

    const now = Date.now();
    const personImageId = await ctx.db.insert("personImages", {
      personId: args.personId,
      storageId: args.storageId,
      originalFileName: uploadMetadata.originalFileName,
      mimeType: uploadMetadata.mimeType,
      byteSize: uploadMetadata.byteSize,
      width: uploadMetadata.width,
      height: uploadMetadata.height,
      normalizedWidth: args.normalizedWidth,
      normalizedHeight: args.normalizedHeight,
      status: "approved",
      isPrimary: true,
      createdByUserId: admin._id,
      reviewedByUserId: admin._id,
      reviewedAt: now,
    });

    const personImage = await ctx.db.get(personImageId);
    if (personImage === null) {
      throw new Error("Person image was not saved.");
    }

    return await toAdminPersonImageWithUrl(ctx, personImage);
  },
});
