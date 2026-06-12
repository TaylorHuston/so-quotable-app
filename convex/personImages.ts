import { v } from "convex/values";
import { internal } from "./_generated/api";
import type { Doc, Id } from "./_generated/dataModel";
import { action, internalMutation, mutation, query } from "./_generated/server";
import { parseImageDimensions } from "./imageDimensions";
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

type AdminPersonImage = ReturnType<typeof toAdminPersonImage>;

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

function assertServerDecodedDimensions(args: {
  declaredWidth: number;
  declaredHeight: number;
  decodedWidth: number;
  decodedHeight: number;
}) {
  if (
    args.declaredWidth !== args.decodedWidth ||
    args.declaredHeight !== args.decodedHeight
  ) {
    throw new Error("Uploaded image dimensions do not match metadata.");
  }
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

export const listForAdmin = query({
  args: {
    personId: v.id("people"),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    await getActivePerson(ctx, args.personId);

    const personImages = await ctx.db
      .query("personImages")
      .withIndex("by_personId", (q) => q.eq("personId", args.personId))
      .order("desc")
      .take(50);

    return await Promise.all(
      personImages.map((personImage) =>
        toAdminPersonImageWithUrl(ctx, personImage),
      ),
    );
  },
});

export const deleteForAdmin = mutation({
  args: {
    personId: v.id("people"),
    personImageId: v.id("personImages"),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    await getActivePerson(ctx, args.personId);

    const personImage = await ctx.db.get(args.personImageId);
    if (personImage === null) {
      throw new Error("Person image was not found.");
    }

    if (personImage.personId !== args.personId) {
      throw new Error("Person image does not belong to this Person.");
    }

    if (personImage.storageId !== undefined) {
      await ctx.storage.delete(personImage.storageId);
    }

    await ctx.db.delete(personImage._id);

    return {
      deleted: true,
      deletedImageId: personImage._id,
      wasPrimary: personImage.isPrimary === true,
    };
  },
});

export const saveUploadedForAdmin = action({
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
    const admin: { _id: Id<"users"> } = await ctx.runQuery(
      internal.users.currentAdminForInternal,
      {},
    );
    const uploaded = await ctx.storage.get(args.storageId);
    if (uploaded === null) {
      throw new Error("Uploaded image was not found in storage.");
    }

    let shouldDeleteUpload = true;

    try {
      const decodedDimensions = parseImageDimensions(
        await uploaded.arrayBuffer(),
        args.mimeType,
      );
      assertServerDecodedDimensions({
        declaredWidth: args.width,
        declaredHeight: args.height,
        decodedWidth: decodedDimensions.width,
        decodedHeight: decodedDimensions.height,
      });

      const savedImage: AdminPersonImage = await ctx.runMutation(
        internal.personImages.saveUploadedMetadataForAdmin,
        {
          ...args,
          adminUserId: admin._id,
        },
      );
      shouldDeleteUpload = false;

      return savedImage;
    } finally {
      if (shouldDeleteUpload) {
        await ctx.storage.delete(args.storageId);
      }
    }
  },
});

export const saveUploadedMetadataForAdmin = internalMutation({
  args: {
    adminUserId: v.id("users"),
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
      createdByUserId: args.adminUserId,
      reviewedByUserId: args.adminUserId,
      reviewedAt: now,
    });

    const personImage = await ctx.db.get(personImageId);
    if (personImage === null) {
      throw new Error("Person image was not saved.");
    }

    return await toAdminPersonImageWithUrl(ctx, personImage);
  },
});

export const discardUnlinkedUploadForAdmin = mutation({
  args: {
    storageId: v.id("_storage"),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const linkedImages = await ctx.db
      .query("personImages")
      .filter((q) => q.eq(q.field("storageId"), args.storageId))
      .take(1);

    if (linkedImages.length > 0) {
      throw new Error("Cannot discard a linked Person image upload.");
    }

    await ctx.storage.delete(args.storageId);

    return { deleted: true };
  },
});
