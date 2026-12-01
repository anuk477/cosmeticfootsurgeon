/**
 * Client-side image compression. If an image is larger than the size
 * threshold (or bigger than maxDimension on either side), it is downscaled
 * and re-encoded as JPEG before upload. The original file is returned
 * unchanged when compression isn't needed or wouldn't help.
 */
const SIZE_THRESHOLD = 1.5 * 1024 * 1024; // compress anything over 1.5MB
const MAX_DIMENSION = 2000; // px — plenty for full-screen gallery viewing
const JPEG_QUALITY = 0.85;

export async function compressImageIfNeeded(file: File): Promise<File> {
  // Skip non-images, GIFs (animation would be lost), and SVGs
  if (!file.type.startsWith("image/") || file.type === "image/gif" || file.type === "image/svg+xml") {
    return file;
  }

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    return file; // can't decode — let the server-side validation handle it
  }

  const { width, height } = bitmap;
  const oversizedDims = Math.max(width, height) > MAX_DIMENSION;
  const oversizedBytes = file.size > SIZE_THRESHOLD;
  if (!oversizedDims && !oversizedBytes) {
    bitmap.close();
    return file;
  }

  const scale = oversizedDims ? MAX_DIMENSION / Math.max(width, height) : 1;
  const targetW = Math.round(width * scale);
  const targetH = Math.round(height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close();
    return file;
  }
  ctx.drawImage(bitmap, 0, 0, targetW, targetH);
  bitmap.close();

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", JPEG_QUALITY),
  );
  if (!blob || blob.size >= file.size) return file; // compression didn't help

  const newName = file.name.replace(/\.[^.]+$/, "") + ".jpg";
  return new File([blob], newName, { type: "image/jpeg" });
}
