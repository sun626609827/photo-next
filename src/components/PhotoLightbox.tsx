"use client";

import { useCallback, useEffect } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import type { GalleryPhoto } from "@/components/AlbumGallery";

interface PhotoLightboxProps {
  photos: GalleryPhoto[];
  index: number | null;
  onClose: () => void;
  onNavigate: (index: number) => void;
}

export default function PhotoLightbox({ photos, index, onClose, onNavigate }: PhotoLightboxProps) {
  const isOpen = index !== null;
  const photo = isOpen ? photos[index] : null;

  const goPrev = useCallback(() => {
    if (index === null) return;
    onNavigate((index - 1 + photos.length) % photos.length);
  }, [index, photos.length, onNavigate]);

  const goNext = useCallback(() => {
    if (index === null) return;
    onNavigate((index + 1) % photos.length);
  }, [index, photos.length, onNavigate]);

  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = "hidden";

    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") goPrev();
      else if (e.key === "ArrowRight") goNext();
    }

    window.addEventListener("keydown", handleKey);
    return () => {
      window.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose, goPrev, goNext]);

  return (
    <AnimatePresence>
      {photo && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <div className="absolute inset-0 bg-black/90 backdrop-blur-sm" onClick={onClose} />

          {/* 扫描线纹理 */}
          <div
            aria-hidden
            className="absolute inset-0 pointer-events-none opacity-40"
            style={{
              backgroundImage:
                "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,240,255,0.03) 2px, rgba(0,240,255,0.03) 4px)",
            }}
          />

          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-black/50 border border-neon-cyan/30 text-white/80 hover:text-neon-cyan hover:border-neon-cyan/60 transition-colors flex items-center justify-center"
            aria-label="关闭"
          >
            ✕
          </button>

          {photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={goPrev}
                className="absolute left-3 sm:left-6 z-20 w-11 h-11 rounded-full bg-black/50 border border-neon-cyan/30 text-white/80 hover:text-neon-cyan hover:border-neon-cyan/60 transition-colors flex items-center justify-center text-xl"
                aria-label="上一张"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={goNext}
                className="absolute right-3 sm:right-6 z-20 w-11 h-11 rounded-full bg-black/50 border border-neon-cyan/30 text-white/80 hover:text-neon-cyan hover:border-neon-cyan/60 transition-colors flex items-center justify-center text-xl"
                aria-label="下一张"
              >
                ›
              </button>
            </>
          )}

          <AnimatePresence mode="wait">
            <motion.div
              key={photo.id}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="relative z-10 max-w-[90vw] max-h-[82vh] rounded-xl overflow-hidden neon-border border-neon-cyan/30 shadow-[0_0_40px_rgba(0,240,255,0.15)]"
            >
              <Image
                src={photo.url}
                alt={photo.title}
                width={1600}
                height={1200}
                sizes="90vw"
                className="object-contain w-auto h-auto max-w-[90vw] max-h-[82vh]"
              />
            </motion.div>
          </AnimatePresence>

          <div className="absolute bottom-5 left-0 right-0 z-20 text-center px-4">
            <p className="text-white text-sm font-medium">{photo.title}</p>
            <p className="text-neon-cyan/70 text-xs mt-1 font-mono tracking-wider">
              {(index ?? 0) + 1} / {photos.length}
              {photo.location ? ` · ${photo.location}` : ""}
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
