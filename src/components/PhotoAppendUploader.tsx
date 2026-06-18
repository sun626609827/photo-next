"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";

type Accent = "cyan" | "pink" | "purple";

interface PhotoAppendUploaderProps {
  /** 追加照片的接口地址，如 `/api/trips/{id}/photos` 或 `/api/albums/{id}/photos` */
  endpoint: string;
  /** 主题色，与所属页面保持一致 */
  accent?: Accent;
  /** 按钮文案，默认「添加照片」 */
  label?: string;
}

/**
 * 通用「向已有相册/行程追加照片」上传组件。
 * 用完整类名映射(而非动态拼接)以保证 Tailwind 能扫描到对应样式。
 */
const accentStyles: Record<
  Accent,
  {
    text: string;
    button: string;
    border: string;
    dialogBorder: string;
    bar: string;
    dropBase: string;
    dropActive: string;
    grid: string;
    scanLine: string;
    preview: string;
    progressTrack: string;
    progressBar: string;
  }
> = {
  cyan: {
    text: "text-neon-cyan",
    button:
      "text-neon-cyan bg-neon-cyan/10 border-neon-cyan/30 hover:bg-neon-cyan/20",
    border: "bg-neon-cyan shadow-[0_0_8px_rgba(0,240,255,0.6)]",
    dialogBorder: "border-neon-cyan/25",
    bar: "bg-neon-cyan shadow-[0_0_8px_rgba(0,240,255,0.6)]",
    dropBase: "border-neon-cyan/25 hover:border-neon-cyan/50 bg-neon-cyan/[0.02]",
    dropActive: "border-neon-cyan/70 bg-neon-cyan/10",
    grid:
      "linear-gradient(rgba(0,240,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(0,240,255,0.08) 1px, transparent 1px)",
    scanLine: "bg-neon-cyan/70 shadow-[0_0_12px_rgba(0,240,255,0.7)]",
    preview: "border-neon-cyan/20",
    progressTrack: "bg-neon-cyan/10",
    progressBar: "bg-neon-cyan shadow-[0_0_10px_rgba(0,240,255,0.7)]",
  },
  pink: {
    text: "text-neon-pink",
    button:
      "text-neon-pink bg-neon-pink/10 border-neon-pink/30 hover:bg-neon-pink/20",
    border: "bg-neon-pink shadow-[0_0_8px_rgba(255,45,149,0.6)]",
    dialogBorder: "border-neon-pink/25",
    bar: "bg-neon-pink shadow-[0_0_8px_rgba(255,45,149,0.6)]",
    dropBase: "border-neon-pink/25 hover:border-neon-pink/50 bg-neon-pink/[0.02]",
    dropActive: "border-neon-pink/70 bg-neon-pink/10",
    grid:
      "linear-gradient(rgba(255,45,149,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,45,149,0.08) 1px, transparent 1px)",
    scanLine: "bg-neon-pink/70 shadow-[0_0_12px_rgba(255,45,149,0.7)]",
    preview: "border-neon-pink/20",
    progressTrack: "bg-neon-pink/10",
    progressBar: "bg-neon-pink shadow-[0_0_10px_rgba(255,45,149,0.7)]",
  },
  purple: {
    text: "text-neon-purple",
    button:
      "text-neon-purple bg-neon-purple/10 border-neon-purple/30 hover:bg-neon-purple/20",
    border: "bg-neon-purple shadow-[0_0_8px_rgba(168,85,247,0.6)]",
    dialogBorder: "border-neon-purple/25",
    bar: "bg-neon-purple shadow-[0_0_8px_rgba(168,85,247,0.6)]",
    dropBase:
      "border-neon-purple/25 hover:border-neon-purple/50 bg-neon-purple/[0.02]",
    dropActive: "border-neon-purple/70 bg-neon-purple/10",
    grid:
      "linear-gradient(rgba(168,85,247,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(168,85,247,0.08) 1px, transparent 1px)",
    scanLine: "bg-neon-purple/70 shadow-[0_0_12px_rgba(168,85,247,0.7)]",
    preview: "border-neon-purple/20",
    progressTrack: "bg-neon-purple/10",
    progressBar: "bg-neon-purple shadow-[0_0_10px_rgba(168,85,247,0.7)]",
  },
};

interface StagedFile {
  id: string;
  file: File;
  preview: string;
}

let fileCounter = 0;

