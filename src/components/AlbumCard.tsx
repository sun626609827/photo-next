"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import HoloCard from "@/components/HoloCard";
import type { AlbumSummary } from "@/components/AlbumsView";

interface AlbumCardProps {
  album: AlbumSummary;
}

export default function AlbumCard({ album }: AlbumCardProps) {
  const router = useRouter();

  return (
    <HoloCard accent="cyan" onClick={() => router.push(`/albums/${album.id}`)}>
      <div className="relative aspect-[4/5]">
        {album.coverUrl ? (
          <Image
            src={album.coverUrl}
            alt={album.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-900/60 text-3xl opacity-40">
            📷
          </div>
        )}

        {/* 渐变压暗，保证文字可读 */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />

        {/* 霓虹角标 */}
        <span className="absolute top-0 left-0 w-5 h-5 border-t border-l border-neon-cyan/50 rounded-tl-md" />
        <span className="absolute bottom-0 right-0 w-5 h-5 border-b border-r border-neon-cyan/50 rounded-br-md" />

        {/* 发光计数 chip */}
        <div className="absolute top-2 right-2 px-2 py-0.5 rounded-full text-[10px] font-mono tracking-wider text-neon-cyan bg-black/40 backdrop-blur-sm border border-neon-cyan/30 shadow-[0_0_10px_rgba(0,240,255,0.25)]">
          {album.photoCount} 张
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-3">
          <h3 className="text-sm font-medium text-white truncate">{album.name}</h3>
          {album.location && (
            <p className="text-[11px] text-neon-cyan/70 mt-0.5 truncate">
              ◇ {album.location}
            </p>
          )}
        </div>
      </div>
    </HoloCard>
  );
}
