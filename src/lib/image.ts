import path from "node:path";
import { writeFile, mkdir } from "node:fs/promises";
import sharp from "sharp";

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");
const MAX_WIDTH = 2000;
const THUMB_WIDTH = 400;

interface ProcessResult {
  url: string;
  thumbnail: string;
  width: number;
  height: number;
}

function ensureUploadDir(): Promise<string | undefined> {
  return mkdir(UPLOAD_DIR, { recursive: true });
}

export async function processImage(file: File): Promise<ProcessResult> {
  await ensureUploadDir();

  const buffer = Buffer.from(await file.arrayBuffer());
  const baseName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  // Full-size image (webp, max 2000px wide)
  const fullName = `${baseName}.webp`;
  const fullPath = path.join(UPLOAD_DIR, fullName);
  const fullMeta = await sharp(buffer)
    .resize({ width: MAX_WIDTH, withoutEnlargement: true })
    .webp({ quality: 82 })
    .toFile(fullPath);

  // Thumbnail (webp, 400px wide)
  const thumbName = `${baseName}-thumb.webp`;
  const thumbPath = path.join(UPLOAD_DIR, thumbName);
  await sharp(buffer)
    .resize({ width: THUMB_WIDTH, withoutEnlargement: true })
    .webp({ quality: 70 })
    .toFile(thumbPath);

  return {
    url: `/uploads/${fullName}`,
    thumbnail: `/uploads/${thumbName}`,
    width: fullMeta.width,
    height: fullMeta.height,
  };
}

export async function generateBlurPlaceholder(url: string): Promise<string> {
  const filePath = path.join(process.cwd(), "public", url);
  const buffer = await sharp(filePath)
    .resize(10)
    .webp({ quality: 30 })
    .toBuffer();
  return `data:image/webp;base64,${buffer.toString("base64")}`;
}
