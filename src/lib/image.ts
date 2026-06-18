import path from "node:path";
import { writeFile, mkdir, unlink } from "node:fs/promises";
import sharp from "sharp";

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");
const MAX_WIDTH = 2000;
const THUMB_WIDTH = 400;

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);

/** 文件校验失败(类型/大小不合法),供路由层识别并返回 400 */
export class ImageValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ImageValidationError";
  }
}

function validateFile(file: File): void {
  if (!ALLOWED_MIME.has(file.type)) {
    throw new ImageValidationError(`不支持的文件类型: ${file.type || "未知"}`);
  }
  if (file.size > MAX_FILE_SIZE) {
    throw new ImageValidationError("文件过大,单张不能超过 10MB");
  }
}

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
  validateFile(file);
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

/**
 * 尽力删除 public 下的图片文件(原图 + 缩略图)。
 * 逐个 try-catch,单个失败(如文件已不存在)不影响其余,也不抛出。
 * 仅接受站内相对路径(以 "/" 开头,如 "/uploads/xxx.webp"),防止越权删除。
 */
export async function deleteImageFiles(urls: (string | null | undefined)[]): Promise<void> {
  const publicDir = path.join(process.cwd(), "public");

  await Promise.all(
    urls.map(async (url) => {
      if (!url || !url.startsWith("/uploads/")) return;
      const filePath = path.join(publicDir, url);
      // 二次确认解析后的路径仍在 public/uploads 内,防御路径穿越
      const uploadsDir = path.join(publicDir, "uploads");
      if (!filePath.startsWith(uploadsDir + path.sep)) return;
      try {
        await unlink(filePath);
      } catch (error) {
        console.warn(`[deleteImageFiles] 无法删除 ${url}:`, error);
      }
    })
  );
}

export async function generateBlurPlaceholder(url: string): Promise<string> {
  const filePath = path.join(process.cwd(), "public", url);
  const buffer = await sharp(filePath)
    .resize(10)
    .webp({ quality: 30 })
    .toBuffer();
  return `data:image/webp;base64,${buffer.toString("base64")}`;
}
