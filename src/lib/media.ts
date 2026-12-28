import { randomBytes } from "node:crypto";
import { prisma } from "./db";

/**
 * Images uploaded from the admin area. They are stored in Postgres (MediaAsset)
 * and served at /media/<id>, so uploads work on Vercel, which has no writable disk.
 */

/** Vercel rejects request bodies above 4.5 MB, so keep each image below that. */
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
export const MAX_FILES_PER_UPLOAD = 6;

const TYPES = {
  png: "image/png",
  jpg: "image/jpeg",
  webp: "image/webp",
  gif: "image/gif",
} as const;
type Ext = keyof typeof TYPES;

export const MEDIA_ID_PATTERN = /^[a-f0-9]{20}\.(png|jpg|webp|gif)$/;

/** Works out the image type from the file's first bytes. The browser's claimed type is not trusted. */
export function sniffImage(bytes: Uint8Array): Ext | null {
  const starts = (sig: number[], offset = 0) => sig.every((b, i) => bytes[offset + i] === b);
  if (starts([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "png";
  if (starts([0xff, 0xd8, 0xff])) return "jpg";
  if (starts([0x52, 0x49, 0x46, 0x46]) && starts([0x57, 0x45, 0x42, 0x50], 8)) return "webp";
  if (starts([0x47, 0x49, 0x46, 0x38])) return "gif";
  return null;
}

export type UploadCheck = { ok: true; ext: Ext; bytes: Uint8Array } | { ok: false; message: string };

export async function checkUpload(file: File): Promise<UploadCheck> {
  const name = file.name || "image";
  if (file.size === 0) return { ok: false, message: `“${name}” is empty.` };
  if (file.size > MAX_UPLOAD_BYTES) {
    return { ok: false, message: `“${name}” is ${(file.size / 1024 / 1024).toFixed(1)} MB. The limit is 4 MB: export it as WebP or JPEG, or make it smaller.` };
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  const ext = sniffImage(bytes);
  if (!ext) return { ok: false, message: `“${name}” is not a PNG, JPEG, WebP or GIF image.` };
  return { ok: true, ext, bytes };
}

/** Stores a checked image and returns its public URL. */
export async function saveMedia(check: Extract<UploadCheck, { ok: true }>, filename: string): Promise<string> {
  const id = `${randomBytes(10).toString("hex")}.${check.ext}`;
  await prisma.mediaAsset.create({
    data: {
      id,
      contentType: TYPES[check.ext],
      filename: filename.slice(0, 200) || "image",
      size: check.bytes.byteLength,
      bytes: Buffer.from(check.bytes),
    },
  });
  return `/media/${id}`;
}

export async function getMedia(id: string) {
  if (!MEDIA_ID_PATTERN.test(id)) return null;
  return prisma.mediaAsset.findUnique({ where: { id }, select: { bytes: true, contentType: true } });
}

/** Ids of uploaded images that a content document still points at. */
export function referencedMediaIds(...documents: unknown[]): Set<string> {
  const ids = new Set<string>();
  for (const doc of documents) {
    for (const match of JSON.stringify(doc ?? null).matchAll(/\/media\/([a-f0-9]{20}\.(?:png|jpg|webp|gif))/g)) {
      ids.add(match[1]);
    }
  }
  return ids;
}

export async function mediaStats() {
  const rows = await prisma.mediaAsset.findMany({ select: { id: true, size: true } });
  return { count: rows.length, bytes: rows.reduce((sum, r) => sum + r.size, 0), ids: rows.map((r) => r.id) };
}

/** Deletes uploads that neither the draft nor the live site uses. Returns how many were removed. */
export async function deleteUnusedMedia(keep: Set<string>): Promise<number> {
  const { ids } = await mediaStats();
  const unused = ids.filter((id) => !keep.has(id));
  if (unused.length === 0) return 0;
  const { count } = await prisma.mediaAsset.deleteMany({ where: { id: { in: unused } } });
  return count;
}
