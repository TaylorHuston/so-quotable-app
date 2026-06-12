export type ImageMimeType = "image/jpeg" | "image/png" | "image/webp";

const maxUploadByteSize = 20 * 1024 * 1024;
const minSourceSide = 1000;
const normalizedMaxEdge = 2400;
const supportedMimeTypes = new Set<ImageMimeType>([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

function isSupportedMimeType(mimeType: string): mimeType is ImageMimeType {
  return supportedMimeTypes.has(mimeType as ImageMimeType);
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

export async function validateAndNormalizeImage(file: File) {
  if (!isSupportedMimeType(file.type)) {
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
    throw new Error(`Image must be at least ${minSourceSide}px on each side.`);
  }

  return {
    originalWidth: dimensions.width,
    originalHeight: dimensions.height,
    mimeType: file.type,
    ...(await normalizeImageFile(file, dimensions.width, dimensions.height)),
  };
}
