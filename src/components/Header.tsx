"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import ThemeToggle from "@/components/ThemeToggle";

const navItems = [
  { href: "/", label: "首页", icon: "🏠" },
  { href: "/albums", label: "相册", icon: "📷" },
  { href: "/trips", label: "行程", icon: "✈️" },
  { href: "/anniversaries", label: "纪念日", icon: "💕" },
];

export default function Header() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 glass-surface border-b border-neon-cyan/[0.07]">
      <div className="max-w-5xl mx-auto flex items-center justify-between px-5 h-14">
        <Link
          href="/"
          className="relative text-lg font-bold tracking-[0.15em] neon-text-cyan select-none"
        >
          <span className="relative z-10">Our Story</span>
        </Link>

        <nav className="flex items-center gap-0.5">
          {navItems.map(({ href, label, icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`relative px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  active
                    ? "text-neon-cyan"
                    : "text-gray-500 hover:text-gray-300"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute inset-0 rounded-lg bg-neon-cyan/8 border border-neon-cyan/15"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                <span className="relative z-10">
                  <span className="mr-1.5 text-xs">{icon}</span>
                  {label}
                </span>
              </Link>
            );
          })}
          <div className="ml-1 pl-1 border-l border-neon-cyan/10">
            <ThemeToggle />
          </div>
        </nav>
      </div>
    </header>
  );
}