export default function PhotoAppendUploader({
  endpoint,
  accent = "cyan",
  label = "添加照片",
}: PhotoAppendUploaderProps) {
  const router = useRouter();
  const styles = accentStyles[accent];
  const [open, setOpen] = useState(false);
  const [staged, setStaged] = useState<StagedFile[]>([]);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = "";
      };
    }
  }, [open]);

  function reset() {
    setStaged((prev) => {
      prev.forEach((s) => URL.revokeObjectURL(s.preview));
      return [];
    });
    setProgress(0);
    setError("");
    if (fileRef.current) fileRef.current.value = "";
  }

  function addFiles(list: FileList | null) {
    if (!list) return;
    const images = Array.from(list).filter((f) => f.type.startsWith("image/"));
    if (images.length === 0) return;
    setStaged((prev) => [
      ...prev,
      ...images.map((file) => ({
        id: `f${fileCounter++}`,
        file,
        preview: URL.createObjectURL(file),
      })),
    ]);
    setError("");
  }

  function removeFile(id: string) {
    setStaged((prev) => {
      const target = prev.find((s) => s.id === id);
      if (target) URL.revokeObjectURL(target.preview);
      return prev.filter((s) => s.id !== id);
    });
  }

  function handleClose() {
    if (uploading) return;
    reset();
    setOpen(false);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (staged.length === 0) {
      setError("请至少选择一张照片");
      return;
    }

    setUploading(true);
    setProgress(0);
    setError("");

    const formData = new FormData();
    staged.forEach((s) => formData.append("files", s.file));

    const xhr = new XMLHttpRequest();
    xhr.open("POST", endpoint);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        setProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      setUploading(false);
      if (xhr.status >= 200 && xhr.status < 300) {
        setProgress(100);
        reset();
        setOpen(false);
        router.refresh();
      } else {
        let message = "添加照片失败";
        try {
          const data: unknown = JSON.parse(xhr.responseText);
          if (data && typeof data === "object" && "error" in data) {
            message = String((data as { error: unknown }).error);
          }
        } catch {
          // 保留默认错误信息
        }
        setError(message);
      }
    };

    xhr.onerror = () => {
      setUploading(false);
      setError("网络错误，请重试");
    };

    xhr.send(formData);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm border transition-all duration-200 tracking-wide ${styles.button}`}
      >
        <span className="text-base leading-none">＋</span>
        <span>{label}</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              onClick={handleClose}
            />

            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.97 }}
              transition={{ type: "spring", stiffness: 280, damping: 26 }}
              className={`relative z-10 w-full max-w-lg max-h-[90vh] overflow-y-auto glass-surface neon-border rounded-2xl p-6 ${styles.dialogBorder}`}
            >
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2">
                  <span className={`w-1.5 h-5 rounded-full ${styles.bar}`} />
                  <h2 className={`text-lg font-semibold tracking-wide ${styles.text}`}>
                    {label}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={handleClose}
                  disabled={uploading}
                  className="text-gray-500 hover:text-neon-pink transition-colors text-xl leading-none disabled:opacity-40"
                  aria-label="关闭"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* 数据注入区 */}
                <div
                  onClick={() => fileRef.current?.click()}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragging(true);
                  }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragging(false);
                    addFiles(e.dataTransfer.files);
                  }}
                  className={`relative overflow-hidden rounded-xl border-2 border-dashed cursor-pointer transition-colors duration-200 p-6 text-center ${
                    dragging ? styles.dropActive : styles.dropBase
                  }`}
                >
                  <div
                    aria-hidden
                    className="absolute inset-0 opacity-30"
                    style={{ backgroundImage: styles.grid, backgroundSize: "18px 18px" }}
                  />
                  {dragging && (
                    <motion.div
                      aria-hidden
                      className={`absolute left-0 right-0 h-px ${styles.scanLine}`}
                      animate={{ top: ["0%", "100%"] }}
                      transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}
                    />
                  )}
                  <div className="relative z-10 text-gray-400">
                    <div className={`text-2xl mb-1 ${styles.text}`}>⇪</div>
                    <p className="text-sm">拖拽照片到此处，或点击选择</p>
                    <p className="text-[11px] text-gray-600 mt-1">支持多选 · 自动压缩为 webp</p>
                  </div>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => addFiles(e.target.files)}
                    className="hidden"
                  />
                </div>

                {/* 预览栅格 */}
                {staged.length > 0 && (
                  <div className="grid grid-cols-4 gap-2">
                    <AnimatePresence>
                      {staged.map((s) => (
                        <motion.div
                          key={s.id}
                          layout
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.8 }}
                          transition={{ type: "spring", stiffness: 320, damping: 24 }}
                          className={`relative aspect-square rounded-lg overflow-hidden border group ${styles.preview}`}
                        >
                          <Image
                            src={s.preview}
                            alt="预览"
                            fill
                            sizes="120px"
                            className="object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => removeFile(s.id)}
                            disabled={uploading}
                            className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-black/70 text-white/80 text-xs leading-none flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:text-neon-pink disabled:hidden"
                            aria-label="移除"
                          >
                            ✕
                          </button>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                )}

                {error && <p className="text-sm text-neon-pink">{error}</p>}

                {/* 霓虹能量进度条 */}
                {uploading && (
                  <div className={`h-1.5 w-full rounded-full overflow-hidden ${styles.progressTrack}`}>
                    <motion.div
                      className={`h-full ${styles.progressBar}`}
                      initial={{ width: "0%" }}
                      animate={{ width: `${progress}%` }}
                      transition={{ ease: "easeOut", duration: 0.2 }}
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={uploading || staged.length === 0}
                  className={`w-full py-2.5 rounded-lg border transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed font-medium tracking-wide ${styles.button}`}
                >
                  {uploading ? `注入中 ${progress}%` : `${label}（${staged.length} 张）`}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
