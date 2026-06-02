"use client";

import { useEffect, useState } from "react";

export default function ThemeToggle() {
  const [isLight, setIsLight] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("theme");
    setIsLight(stored === "light");
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (isLight) {
      root.classList.add("light");
      localStorage.setItem("theme", "light");
    } else {
      root.classList.remove("light");
      localStorage.setItem("theme", "dark");
    }
  }, [isLight]);

  return (
    <button
      onClick={() => setIsLight(!isLight)}
      className="ml-1 px-2 py-1 text-sm rounded-lg text-gray-400 hover:text-neon-cyan hover:bg-neon-cyan/5 transition-all duration-200"
      aria-label="切换主题"
    >
      {isLight ? "☀️" : "🌙"}
    </button>
  );
}
