"use client";

import { useEffect, useRef } from "react";

interface GlitchTextProps {
  text: string;
  className?: string;
}

export default function GlitchText({ text, className = "" }: GlitchTextProps) {
  const spanRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = spanRef.current;
    if (!el) return;

    let timeout: ReturnType<typeof setTimeout>;

    const glitch = () => {
      el.setAttribute("data-text", text);

      // random glitch intensity: 0 (none) to 3 (heavy)
      const intensity = Math.random();
      if (intensity > 0.97) {
        // heavy glitch
        const x = (Math.random() - 0.5) * 8;
        const y = (Math.random() - 0.5) * 4;
        el.style.transform = `translate(${x}px, ${y}px)`;
        el.style.textShadow = `
              ${(Math.random() - 0.5) * 6}px ${(Math.random() - 0.5) * 6}px rgba(255,45,149,0.7),
              ${(Math.random() - 0.5) * 6}px ${(Math.random() - 0.5) * 6}px rgba(0,240,255,0.7)
            `;
        el.style.opacity = "0.8";
        setTimeout(() => {
          el.style.transform = "translate(0, 0)";
          el.style.textShadow = "";
          el.style.opacity = "1";
        }, 80 + Math.random() * 100);
      } else if (intensity > 0.94) {
        // light glitch
        el.style.opacity = "0.85";
        setTimeout(() => {
          el.style.opacity = "1";
        }, 40 + Math.random() * 60);
      }

      timeout = setTimeout(glitch, 200 + Math.random() * 1500);
    };

    timeout = setTimeout(glitch, 500);

    return () => clearTimeout(timeout);
  }, [text]);

  return (
    <span
      ref={spanRef}
      data-text={text}
      className={`neon-text-cyan relative inline-block transition-transform ${className}`}
      style={{ willChange: "transform, opacity, text-shadow" }}
    >
      {text}
    </span>
  );
}
