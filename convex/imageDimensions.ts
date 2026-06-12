type ImageMimeType = "image/jpeg" | "image/png" | "image/webp";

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
      height: 1 + (((b3 & 0x0f) << 10) | (b2 << 2) | ((b1 & 0xc0) >> 6)),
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

export function parseImageDimensions(
  bytes: ArrayBuffer,
  mimeType: ImageMimeType,
) {
  if (mimeType === "image/png") {
    return parsePngDimensions(bytes);
  }

  if (mimeType === "image/jpeg") {
    return parseJpegDimensions(bytes);
  }

  return parseWebpDimensions(bytes);
}
