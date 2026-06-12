import { v } from "convex/values";
import { internal } from "./_generated/api";
import type { Doc, Id } from "./_generated/dataModel";
import { action, internalMutation, mutation, query } from "./_generated/server";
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

function readUint24LittleEndian(dataView: DataView, offset: number) {
  return (
    dataView.getUint8(offset) |
    (dataView.getUint8(offset + 1) << 8) |
    (dataView.getUint8(offset + 2) << 16)
  );
}

function parsePngDimensions(bytes: ArrayBuffer) {
  const dataView = new DataView(bytes);

  if (
    dataView.byteLength < 24 ||
    dataView.getUint32(0) !== 0x89504e47 ||
    dataView.getUint32(4) !== 0x0d0a1a0a ||
    dataView.getUint32(12) !== 0x49484452
  ) {
    throw new Error("Uploaded PNG image could not be decoded.");
  }

  return {
    width: dataView.getUint32(16),
    height: dataView.getUint32(20),
  };
}

function parseJpegDimensions(bytes: ArrayBuffer) {
  const dataView = new DataView(bytes);

  if (
    dataView.byteLength < 4 ||
    dataView.getUint8(0) !== 0xff ||
    dataView.getUint8(1) !== 0xd8
  ) {
    throw new Error("Uploaded JPEG image could not be decoded.");
  }

  let offset = 2;
  while (offset + 9 < dataView.byteLength) {
    if (dataView.getUint8(offset) !== 0xff) {
      offset += 1;
      continue;
    }

    const marker = dataView.getUint8(offset + 1);
    offset += 2;

    if (marker === 0xd8 || marker === 0xd9) {
      continue;
    }

    if (offset + 2 > dataView.byteLength) {
      break;
    }

    const segmentLength = dataView.getUint16(offset);
    if (segmentLength < 2 || offset + segmentLength > dataView.byteLength) {
      break;
    }

    const isStartOfFrame =
      (marker >= 0xc0 && marker <= 0xc3) ||
      (marker >= 0xc5 && marker <= 0xc7) ||
      (marker >= 0xc9 && marker <= 0xcb) ||
      (marker >= 0xcd && marker <= 0xcf);

    if (isStartOfFrame) {
      return {
        height: dataView.getUint16(offset + 3),
        width: dataView.getUint16(offset + 5),
      };
    }

    offset += segmentLength;
  }

  throw new Error("Uploaded JPEG image dimensions could not be decoded.");
}

function parseWebpDimensions(bytes: ArrayBuffer) {
  const dataView = new DataView(bytes);

  if (
    dataView.byteLength < 30 ||
    dataView.getUint32(0, false) !== 0x52494646 ||
    dataView.getUint32(8, false) !== 0x57454250
  ) {
    throw new Error("Uploaded WebP image could not be decoded.");
  }

  const chunkType = dataView.getUint32(12, false);

  if (chunkType === 0x56503858) {
    return {
      width: readUint24LittleEndian(dataView, 24) + 1,
      height: readUint24LittleEndian(dataView, 27) + 1,
    };
  }

  if (chunkType === 0x5650384c) {
    const b0 = dataView.getUint8(21);
    const b1 = dataView.getUint8(22);
    const b2 = dataView.getUint8(23);
    const b3 = dataView.getUint8(24);

    return {
      width: 1 + (((b1 & 0x3f) << 8) | b0),
      height: 1 + ((b3 << 6) | (b2 >> 2) | ((b1 & 0xc0) << 2)),
    };
  }

  if (chunkType === 0x56503820) {
    return {
      width: dataView.getUint16(26, true) & 0x3fff,
      height: dataView.getUint16(28, true) & 0x3fff,
    };
  }

  throw new Error("Uploaded WebP image dimensions could not be decoded.");
}

function parseImageDimensions(bytes: ArrayBuffer, mimeType: ImageMimeType) {
  if (mimeType === "image/png") {
    return parsePngDimensions(bytes);
  }

  if (mimeType === "image/jpeg") {
    return parseJpegDimensions(bytes);
  }

  return parseWebpDimensions(bytes);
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
