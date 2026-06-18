// 纪念日共享类型与预设分类体系。
// 前台页面 / 卡片 / 表单弹窗共用，避免类型与配色重复定义。

import {
  type DurationParts,
  daysUntilNextAnniversary,
  getDuration,
  getNextAnniversaryDate,
} from "@/lib/utils";

/** HoloCard / SectionTitle 已支持的霓虹强调色 */
export type AnniversaryAccent = "cyan" | "pink" | "purple";

/** 由 Server Component 序列化后传给客户端组件的纪念日数据结构 */
export interface AnniversaryDTO {
  id: string;
  title: string;
  /** ISO 字符串（Date 不能直接跨 Server/Client 边界） */
  date: string;
  description: string | null;
  type: string;
  icon: string | null;
}

/** 单个分类的元信息 */
export interface AnniversaryTypeMeta {
  type: string;
  label: string;
  /** 用户未自定义 icon 时的默认图标 */
  defaultIcon: string;
  accent: AnniversaryAccent;
}

/** 预设固定分类。覆盖现有 seed 中的 love / first_meet，其余值回退到 other。 */
export const ANNIVERSARY_TYPES: AnniversaryTypeMeta[] = [
  { type: "love", label: "恋爱", defaultIcon: "💕", accent: "pink" },
  { type: "marriage", label: "结婚", defaultIcon: "💍", accent: "purple" },
  { type: "birthday", label: "生日", defaultIcon: "🎂", accent: "cyan" },
  { type: "first_meet", label: "初遇", defaultIcon: "💫", accent: "cyan" },
  { type: "other", label: "其他", defaultIcon: "✨", accent: "purple" },
];

const FALLBACK_TYPE: AnniversaryTypeMeta = ANNIVERSARY_TYPES[ANNIVERSARY_TYPES.length - 1];

/** 按 type 取分类元信息，未知 type 回退到 other（永不返回 undefined） */
export function getTypeMeta(type: string): AnniversaryTypeMeta {
  return ANNIVERSARY_TYPES.find((t) => t.type === type) ?? FALLBACK_TYPE;
}

/** 取某纪念日的展示图标：优先用户自定义 icon，否则用分类默认图标 */
export function resolveIcon(anniversary: Pick<AnniversaryDTO, "icon" | "type">): string {
  const custom = anniversary.icon?.trim();
  return custom && custom.length > 0 ? custom : getTypeMeta(anniversary.type).defaultIcon;
}

/**
 * 由一组纪念日派生出的"选择结果"（首页 Banner 与详情页 Hero 共用）。
 * 只含与时间无关的选择结论 + 关键时间戳；具体的天时分秒由 resolveCountdown 每秒派生，
 * 这样选锚点 / 选下次的 reduce 只需随数据变化跑一次，跳秒只做轻量计算。
 */
export interface AnniversaryStats {
  anchorTitle: string;
  /** 锚点（最早一条）的原始时间戳，用于"已相伴"精确计时 */
  anchorTime: number;
  /** 最近的下一个周年那一条 */
  nextTitle: string;
  nextIcon: string;
  /** 下一个周年的目标时间戳（当天 00:00），用于"距下次"精确计时 */
  nextTime: number;
}

/** 每秒派生的倒计时显示数据 */
export interface AnniversaryCountdown {
  together: DurationParts;
  until: DurationParts;
  /** 下一个周年是否就是今天（剩余不足 1 天） */
  isToday: boolean;
}

/**
 * 选出"最早的锚点"与"最近的下一个周年"，并记录其时间戳。纯函数，依赖外部传入的 now，
 * 以便调用方在 useEffect 中按客户端时区计算，规避 hydration mismatch。入参为空时返回 null。
 */
export function computeAnniversaryStats(
  anniversaries: AnniversaryDTO[],
  now: Date,
): AnniversaryStats | null {
  if (anniversaries.length === 0) return null;

  // 锚点：日期最早的一条
  const anchor = anniversaries.reduce((earliest, cur) =>
    new Date(cur.date).getTime() < new Date(earliest.date).getTime() ? cur : earliest,
  );

  // 下一个周年：剩余天数最少的一条
  const next = anniversaries.reduce((soonest, cur) =>
    daysUntilNextAnniversary(cur.date, now) < daysUntilNextAnniversary(soonest.date, now)
      ? cur
      : soonest,
  );

  return {
    anchorTitle: anchor.title,
    anchorTime: new Date(anchor.date).getTime(),
    nextTitle: next.title,
    nextIcon: resolveIcon(next),
    nextTime: getNextAnniversaryDate(next.date, now).getTime(),
  };
}

/** 由 stats + 当前时刻派生天时分秒（每秒调用一次）。 */
export function resolveCountdown(stats: AnniversaryStats, now: Date): AnniversaryCountdown {
  return {
    together: getDuration(stats.anchorTime, now),
    until: getDuration(stats.nextTime, now),
    isToday: now.getTime() >= stats.nextTime,
  };
}
