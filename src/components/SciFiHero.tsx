"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import GlitchText from "@/components/GlitchText";

const SciFiScene = dynamic(() => import("@/components/SciFiScene"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center">
      <div className="w-10 h-10 rounded-full border-2 border-neon-cyan/20 border-t-neon-cyan animate-spin" />
    </div>
  ),
});

export default function SciFiHero() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <section className="relative w-full h-[80vh] min-h-[520px] max-h-[860px] overflow-hidden">
      {/* 3D scene */}
      <div className="absolute inset-0">
        <SciFiScene />
      </div>

      {/* radial vignette for text readability */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(10,10,15,0.5)_70%)] pointer-events-none" />

      {/* text overlay with backdrop */}
      <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
        {/* subtle text backdrop */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(10,10,15,0.3)_0%,transparent_60%)] pointer-events-none" />

        <div className={`relative transition-all duration-1000 ${mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}>
          <GlitchText
            text="我们的故事"
            className="text-5xl md:text-7xl font-bold tracking-wider mb-4"
          />
        </div>

        <p className={`text-base md:text-lg text-gray-400/80 max-w-md text-center leading-relaxed transition-all duration-1000 delay-200 ${mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}>
          在星辰与代码之间，记录属于我们的每一个瞬间
        </p>

        <div className={`mt-10 flex gap-4 transition-all duration-1000 delay-400 ${mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}>
          <a
            href="/albums"
            className="group relative px-7 py-3 rounded-full overflow-hidden transition-all duration-500"
          >
            {/* glow background */}
            <span className="absolute inset-0 rounded-full bg-neon-cyan/10 group-hover:bg-neon-cyan/20 transition-colors duration-300" />
            {/* border */}
            <span className="absolute inset-0 rounded-full border border-neon-cyan/30 group-hover:border-neon-cyan/60 transition-colors duration-300" />
            {/* outer glow */}
            <span className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 shadow-[0_0_18px_rgba(0,240,255,0.25)]" />
            <span className="relative z-10 text-neon-cyan text-sm font-medium tracking-wide">
              探索相册
            </span>
          </a>

          <a
            href="/trips"
            className="group relative px-7 py-3 rounded-full overflow-hidden transition-all duration-500"
          >
            <span className="absolute inset-0 rounded-full bg-neon-pink/10 group-hover:bg-neon-pink/20 transition-colors duration-300" />
            <span className="absolute inset-0 rounded-full border border-neon-pink/30 group-hover:border-neon-pink/60 transition-colors duration-300" />
            <span className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 shadow-[0_0_18px_rgba(255,45,149,0.25)]" />
            <span className="relative z-10 text-neon-pink text-sm font-medium tracking-wide">
              旅行足迹
            </span>
          </a>
        </div>
      </div>

      {/* bottom gradient fade into page content */}
      <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-[#0a0a0f] via-[#0a0a0f]/60 to-transparent pointer-events-none" />
    </section>
  );
}
