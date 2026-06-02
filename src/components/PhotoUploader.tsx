"use client";

import { useState, useRef } from "react";
import Image from "next/image";

interface PhotoUploaderProps {
  onUploaded?: (title: string) => void;
}

export default function PhotoUploader({ onUploaded }: PhotoUploaderProps) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (f) {
      setFile(f);
      setPreview(URL.createObjectURL(f));
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file || !title.trim()) return;

    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("title", title.trim());
    if (description.trim()) formData.append("description", description.trim());

    const res = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });

    if (res.ok) {
      setFile(null);
      setPreview(null);
      setTitle("");
      setDescription("");
      if (fileRef.current) fileRef.current.value = "";
      onUploaded?.(title.trim());
    }
    setUploading(false);
  }

  return (
    <div className="glass-surface neon-border rounded-2xl p-6">
      <h2 className="text-lg font-semibold text-gray-300 mb-4">上传照片</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div
          onClick={() => fileRef.current?.click()}
          className="border-2 border-dashed border-neon-cyan/20 rounded-xl p-8 text-center cursor-pointer hover:border-neon-cyan/50 transition-colors"
        >
          {preview ? (
            <div className="relative w-full aspect-[4/3]">
              <Image
                src={preview}
                alt="预览"
                fill
                className="object-contain"
              />
            </div>
          ) : (
            <div className="text-gray-500">
              <div className="text-3xl mb-2">📷</div>
              <p>点击选择照片</p>
            </div>
          )}
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="照片标题"
          className="w-full px-4 py-2 bg-transparent border border-neon-cyan/20 rounded-lg focus:outline-none focus:border-neon-cyan/50 text-gray-200 placeholder-gray-600 transition-colors"
        />

        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="描述（可选）"
          className="w-full px-4 py-2 bg-transparent border border-neon-cyan/20 rounded-lg focus:outline-none focus:border-neon-cyan/50 text-gray-200 placeholder-gray-600 transition-colors"
        />

        <button
          type="submit"
          disabled={!file || !title.trim() || uploading}
          className="w-full py-2 rounded-lg bg-neon-cyan/10 text-neon-cyan border border-neon-cyan/30 hover:bg-neon-cyan/20 transition-all duration-200 disabled:opacity-50"
        >
          {uploading ? "上传中..." : "上传"}
        </button>
      </form>
    </div>
  );
}
