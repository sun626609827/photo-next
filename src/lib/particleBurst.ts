/**
 * 命令式粒子消散引擎(纯 Canvas,无第三方依赖)。
 *
 * 给定一个屏幕矩形区域,在一张全屏 fixed canvas 上让一片霓虹粒子从该区域
 * 升腾、轻柔向上飘散、缓缓淡出——像元素"化作光尘"消融。
 * 动画结束后自动移除 canvas 并触发回调。
 *
 * 性能与观感要点:
 * - 每个粒子有固定的初始 alpha 与缓动淡出曲线,不在帧内用随机数抖动透明度(消除闪烁)。
 * - 用 globalCompositeOperation = "lighter" + 径向渐变光点表现辉光,
 *   避免逐粒子 shadowBlur(canvas 最昂贵操作之一)带来的掉帧。
 * - 尊重 prefers-reduced-motion:开启时跳过动画,直接触发完成回调。
 */

// 项目既有的霓虹三色(见 ParticleBackground.tsx)
const NEON_COLORS = ["#00f0ff", "#ff2d95", "#a855f7"] as const;

export interface BurstOptions {
  /** 粒子颜色池,默认霓虹三色 */
  colors?: readonly string[];
  /** 粒子数量上限(实际数量会按区域面积适配并受此上限约束),默认 160 */
  maxParticles?: number;
  /** 动画时长(毫秒),默认 1100 */
  duration?: number;
  /** 动画结束(或被降级跳过)后的回调 */
  onComplete?: () => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  /** rgb 字符串,如 "0,240,255",便于按 alpha 组装 rgba */
  rgb: string;
  /** 该粒子的基础不透明度(0.5~1),全程稳定不抖动 */
  baseAlpha: number;
  /** 生命周期错峰:0~0.25,使粒子不在同一刻开始淡出,过渡更自然 */
  fadeDelay: number;
  /** 轻微正弦横向摆动的相位与幅度,营造飘动感 */
  swayPhase: number;
  swayAmp: number;
}

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** easeOutCubic:收尾平滑 */
function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

const HEX_RGB_CACHE = new Map<string, string>();

/** 把 "#00f0ff" 转成 "0,240,255";非 hex 原样返回(已是 rgb 数值串时直接用) */
function toRgb(color: string): string {
  const cached = HEX_RGB_CACHE.get(color);
  if (cached) return cached;
  let rgb = color;
  const hex = color.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{6}$/.test(hex)) {
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    rgb = `${r},${g},${b}`;
  }
  HEX_RGB_CACHE.set(color, rgb);
  return rgb;
}

/**
 * 在指定屏幕矩形处播放一次粒子消散。
 * @param rect 目标区域(视口坐标,通常来自 element.getBoundingClientRect())
 */
export function burstAt(
  rect: DOMRect | { left: number; top: number; width: number; height: number },
  options: BurstOptions = {}
): void {
  const { colors = NEON_COLORS, maxParticles = 160, duration = 1100, onComplete } = options;

  // SSR 或无障碍降级:不播放动画,直接完成
  if (typeof window === "undefined" || typeof document === "undefined" || prefersReducedMotion()) {
    onComplete?.();
    return;
  }

  const dpr = window.devicePixelRatio || 1;
  const canvas = document.createElement("canvas");
  canvas.style.position = "fixed";
  canvas.style.inset = "0";
  canvas.style.width = "100vw";
  canvas.style.height = "100vh";
  canvas.style.pointerEvents = "none";
  canvas.style.zIndex = "9999";
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    onComplete?.();
    return;
  }
  ctx.scale(dpr, dpr);
  document.body.appendChild(canvas);

  // 粒子数量按区域面积适配:小卡片少、大区域多,但不超过上限
  const area = Math.max(1, rect.width * rect.height);
  const count = Math.min(maxParticles, Math.max(40, Math.round(area / 800)));

  const rgbPool = colors.map(toRgb);

  const particles: Particle[] = [];
  for (let i = 0; i < count; i++) {
    // 在目标矩形内均匀撒点作为起始位置
    const px = rect.left + Math.random() * rect.width;
    const py = rect.top + Math.random() * rect.height;
    particles.push({
      x: px,
      y: py,
      // 横向轻微扩散、纵向以"上飘"为主(负 vy),整体优雅升腾
      vx: (Math.random() - 0.5) * 1.1,
      vy: -0.4 - Math.random() * 1.3,
      size: 1.6 + Math.random() * 3.2,
      rgb: rgbPool[Math.floor(Math.random() * rgbPool.length)],
      baseAlpha: 0.5 + Math.random() * 0.5,
      fadeDelay: Math.random() * 0.25,
      swayPhase: Math.random() * Math.PI * 2,
      swayAmp: 0.3 + Math.random() * 0.8,
    });
  }

  const friction = 0.94; // 较强阻尼:初速很快被柔化,呈"飘"而非"冲"
  let start: number | null = null;
  let rafId = 0;

  function frame(now: number) {
    if (start === null) start = now;
    const elapsed = now - start;
    const progress = Math.min(1, elapsed / duration);

    ctx!.clearRect(0, 0, window.innerWidth, window.innerHeight);
    // 叠加合成:粒子重叠处更亮,辉光自然
    ctx!.globalCompositeOperation = "lighter";

    for (const p of particles) {
      p.vx *= friction;
      p.vy = p.vy * friction - 0.012; // 持续极轻上浮
      p.x += p.vx + Math.sin(now / 320 + p.swayPhase) * p.swayAmp * 0.12;
      p.y += p.vy;

      // 每个粒子按自身错峰的进度做 easeOutCubic 淡出,全程不抖动
      const local = Math.min(1, Math.max(0, (progress - p.fadeDelay) / (1 - p.fadeDelay)));
      const alpha = p.baseAlpha * (1 - easeOutCubic(local));
      if (alpha <= 0.01) continue;

      const s = p.size * (1 - progress * 0.45); // 缓缓缩小
      // 径向渐变光点:中心亮、边缘透明,替代昂贵的 shadowBlur
      const grad = ctx!.createRadialGradient(p.x, p.y, 0, p.x, p.y, s * 2.2);
      grad.addColorStop(0, `rgba(${p.rgb},${alpha})`);
      grad.addColorStop(0.4, `rgba(${p.rgb},${alpha * 0.55})`);
      grad.addColorStop(1, `rgba(${p.rgb},0)`);
      ctx!.fillStyle = grad;
      ctx!.beginPath();
      ctx!.arc(p.x, p.y, s * 2.2, 0, Math.PI * 2);
      ctx!.fill();
    }

    if (progress < 1) {
      rafId = window.requestAnimationFrame(frame);
    } else {
      window.cancelAnimationFrame(rafId);
      ctx!.globalCompositeOperation = "source-over";
      canvas.remove();
      onComplete?.();
    }
  }

  rafId = window.requestAnimationFrame(frame);
}
