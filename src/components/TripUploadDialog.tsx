"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";

interface TripUploadDialogProps {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
}

interface StagedFile {
  id: string;
  file: File;
  preview: string;
}

let fileCounter = 0;

export default function TripUploadDialog({ open, onClose, onCreated }: TripUploadDialogProps) {
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [description, setDescription] = useState("");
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
    setTitle("");
    setLocation("");
    setStartDate("");
    setEndDate("");
    setDescription("");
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
    onClose();
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setError("请输入行程标题");
      return;
    }
    if (!location.trim()) {
      setError("请输入地点");
      return;
    }
    if (!startDate) {
      setError("请选择开始日期");
      return;
    }
    if (!endDate) {
      setError("请选择结束日期");
      return;
    }
    if (new Date(endDate).getTime() < new Date(startDate).getTime()) {
      setError("结束日期不能早于开始日期");
      return;
    }
    if (staged.length === 0) {
      setError("请至少选择一张照片");
      return;
    }

    setUploading(true);
    setProgress(0);
    setError("");

    const formData = new FormData();
    formData.append("title", title.trim());
    formData.append("location", location.trim());
    formData.append("startDate", startDate);
    formData.append("endDate", endDate);
    if (description.trim()) formData.append("description", description.trim());
    staged.forEach((s) => formData.append("files", s.file));

    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/trips/upload");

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
        onCreated();
      } else {
        let message = "创建行程失败";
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
            className="relative z-10 w-full max-w-lg max-h-[90vh] overflow-y-auto glass-surface neon-border border-neon-pink/25 rounded-2xl p-6"
          >
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-5 rounded-full bg-neon-pink shadow-[0_0_8px_rgba(255,45,149,0.6)]" />
                <h2 className="text-lg font-semibold text-neon-pink tracking-wide">
                  新建行程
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
                  dragging
                    ? "border-neon-pink/70 bg-neon-pink/10"
                    : "border-neon-pink/25 hover:border-neon-pink/50 bg-neon-pink/[0.02]"
                }`}
              >
                <div
                  aria-hidden
                  className="absolute inset-0 opacity-30"
                  style={{
                    backgroundImage:
                      "linear-gradient(rgba(255,45,149,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,45,149,0.08) 1px, transparent 1px)",
                    backgroundSize: "18px 18px",
                  }}
                />
                {dragging && (
                  <motion.div
                    aria-hidden
                    className="absolute left-0 right-0 h-px bg-neon-pink/70 shadow-[0_0_12px_rgba(255,45,149,0.7)]"
                    animate={{ top: ["0%", "100%"] }}
                    transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}
                  />
                )}
                <div className="relative z-10 text-gray-400">
                  <div className="text-2xl mb-1 text-neon-pink">⇪</div>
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
                        className="relative aspect-square rounded-lg overflow-hidden border border-neon-pink/20 group"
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

              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="行程标题"
                className="w-full px-4 py-2 bg-transparent border border-neon-pink/20 rounded-lg focus:outline-none focus:border-neon-pink/50 text-gray-200 placeholder-gray-600 transition-colors"
              />
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="地点"
                className="w-full px-4 py-2 bg-transparent border border-neon-pink/20 rounded-lg focus:outline-none focus:border-neon-pink/50 text-gray-200 placeholder-gray-600 transition-colors"
              />
              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] text-gray-500 tracking-wide pl-1">开始日期</span>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3 py-2 bg-transparent border border-neon-pink/20 rounded-lg focus:outline-none focus:border-neon-pink/50 text-gray-200 transition-colors [color-scheme:dark]"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] text-gray-500 tracking-wide pl-1">结束日期</span>
                  <input
                    type="date"
                    value={endDate}
                    min={startDate || undefined}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-3 py-2 bg-transparent border border-neon-pink/20 rounded-lg focus:outline-none focus:border-neon-pink/50 text-gray-200 transition-colors [color-scheme:dark]"
                  />
                </label>
              </div>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="描述（可选）"
                className="w-full px-4 py-2 bg-transparent border border-neon-pink/20 rounded-lg focus:outline-none focus:border-neon-pink/50 text-gray-200 placeholder-gray-600 transition-colors"
              />

              {error && (
                <p className="text-sm text-neon-pink">{error}</p>
              )}

              {/* 霓虹能量进度条 */}
              {uploading && (
                <div className="h-1.5 w-full rounded-full bg-neon-pink/10 overflow-hidden">
                  <motion.div
                    className="h-full bg-neon-pink shadow-[0_0_10px_rgba(255,45,149,0.7)]"
                    initial={{ width: "0%" }}
                    animate={{ width: `${progress}%` }}
                    transition={{ ease: "easeOut", duration: 0.2 }}
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={uploading || !title.trim() || staged.length === 0}
                className="w-full py-2.5 rounded-lg bg-neon-pink/10 text-neon-pink border border-neon-pink/30 hover:bg-neon-pink/20 transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed font-medium tracking-wide"
              >
                {uploading ? `注入中 ${progress}%` : `创建行程（${staged.length} 张）`}
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
