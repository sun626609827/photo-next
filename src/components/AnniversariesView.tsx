"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, type Variants } from "framer-motion";
import AnniversaryHero from "@/components/AnniversaryHero";
import AnniversaryCard from "@/components/AnniversaryCard";
import AnniversaryFormDialog from "@/components/AnniversaryFormDialog";
import EmptyState from "@/components/EmptyState";
import { type AnniversaryDTO } from "@/lib/anniversary";

interface AnniversariesViewProps {
  anniversaries: AnniversaryDTO[];
}

type DialogState =
  | { open: false }
  | { open: true; mode: "create" }
  | { open: true; mode: "edit"; target: AnniversaryDTO };

const container: Variants = {
  animate: { transition: { staggerChildren: 0.08 } },
};

const item: Variants = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
};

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

export default function AnniversariesView({ anniversaries }: AnniversariesViewProps) {
  const router = useRouter();
  const [dialog, setDialog] = useState<DialogState>({ open: false });
  const [toast, setToast] = useState("");
  // 本地维护已被粒子消散移除的 id,避免动画播放期间被 props 覆盖闪回
  const [removedIds, setRemovedIds] = useState<Set<string>>(new Set());

  function showToast(message: string) {
    setToast(message);
    setTimeout(() => setToast(""), 3000);
  }

  function handleSaved() {
    setDialog({ open: false });
    router.refresh();
  }

  // 执行删除请求,返回是否成功;成功不立即刷新,等卡片粒子动画结束再移除
  async function handleDelete(id: string): Promise<boolean> {
    try {
      const res = await fetch(`/api/anniversaries/${id}`, { method: "DELETE" });
      if (res.ok) {
        return true;
      }
      if (res.status === 401) {
        showToast("请先登录后台管理");
      } else {
        const text = await res.text();
        showToast(extractError(text, "删除失败"));
      }
    } catch (err) {
      console.error("[AnniversariesView] delete failed:", err);
      showToast("网络错误，请重试");
    }
    return false;
  }

  // 粒子动画结束:本地移除该卡片,并在后台刷新同步服务端状态
  function handleRemoved(id: string) {
    setRemovedIds((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
    router.refresh();
  }

  const visible = anniversaries.filter((a) => !removedIds.has(a.id));
  const hasData = visible.length > 0;

  return (
    <>
      {/* 顶部浮动提示 */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="fixed left-1/2 top-20 z-[60] -translate-x-1/2 rounded-lg border border-neon-pink/30 bg-black/80 px-4 py-2 text-sm text-neon-pink backdrop-blur-sm"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {hasData && <AnniversaryHero anniversaries={visible} />}

      <motion.div
        variants={container}
        initial="initial"
        animate="animate"
        className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4"
      >
        {/* 新建首格 */}
        <motion.button
          type="button"
          variants={item}
          onClick={() => setDialog({ open: true, mode: "create" })}
          whileHover={{ scale: 1.03, y: -2 }}
          whileTap={{ scale: 0.97 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
          className="group relative flex aspect-[4/5] flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl border-2 border-dashed border-neon-purple/25 bg-neon-purple/[0.02] transition-colors duration-300 hover:border-neon-purple/60 hover:bg-neon-purple/[0.06]"
        >
          <motion.div
            aria-hidden
            className="absolute inset-0 opacity-40 transition-opacity duration-300 group-hover:opacity-70"
            style={{
              backgroundImage:
                "linear-gradient(rgba(168,85,247,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(168,85,247,0.08) 1px, transparent 1px)",
              backgroundSize: "22px 22px",
            }}
          />
          <motion.span
            className="relative z-10 text-4xl font-thin leading-none text-neon-purple"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
          >
            +
          </motion.span>
          <span className="relative z-10 text-sm tracking-widest text-neon-purple/80">
            新建纪念日
          </span>
          <span className="relative z-10 text-[10px] tracking-wider text-gray-600">
            记录属于你们的日子
          </span>
        </motion.button>

        {visible.map((anniversary) => (
          <motion.div key={anniversary.id} variants={item}>
            <AnniversaryCard
              anniversary={anniversary}
              onEdit={(target) => setDialog({ open: true, mode: "edit", target })}
              onDelete={handleDelete}
              onRemoved={handleRemoved}
            />
          </motion.div>
        ))}
      </motion.div>

      {!hasData && (
        <EmptyState
          icon="💕"
          title="还没有纪念日"
          description="点击上方「新建纪念日」，记录属于你们的特殊日子"
        />
      )}

      <AnniversaryFormDialog
        open={dialog.open}
        mode={dialog.open ? dialog.mode : "create"}
        initial={dialog.open && dialog.mode === "edit" ? dialog.target : null}
        onClose={() => setDialog({ open: false })}
        onSaved={handleSaved}
      />
    </>
  );
}
