"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { burstAt } from "@/lib/particleBurst";

interface TripDeleteButtonProps {
  id: string;
  title: string;
}

export default function TripDeleteButton({ id, title }: TripDeleteButtonProps) {
  const router = useRouter();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  async function handleDelete() {
    setDeleting(true);
    setError("");
    try {
      const res = await fetch(`/api/trips/${id}`, { method: "DELETE" });
      if (!res.ok) {
        let message = "删除失败，请重试";
        try {
          const data: unknown = await res.json();
          if (data && typeof data === "object" && "error" in data) {
            message = String((data as { error: unknown }).error);
          }
        } catch {
          // 保留默认错误信息
        }
        setError(message);
        setDeleting(false);
        return;
      }
      // 删除成功:关闭确认弹窗,对详情主体播放粒子消散,结束后再跳回列表
      setConfirmOpen(false);
      playBurstThenNavigate();
    } catch (err) {
      console.error("[TripDeleteButton] delete failed:", err);
      setError("网络错误，请重试");
      setDeleting(false);
    }
  }

  function playBurstThenNavigate() {
    const navigate = () => {
      router.push("/trips");
      router.refresh();
    };

    const target =
      typeof document !== "undefined"
        ? document.querySelector<HTMLElement>("[data-disintegrate-target]")
        : null;

    if (!target) {
      navigate();
      return;
    }

    const rect = target.getBoundingClientRect();
    // 真实内容与粒子同步:轻微缩放+上浮+淡出,呼应粒子的升腾消融
    target.style.transformOrigin = "center";
    target.style.transition = "opacity 500ms ease-out, transform 500ms ease-out";
    target.style.opacity = "0";
    target.style.transform = "scale(0.96) translateY(-8px)";
    // 行程主题为 pink,粒子以粉为主、紫青点缀
    burstAt(rect, { colors: ["#ff2d95", "#ff2d95", "#a855f7", "#00f0ff"], onComplete: navigate });
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setConfirmOpen(true)}
        className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-neon-pink transition-colors"
      >
        <span>🗑</span>
        <span>删除行程</span>
      </button>

      <AnimatePresence>
        {confirmOpen && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              onClick={() => !deleting && setConfirmOpen(false)}
            />

            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.97 }}
              transition={{ type: "spring", stiffness: 280, damping: 26 }}
              className="relative z-10 w-full max-w-sm glass-surface neon-border border-neon-pink/25 rounded-2xl p-6"
            >
              <div className="flex items-center gap-2 mb-3">
                <span className="w-1.5 h-5 rounded-full bg-neon-pink shadow-[0_0_8px_rgba(255,45,149,0.6)]" />
                <h2 className="text-lg font-semibold text-neon-pink tracking-wide">
                  删除行程
                </h2>
              </div>
              <p className="text-sm text-gray-400 mb-1">
                确定删除「<span className="text-gray-200">{title}</span>」吗？
              </p>
              <p className="text-xs text-gray-600 mb-5">
                此行程下的所有照片将一并删除，操作不可恢复。
              </p>

              {error && <p className="text-sm text-neon-pink mb-3">{error}</p>}

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setConfirmOpen(false)}
                  disabled={deleting}
                  className="flex-1 py-2 rounded-lg border border-gray-700 text-gray-400 hover:text-gray-200 hover:border-gray-500 transition-colors disabled:opacity-40"
                >
                  取消
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={deleting}
                  className="flex-1 py-2 rounded-lg bg-neon-pink/10 text-neon-pink border border-neon-pink/30 hover:bg-neon-pink/20 transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed font-medium tracking-wide"
                >
                  {deleting ? "删除中…" : "确认删除"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
