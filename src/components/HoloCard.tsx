"use client";

import { useRef, type ReactNode } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useMotionTemplate,
} from "framer-motion";

interface HoloCardProps {
  children: ReactNode;
  className?: string;
  accent?: "cyan" | "pink" | "purple";
  onClick?: () => void;
}

const accentColorValues: Record<string, string> = {
  cyan: "rgba(0,240,255,0.12)",
  pink: "rgba(255,45,149,0.12)",
  purple: "rgba(168,85,247,0.12)",
};

const accentBorders: Record<string, string> = {
  cyan: "border-neon-cyan/20 hover:border-neon-cyan/40",
  pink: "border-neon-pink/20 hover:border-neon-pink/40",
  purple: "border-neon-purple/20 hover:border-neon-purple/40",
};

export default function HoloCard({
  children,
  className = "",
  accent = "cyan",
  onClick,
}: HoloCardProps) {
  const ref = useRef<HTMLDivElement>(null);

  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const springX = useSpring(mouseX, { stiffness: 300, damping: 30 });
  const springY = useSpring(mouseY, { stiffness: 300, damping: 30 });

  const rotateX = useTransform(springY, [0, 1], [8, -8]);
  const rotateY = useTransform(springX, [0, 1], [-8, 8]);

  const glareX = useTransform(springX, [0, 1], ["0%", "100%"]);
  const glareY = useTransform(springY, [0, 1], ["0%", "100%"]);

  const color = accentColorValues[accent];
  const glareBg = useMotionTemplate`radial-gradient(circle at ${glareX} ${glareY}, ${color} 0%, transparent 60%)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    mouseX.set(x);
    mouseY.set(y);
  };

  const handleMouseLeave = () => {
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
      className={`relative glass-surface neon-border ${accentBorders[accent]} rounded-2xl overflow-hidden cursor-pointer group ${className}`}
    >
      <motion.div
        className="absolute inset-0 pointer-events-none z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{ background: glareBg }}
      />
      <div className="relative z-0">{children}</div>
    </motion.div>
  );
}
