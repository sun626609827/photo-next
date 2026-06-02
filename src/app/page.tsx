"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useMotionValue, useSpring, useTransform, useMotionTemplate } from "framer-motion";
import SciFiHero from "@/components/SciFiHero";

const navCards = [
  {
    title: "相册",
    desc: "珍藏每一张有故事的照片",
    href: "/albums",
    emoji: "📷",
    accent: "cyan",
  },
  {
    title: "行程",
    desc: "一起走过的每一个地方",
    href: "/trips",
    emoji: "✈️",
    accent: "pink",
  },
  {
    title: "纪念日",
    desc: "铭记属于我们的重要日子",
    href: "/anniversaries",
    emoji: "💕",
    accent: "purple",
  },
] as const;

const accentConfig = {
  cyan: {
    text: "text-neon-cyan",
    border: "border-neon-cyan/15 hover:border-neon-cyan/40",
    shadow: "hover:shadow-[0_0_30px_rgba(0,240,255,0.1)]",
    glow: "bg-neon-cyan/8 group-hover:bg-neon-cyan/15",
    dot: "bg-neon-cyan shadow-[0_0_8px_rgba(0,240,255,0.6)]",
    glare: "rgba(0,240,255,0.08)",
  },
  pink: {
    text: "text-neon-pink",
    border: "border-neon-pink/15 hover:border-neon-pink/40",
    shadow: "hover:shadow-[0_0_30px_rgba(255,45,149,0.1)]",
    glow: "bg-neon-pink/8 group-hover:bg-neon-pink/15",
    dot: "bg-neon-pink shadow-[0_0_8px_rgba(255,45,149,0.6)]",
    glare: "rgba(255,45,149,0.08)",
  },
  purple: {
    text: "text-neon-purple",
    border: "border-neon-purple/15 hover:border-neon-purple/40",
    shadow: "hover:shadow-[0_0_30px_rgba(168,85,247,0.1)]",
    glow: "bg-neon-purple/8 group-hover:bg-neon-purple/15",
    dot: "bg-neon-purple shadow-[0_0_8px_rgba(168,85,247,0.6)]",
    glare: "rgba(168,85,247,0.08)",
  },
};

function TiltCard({
  href,
  accent,
  title,
  desc,
  emoji,
}: {
  href: string;
  accent: "cyan" | "pink" | "purple";
  title: string;
  desc: string;
  emoji: string;
}) {
  const ref = useRef<HTMLAnchorElement>(null);
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);
  const springX = useSpring(mouseX, { stiffness: 250, damping: 28 });
  const springY = useSpring(mouseY, { stiffness: 250, damping: 28 });
  const rotateX = useTransform(springY, [0, 1], [6, -6]);
  const rotateY = useTransform(springX, [0, 1], [-6, 6]);
  const glareX = useTransform(springX, [0, 1], ["0%", "100%"]);
  const glareY = useTransform(springY, [0, 1], ["0%", "100%"]);
  const config = accentConfig[accent];
  const glareBg = useMotionTemplate`radial-gradient(circle at ${glareX} ${glareY}, ${config.glare} 0%, transparent 55%)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    mouseX.set((e.clientX - rect.left) / rect.width);
    mouseY.set((e.clientY - rect.top) / rect.height);
  };

  return (
    <motion.div style={{ perspective: 800 }} className="relative">
      <motion.div style={{ rotateX, rotateY }}>
        <Link
          ref={ref}
          href={href}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => { mouseX.set(0.5); mouseY.set(0.5); }}
          className={`group relative flex flex-col items-center glass-surface neon-border ${config.border} ${config.shadow} rounded-2xl p-8 text-center transition-all duration-500`}
        >
          <motion.div
            className="absolute inset-0 rounded-2xl pointer-events-none z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-400"
            style={{ background: glareBg }}
          />
          <div className="relative z-0">
            <div className={`w-14 h-14 mx-auto mb-4 rounded-xl ${config.glow} flex items-center justify-center text-3xl transition-all duration-300 group-hover:scale-110`}>
              {emoji}
            </div>
            <div className="flex items-center justify-center gap-2 mb-1.5">
              <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
              <h2 className={`text-lg font-semibold ${config.text}`}>{title}</h2>
            </div>
            <p className="text-sm text-gray-500">{desc}</p>
          </div>
        </Link>
      </motion.div>
    </motion.div>
  );
}

export default function Home() {
  return (
    <div>
      <SciFiHero />

      {/* 导航卡片区 */}
      <section className="max-w-5xl mx-auto px-4 pb-20 -mt-20 relative z-20">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {navCards.map(({ href, emoji, accent, title, desc }) => (
            <TiltCard key={href} href={href} accent={accent} title={title} desc={desc} emoji={emoji} />
          ))}
        </div>
      </section>

      <section className="text-center pb-20">
        <p className="text-gray-600/60 text-sm tracking-[0.2em]">
          每一天都值得被记录 · 每一刻都值得被珍藏
        </p>
      </section>
    </div>
  );
}
