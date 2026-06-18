"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ANNIVERSARY_TYPES, type AnniversaryDTO } from "@/lib/anniversary";

type DialogMode = "create" | "edit";

interface AnniversaryFormDialogProps {
  open: boolean;
  mode: DialogMode;
  /** edit 模式下的初始数据；create 模式可不传 */
  initial?: AnniversaryDTO | null;
  onClose: () => void;
  onSaved: () => void;
}

/** ISO 字符串 → <input type="date"> 需要的 yyyy-MM-dd（按本地时区） */
function toDateInputValue(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function extractError(responseText: string, fallback: string): string {
  try {
    const data: unknown = JSON.parse(responseText);
    if (data && typeof data === "object" && "error" in data) {
      return String((data as { error: unknown }).error);
    }
  } catch {
    // 保留默认错误信息
  }
  return fallback;
}

export default function AnniversaryFormDialog({
  open,
  mode,
  initial,
  onClose,
  onSaved,
}: AnniversaryFormDialogProps) {
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [type, setType] = useState<string>(ANNIVERSARY_TYPES[0].type);
  const [icon, setIcon] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // 打开时锁定背景滚动
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = "";
      };
    }
  }, [open]);

  // 打开时根据 mode 初始化表单字段。用 queueMicrotask 异步写入，
  // 避免在 effect body 内同步 setState（React 19 cascading-render 规则）。
  useEffect(() => {
    if (!open) return;
    queueMicrotask(() => {
      if (mode === "edit" && initial) {
        setTitle(initial.title);
        setDate(toDateInputValue(initial.date));
        setType(initial.type);
        setIcon(initial.icon ?? "");
        setDescription(initial.description ?? "");
      } else {
        setTitle("");
        setDate("");
        setType(ANNIVERSARY_TYPES[0].type);
        setIcon("");
        setDescription("");
      }
      setError("");
    });
  }, [open, mode, initial]);

  function handleClose() {
    if (submitting) return;
    onClose();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setError("请输入纪念日名称");
      return;
    }
    if (!date) {
      setError("请选择日期");
      return;
    }

    setSubmitting(true);
    setError("");

    const payload = {
      title: title.trim(),
      date,
      type,
      icon: icon.trim() || null,
      description: description.trim() || null,
    };

    const url =
      mode === "edit" && initial
        ? `/api/anniversaries/${initial.id}`
        : "/api/anniversaries";
    const method = mode === "edit" ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        onSaved();
        return;
      }

      if (res.status === 401) {
        setError("请先登录后台管理");
      } else {
        const text = await res.text();
        setError(extractError(text, mode === "edit" ? "更新失败" : "创建失败"));
      }
    } catch (err) {
      console.error("[AnniversaryFormDialog] submit failed:", err);
      setError("网络错误，请重试");
    } finally {
      setSubmitting(false);
    }
  }

  const heading = mode === "edit" ? "编辑纪念日" : "新建纪念日";
  const submitLabel = submitting
    ? "保存中…"
    : mode === "edit"
      ? "保存修改"
      : "创建纪念日";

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
            className="relative z-10 w-full max-w-lg max-h-[90vh] overflow-y-auto glass-surface neon-border border-neon-purple/25 rounded-2xl p-6"
          >
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-5 rounded-full bg-neon-purple shadow-[0_0_8px_rgba(168,85,247,0.6)]" />
                <h2 className="text-lg font-semibold text-neon-purple tracking-wide">
                  {heading}
                </h2>
              </div>
              <button
                type="button"
                onClick={handleClose}
                disabled={submitting}
                className="text-gray-500 hover:text-neon-pink transition-colors text-xl leading-none disabled:opacity-40"
                aria-label="关闭"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="纪念日名称（如：在一起）"
                className="w-full px-4 py-2 bg-transparent border border-neon-purple/20 rounded-lg focus:outline-none focus:border-neon-purple/50 text-gray-200 placeholder-gray-600 transition-colors"
              />

              <div className="flex gap-3">
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="flex-1 px-4 py-2 bg-transparent border border-neon-purple/20 rounded-lg focus:outline-none focus:border-neon-purple/50 text-gray-200 transition-colors [color-scheme:dark]"
                />
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-32 px-3 py-2 bg-transparent border border-neon-purple/20 rounded-lg focus:outline-none focus:border-neon-purple/50 text-gray-200 transition-colors"
                >
                  {ANNIVERSARY_TYPES.map((t) => (
                    <option key={t.type} value={t.type} className="bg-[#0f0f1c] text-gray-200">
                      {t.defaultIcon} {t.label}
                    </option>
                  ))}
                </select>
              </div>

              <input
                type="text"
                value={icon}
                onChange={(e) => setIcon(e.target.value)}
                placeholder="自定义图标 emoji（可选，留空用分类默认）"
                maxLength={8}
                className="w-full px-4 py-2 bg-transparent border border-neon-purple/20 rounded-lg focus:outline-none focus:border-neon-purple/50 text-gray-200 placeholder-gray-600 transition-colors"
              />

              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="描述（可选）"
                rows={2}
                className="w-full px-4 py-2 bg-transparent border border-neon-purple/20 rounded-lg focus:outline-none focus:border-neon-purple/50 text-gray-200 placeholder-gray-600 transition-colors resize-none"
              />

              {error && <p className="text-sm text-neon-pink">{error}</p>}

              <button
                type="submit"
                disabled={submitting || !title.trim() || !date}
                className="w-full py-2.5 rounded-lg bg-neon-purple/10 text-neon-purple border border-neon-purple/30 hover:bg-neon-purple/20 transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed font-medium tracking-wide"
              >
                {submitLabel}
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
