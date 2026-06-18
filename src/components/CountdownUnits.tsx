"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { type AnniversaryAccent } from "@/lib/anniversary";
import { type DurationParts } from "@/lib/utils";

type CountdownSize = "sm" | "lg";

interface CountdownUnitsProps {
  duration: DurationParts;
  accent?: AnniversaryAccent;
  size?: CountdownSize;
}

const accentClasses: Record<
  AnniversaryAccent,
  { box: string; num: string; glow: string; seam: string }
> = {
  cyan: {
    box: "border-neon-cyan/30 bg-neon-cyan/[0.05]",
    num: "text-neon-cyan",
    glow: "0 0 18px rgba(0,240,255,0.55)",
    seam: "bg-neon-cyan/30",
  },
  pink: {
    box: "border-neon-pink/30 bg-neon-pink/[0.05]",
    num: "neon-text-pink",
    glow: "0 0 18px rgba(255,45,149,0.55)",
    seam: "bg-neon-pink/30",
  },
  purple: {
    box: "border-neon-purple/30 bg-neon-purple/[0.05]",
    num: "text-neon-purple",
    glow: "0 0 18px rgba(168,85,247,0.55)",
    seam: "bg-neon-purple/30",
  },
};

const sizeClasses: Record<
  CountdownSize,
  { box: string; digit: string; num: string; label: string; gap: string }
> = {
  sm: {
    box: "min-w-[3rem] px-2 pb-1.5 pt-2",
    digit: "h-7",
    num: "text-xl sm:text-2xl",
    label: "text-[9px]",
    gap: "gap-1.5",
  },
  lg: {
    box: "min-w-[4.5rem] px-3 pb-2 pt-2.5",
    digit: "h-11",
    num: "text-3xl sm:text-4xl",
    label: "text-[10px]",
    gap: "gap-2.5",
  },
};

interface UnitDef {
  key: string;
  value: number;
  label: string;
}

/** 两位补零；天数可能多位，原样返回 */
function pad(value: number, min = 2): string {
  return String(value).padStart(min, "0");
}

interface FlipUnitProps {
  text: string;
  label: string;
  accent: AnniversaryAccent;
  size: CountdownSize;
  reduced: boolean;
}

/**
 * 单个翻牌数字格。值变化（text 变）触发 rotateX 翻页 + 一次边框光晕脉冲。
 * 因每位都翻牌：秒进位时分/时/天的值也会变 → 自然产生齿轮咬合的连动感。
 */
function FlipUnit({ text, label, accent, size, reduced }: FlipUnitProps) {
  const a = accentClasses[accent];
  const s = sizeClasses[size];

  return (
    <div
      className={`relative flex flex-col items-center justify-center rounded-xl border backdrop-blur-sm ${a.box} ${s.box}`}
    >
      {/* 光晕脉冲：每次 text 变化播放一次（reduced 时关闭） */}
      {!reduced && (
        <AnimatePresence>
          <motion.span
            key={text}
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-xl"
            initial={{ opacity: 0.7 }}
            animate={{ opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            style={{ boxShadow: a.glow }}
          />
        </AnimatePresence>
      )}

      {/* 数字翻牌区：固定高度，新旧数字绝对居中叠放翻转 */}
      <div
        className={`relative w-full overflow-hidden ${s.digit}`}
        style={{ perspective: 240 }}
      >
        <AnimatePresence initial={false}>
          <motion.span
            key={text}
            initial={reduced ? { opacity: 0 } : { rotateX: -90, opacity: 0 }}
            animate={reduced ? { opacity: 1 } : { rotateX: 0, opacity: 1 }}
            exit={reduced ? { opacity: 0 } : { rotateX: 90, opacity: 0 }}
            transition={{ duration: reduced ? 0.15 : 0.4, ease: "easeOut" }}
            className={`absolute inset-0 flex items-center justify-center font-bold tabular-nums leading-none ${a.num} ${s.num}`}
            style={{ transformOrigin: "center", backfaceVisibility: "hidden" }}
          >
            {text}
          </motion.span>
        </AnimatePresence>

        {/* 中缝高光线，强化翻牌质感 */}
        <span
          aria-hidden
          className={`absolute left-0 right-0 top-1/2 h-px -translate-y-1/2 ${a.seam} opacity-40`}
        />
      </div>

      <span className={`mt-1 tracking-widest text-gray-500 ${s.label}`}>
        {label}
      </span>
    </div>
  );
}

/**
 * 倒计时翻牌钟（天/时/分/秒）。Hero 与 Banner 共用。
 */
export default function CountdownUnits({
  duration,
  accent = "pink",
  size = "lg",
}: CountdownUnitsProps) {
  const reduced = useReducedMotion() ?? false;
  const s = sizeClasses[size];

  const units: UnitDef[] = [
    { key: "d", value: duration.days, label: "天" },
    { key: "h", value: duration.hours, label: "时" },
    { key: "m", value: duration.minutes, label: "分" },
    { key: "s", value: duration.seconds, label: "秒" },
  ];

  return (
    <div className={`flex items-stretch justify-center ${s.gap}`}>
      {units.map((unit) => (
        <FlipUnit
          key={unit.key}
          text={unit.key === "d" ? String(unit.value) : pad(unit.value)}
          label={unit.label}
          accent={accent}
          size={size}
          reduced={reduced}
        />
      ))}
    </div>
  );
}
