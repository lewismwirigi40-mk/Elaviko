import { mkdir, writeFile } from "node:fs/promises";
import { join, extname } from "node:path";
import { randomBytes } from "node:crypto";
import { config } from "../../config.js";
import { AppError } from "../../plugins/error.js";

const ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

const EXT_BY_MIME: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/avif": ".avif",
};

export interface SavedImage {
  url: string;
  fileName: string;
  size: number;
}

export async function saveUploadedImage(params: {
  storeId: string;
  fileName?: string;
  mimeType: string;
  buffer: Buffer;
}): Promise<SavedImage> {
  if (!ALLOWED_MIME.has(params.mimeType)) {
    throw new AppError(
      400,
      "INVALID_IMAGE_TYPE",
      "Only JPG, PNG, WebP, and AVIF images are allowed",
    );
  }

  if (params.buffer.length > 8 * 1024 * 1024) {
    throw new AppError(400, "IMAGE_TOO_LARGE", "Image must be under 8 MB");
  }

  const ext = EXT_BY_MIME[params.mimeType] ?? extname(params.fileName ?? "") ?? ".jpg";
  const safeStore = params.storeId.replace(/[^a-zA-Z0-9-]/g, "");
  const dir = join(config.STORAGE_LOCAL_DIR, "products", safeStore);
  await mkdir(dir, { recursive: true });

  const fileName = `${Date.now()}-${randomBytes(6).toString("hex")}${ext}`;
  const fullPath = join(dir, fileName);
  await writeFile(fullPath, params.buffer);

  const url = `${config.STORAGE_PUBLIC_BASE_URL}/products/${safeStore}/${fileName}`;
  return { url, fileName, size: params.buffer.length };
}