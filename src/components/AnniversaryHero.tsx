"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import CountdownUnits from "@/components/CountdownUnits";
import {
  type AnniversaryDTO,
  computeAnniversaryStats,
  resolveCountdown,
} from "@/lib/anniversary";
import { getMilestone, milestoneColors } from "@/lib/milestone";
import { burstAt } from "@/lib/particleBurst";

interface AnniversaryHeroProps {
  anniversaries: AnniversaryDTO[];
}

/**
 * 倒计时主视觉。stats（锚点/下次的选择结论）随数据变化算一次；
 * now 每秒更新一次驱动天时分秒跳动。全部在客户端计算，规避 hydration mismatch。
 */
export default function AnniversaryHero({ anniversaries }: AnniversaryHeroProps) {
  // 每秒 tick。首帧用 setTimeout 异步触发，避免在 effect body 内同步 setState；
  // now 初始为 null（不在 SSR 渲染时间，规避 hydration mismatch）。
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    const first = setTimeout(tick, 0);
    const timer = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, []);

  // 纯派生：选锚点/下次 + 天时分秒。reduce 仅作用于少量数据，每秒重算开销可忽略。
  const stats = useMemo(
    () => (now ? computeAnniversaryStats(anniversaries, now) : null),
    [anniversaries, now],
  );

  const countdown = useMemo(
    () => (stats && now ? resolveCountdown(stats, now) : null),
    [stats, now],
  );

  // 里程碑：相伴天数命中 520/1314/整千整百时，标徽章 + 放一次粒子庆祝
  const milestone = useMemo(
    () => (countdown ? getMilestone(countdown.together.days) : null),
    [countdown],
  );

  // 庆祝只在「该天数当次」触发一次，避免每秒 tick 重复爆发
  const togetherBoxRef = useRef<HTMLDivElement>(null);
  const celebratedRef = useRef<number | null>(null);
  useEffect(() => {
    if (!milestone) return;
    if (celebratedRef.current === milestone.days) return;
    celebratedRef.current = milestone.days;

    const el = togetherBoxRef.current;
    if (!el) return;
    burstAt(el.getBoundingClientRect(), {
      colors: milestoneColors(milestone.tier),
      maxParticles: milestone.tier === "love" ? 180 : 120,
    });
  }, [milestone]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="relative mb-10 overflow-hidden rounded-2xl glass-surface neon-border border-neon-pink/25 px-6 py-8 text-center"
    >
      {/* 背景网格纹理 */}
      <div
        aria-hidden
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,45,149,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,45,149,0.06) 1px, transparent 1px)",
          backgroundSize: "26px 26px",
        }}
      />

      <div className="relative z-10">
        <div className="flex items-center justify-center gap-2 text-sm tracking-widest text-neon-pink/80">
          <motion.span
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
          >
            ❤
          </motion.span>
          <span>我们已相伴</span>
        </div>

        <div ref={togetherBoxRef} className="mt-4">
          {countdown ? (
            <CountdownUnits duration={countdown.together} accent="pink" size="lg" />
          ) : (
            <p className="text-sm text-gray-600">计算中…</p>
          )}
        </div>

        {/* 里程碑徽章 */}
        {milestone && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 18 }}
            className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-neon-pink/40 bg-neon-pink/10 px-3 py-1 text-xs text-neon-pink shadow-[0_0_14px_rgba(255,45,149,0.35)]"
          >
            <span>🎊</span>
            <span className="tracking-wide">今日里程碑 · {milestone.label}</span>
          </motion.div>
        )}

        {stats && !milestone && (
          <p className="mt-3 text-xs text-gray-500">自「{stats.anchorTitle}」起算</p>
        )}

        <div className="mx-auto my-5 h-px w-24 bg-gradient-to-r from-transparent via-neon-pink/40 to-transparent" />

        {stats && countdown ? (
          countdown.isToday ? (
            <p className="text-sm text-neon-pink">
              <span className="mr-1">{stats.nextIcon}</span>
              今天就是「{stats.nextTitle}」🎉
            </p>
          ) : (
            <div>
              <p className="mb-3 text-sm text-gray-300">
                <span className="mr-1">{stats.nextIcon}</span>
                距「{stats.nextTitle}」还有
              </p>
              <CountdownUnits duration={countdown.until} accent="purple" size="sm" />
            </div>
          )
        ) : (
          <p className="text-sm text-gray-600">计算中…</p>
        )}
      </div>
    </motion.div>
  );
}
