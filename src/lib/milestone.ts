// 相伴天数的「里程碑」判定。
// 命中经典情侣数（520/1314…）或整千/整百时，前台触发一次庆祝特效并标徽章。

/** 里程碑等级，用于决定庆祝强度（情侣数最隆重，整百最朴素） */
export type MilestoneTier = "love" | "thousand" | "hundred";

export interface Milestone {
  /** 命中的天数本身 */
  days: number;
  /** 展示文案，如「520 天 · 我爱你」 */
  label: string;
  tier: MilestoneTier;
}

/** 经典情侣数 → 寓意。优先级高于整千/整百。 */
const LOVE_NUMBERS: ReadonlyArray<{ value: number; meaning: string }> = [
  { value: 520, meaning: "我爱你" },
  { value: 521, meaning: "我愿意" },
  { value: 1314, meaning: "一生一世" },
  { value: 999, meaning: "长长久久" },
  { value: 888, meaning: "发发发" },
  { value: 666, meaning: "顺顺利利" },
  { value: 1000, meaning: "千日之约" },
  { value: 2000, meaning: "两千日" },
  { value: 3344, meaning: "生生世世" },
  { value: 5200, meaning: "我爱你·千日" },
  { value: 7758, meaning: "亲亲我吧" },
];

/**
 * 判定某个相伴天数是否为里程碑。命中返回 Milestone，否则返回 null。
 * 优先级：经典情侣数 > 整千 > 整百。0 天不算里程碑。
 */
export function getMilestone(days: number): Milestone | null {
  if (!Number.isFinite(days) || days <= 0) return null;

  const love = LOVE_NUMBERS.find((n) => n.value === days);
  if (love) {
    return { days, label: `${days} 天 · ${love.meaning}`, tier: "love" };
  }

  if (days % 1000 === 0) {
    return { days, label: `相伴 ${days} 天`, tier: "thousand" };
  }

  if (days % 100 === 0) {
    return { days, label: `相伴 ${days} 天`, tier: "hundred" };
  }

  return null;
}

/** 里程碑庆祝的粒子配色（沿用霓虹三色，情侣数更暖、整百更冷） */
export function milestoneColors(tier: MilestoneTier): string[] {
  switch (tier) {
    case "love":
      return ["#ff2d95", "#ff6ec7", "#a855f7", "#00f0ff"];
    case "thousand":
      return ["#00f0ff", "#a855f7", "#ff2d95"];
    case "hundred":
      return ["#00f0ff", "#a855f7"];
  }
}
