"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";

interface PhotoCardProps {
  id: string;
  title: string;
  url: string;
  thumbnail?: string;
  location?: string;
  takenAt?: string;
  onClick?: () => void;
}

export default function PhotoCard({
  title,
  url,
  thumbnail,
  location,
  takenAt,
  onClick,
}: PhotoCardProps) {
  const [loaded, setLoaded] = useState(false);

  return (
    <motion.div
      whileHover={{ scale: 1.03, y: -2 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className="relative rounded-xl overflow-hidden bg-gray-900 cursor-pointer aspect-[4/3] group neon-border border-neon-cyan/15 hover:border-neon-cyan/40 hover:shadow-[0_0_20px_rgba(0,240,255,0.1)] transition-all duration-300"
      onClick={onClick}
    >
      {thumbnail && !loaded && (
        <Image
          src={thumbnail}
          alt=""
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover blur-sm scale-110"
        />
      )}
      <Image
        src={url}
        alt={title}
        fill
        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
        className={`object-cover transition-opacity duration-300 ${loaded ? "opacity-100" : "opacity-0"}`}
        onLoad={() => setLoaded(true)}
      />
      {/* hover info overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <div className="absolute bottom-0 left-0 right-0 p-3">
          <h3 className="text-white text-sm font-medium truncate">{title}</h3>
          {(location || takenAt) && (
            <p className="text-white/70 text-xs mt-0.5">
              {[location, takenAt].filter(Boolean).join(" · ")}
            </p>
          )}
        </div>
      </div>
      {/* neon corner accent */}
      <div className="absolute top-0 right-0 w-12 h-12 bg-gradient-to-bl from-neon-cyan/10 to-transparent pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
    </motion.div>
  );
}
