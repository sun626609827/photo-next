"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import PhotoUploader from "@/components/PhotoUploader";

export default function AdminDashboard() {
  const router = useRouter();
  const [message, setMessage] = useState("");

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
  }

  function handleUploaded(title: string) {
    setMessage(`已上传：${title}`);
    setTimeout(() => setMessage(""), 3000);
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-neon-cyan">管理后台</h1>
        <button
          onClick={handleLogout}
          className="text-sm text-gray-500 hover:text-neon-pink transition-colors"
        >
          退出登录
        </button>
      </div>

      {message && (
        <div className="bg-neon-cyan/10 text-neon-cyan px-4 py-2 rounded-lg text-sm neon-border border-neon-cyan/20">
          {message}
        </div>
      )}

      <PhotoUploader onUploaded={handleUploaded} />
    </div>
  );
}
