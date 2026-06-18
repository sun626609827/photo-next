"use client";

import { useState } from "react";
import { motion, type Variants } from "framer-motion";
import PhotoCard from "@/components/PhotoCard";
import PhotoLightbox from "@/components/PhotoLightbox";

export interface GalleryPhoto {
  id: string;
  title: string;
  url: string;
  thumbnail: string | null;
  location: string | null;
}

interface AlbumGalleryProps {
  photos: GalleryPhoto[];
}

const container: Variants = {
  animate: { transition: { staggerChildren: 0.06 } },
};

const item: Variants = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
};

export default function AlbumGallery({ photos }: AlbumGalleryProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  return (
    <>
      <motion.div
        variants={container}
        initial="initial"
        animate="animate"
        className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4"
      >
        {photos.map((photo, index) => (
          <motion.div key={photo.id} variants={item}>
            <PhotoCard
              id={photo.id}
              title={photo.title}
              url={photo.url}
              thumbnail={photo.thumbnail ?? undefined}
              location={photo.location ?? undefined}
              onClick={() => setActiveIndex(index)}
            />
          </motion.div>
        ))}
      </motion.div>

      <PhotoLightbox
        photos={photos}
        index={activeIndex}
        onClose={() => setActiveIndex(null)}
        onNavigate={setActiveIndex}
      />
    </>
  );
}
