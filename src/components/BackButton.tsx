"use client";

import { useRouter } from "next/navigation";

interface BackButtonProps {
  href?: string;
  label?: string;
}

export default function BackButton({ href, label = "返回" }: BackButtonProps) {
  const router = useRouter();

  function handleClick() {
    if (href) {
      router.push(href);
    } else {
      router.back();
    }
  }

  return (
    <button
      onClick={handleClick}
      className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-neon-cyan transition-colors mb-6"
    >
      <span>←</span>
      <span>{label}</span>
    </button>
  );
}
