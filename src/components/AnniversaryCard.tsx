"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import HoloCard from "@/components/HoloCard";
import { type AnniversaryDTO, getTypeMeta, resolveIcon } from "@/lib/anniversary";
import { daysSince, daysUntilNextAnniversary, formatDate } from "@/lib/utils";
import { useDisintegrate } from "@/lib/useDisintegrate";

interface AnniversaryCardProps {
  anniversary: AnniversaryDTO;
  onEdit: (anniversary: AnniversaryDTO) => void;
  /** 执行删除请求,返回是否成功(失败时父级已弹 toast) */
  onDelete: (id: string) => Promise<boolean>;
  /** 粒子消散动画结束后,真正把卡片从列表移除 */
  onRemoved: (id: string) => void;
}

interface CardDays {
  since: number;
  untilNext: number;
}

export default function AnniversaryCard({ anniversary, onEdit, onDelete, onRemoved }: AnniversaryCardProps) {
  const meta = getTypeMeta(anniversary.type);
  const icon = resolveIcon(anniversary);

  // 粒子消散:删除成功后对本卡片原地播放,结束再从列表移除
  const { ref: burstRef, bursting, disintegrate } = useDisintegrate<HTMLDivElement>();
  const [deleting, setDeleting] = useState(false);

  // 天数依赖"现在"：挂载后再算，规避 hydration mismatch（卡片不跳秒，按天足够）
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(id);
  }, []);

  const days = useMemo<CardDays | null>(() => {
    if (!mounted) return null;
    const now = new Date();
    return {
      since: Math.max(0, daysSince(anniversary.date, now)),
      untilNext: daysUntilNextAnniversary(anniversary.date, now),
    };
  }, [mounted, anniversary.date]);

  // 删除二次确认：点一次进入 confirming，3s 内未再次点击则复原
  const [confirming, setConfirming] = useState(false);
  const confirmTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (confirmTimer.current) clearTimeout(confirmTimer.current);
    };
  }, []);

  async function handleDeleteClick() {
    if (deleting) return;
    if (!confirming) {
      setConfirming(true);
      confirmTimer.current = setTimeout(() => setConfirming(false), 3000);
      return;
    }
    if (confirmTimer.current) clearTimeout(confirmTimer.current);
    setConfirming(false);
    setDeleting(true);

    const ok = await onDelete(anniversary.id);
    if (!ok) {
      // 删除失败:保持卡片原样,父级已提示错误
      setDeleting(false);
      return;
    }
    // 删除成功:播放粒子消散,结束后再从列表移除
    disintegrate(() => onRemoved(anniversary.id));
  }

  const isToday = days?.untilNext === 0;

  return (
    <motion.div
      ref={burstRef}
      animate={bursting ? { scale: 0.9, y: -8, opacity: 0 } : { scale: 1, y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      style={bursting ? { pointerEvents: "none" } : undefined}
    >
    <HoloCard accent={meta.accent}>
      <div className="relative flex aspect-[4/5] flex-col p-4">
        {/* 操作按钮（hover 显示） */}
        <div className="absolute right-2 top-2 z-20 flex gap-1 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
          <button
            type="button"
            onClick={() => onEdit(anniversary)}
            className="flex h-7 w-7 items-center justify-center rounded-full bg-black/50 text-xs text-gray-300 backdrop-blur-sm transition-colors hover:text-neon-cyan"
            aria-label="编辑"
          >
            ✎
          </button>
          <button
            type="button"
            onClick={handleDeleteClick}
            className={`flex items-center justify-center rounded-full bg-black/50 text-xs backdrop-blur-sm transition-colors ${
              confirming
                ? "h-7 px-2 text-neon-pink"
                : "h-7 w-7 text-gray-300 hover:text-neon-pink"
            }`}
            aria-label={confirming ? "确认删除" : "删除"}
          >
            {confirming ? "确认?" : "✕"}
          </button>
        </div>

        {/* 图标 */}
        <div className="text-3xl">{icon}</div>

        {/* 标题与日期 */}
        <h3 className="mt-2 truncate text-base font-medium text-white">{anniversary.title}</h3>
        <p className="mt-0.5 text-xs text-gray-500">{formatDate(anniversary.date)}</p>

        {anniversary.description && (
          <p className="mt-1 line-clamp-2 text-xs text-gray-600">{anniversary.description}</p>
        )}

        {/* 天数区（底部） */}
        <div className="mt-auto pt-3">
          <div className="flex items-end gap-1">
            <span className="text-2xl font-bold tabular-nums text-white">
              {days ? days.since.toLocaleString("zh-CN") : "—"}
            </span>
            <span className="mb-0.5 text-[11px] text-gray-500">天</span>
          </div>
          <p
            className={`mt-1 text-[11px] tracking-wide ${
              isToday ? "text-neon-pink" : "text-gray-500"
            }`}
          >
            {days
              ? isToday
                ? "🎉 就是今天"
                : `距下次还有 ${days.untilNext} 天`
              : " "}
          </p>
        </div>

        {/* 分类标签 chip */}
        <span className="absolute bottom-3 right-3 rounded-full border border-white/10 bg-black/30 px-2 py-0.5 text-[10px] tracking-wider text-gray-400 backdrop-blur-sm">
          {meta.label}
        </span>
      </div>
    </HoloCard>
    </motion.div>
  );
}
