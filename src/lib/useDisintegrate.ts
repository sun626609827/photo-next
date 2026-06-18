"use client";

import { useCallback, useRef, useState } from "react";
import { burstAt, type BurstOptions } from "@/lib/particleBurst";

interface UseDisintegrateResult<T extends HTMLElement> {
  /** 绑定到将要消散的元素上 */
  ref: React.RefObject<T | null>;
  /** 爆散开始后为 true,消费方据此把真实元素隐藏(如 opacity-0) */
  bursting: boolean;
  /**
   * 触发消散:先测量元素位置 → 隐藏真实元素 → 播放粒子 → 结束后调用 onDone。
   * 若元素不可用或处于无障碍降级,会直接走 onDone,保证业务流程不被卡住。
   */
  disintegrate: (onDone?: () => void, options?: BurstOptions) => void;
}

/**
 * 把"粒子消散 + 时序控制"封装成可复用 hook。
 * 适用于:网格内卡片原地消散、详情页主体消散后跳转等场景。
 */
export function useDisintegrate<T extends HTMLElement = HTMLDivElement>(): UseDisintegrateResult<T> {
  const ref = useRef<T | null>(null);
  const [bursting, setBursting] = useState(false);

  const disintegrate = useCallback((onDone?: () => void, options?: BurstOptions) => {
    const el = ref.current;
    if (!el) {
      onDone?.();
      return;
    }

    const rect = el.getBoundingClientRect();
    // 元素已不可见(0 尺寸)时不强行播放,直接完成
    if (rect.width === 0 || rect.height === 0) {
      onDone?.();
      return;
    }

    setBursting(true);
    burstAt(rect, {
      ...options,
      onComplete: () => {
        options?.onComplete?.();
        onDone?.();
      },
    });
  }, []);

  return { ref, bursting, disintegrate };
}
