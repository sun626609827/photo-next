"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, type Variants } from "framer-motion";
import TripCard from "@/components/TripCard";
import TripUploadDialog from "@/components/TripUploadDialog";

export interface TripSummary {
  id: string;
  title: string;
  description: string | null;
  location: string;
  coverUrl: string | null;
  startDate: string;
  endDate: string;
  photoCount: number;
}

interface TripsViewProps {
  trips: TripSummary[];
}

const container: Variants = {
  animate: { transition: { staggerChildren: 0.08 } },
};

const item: Variants = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
};

export default function TripsView({ trips }: TripsViewProps) {
  const router = useRouter();
  const [dialogOpen, setDialogOpen] = useState(false);

  function handleCreated() {
    setDialogOpen(false);
    router.refresh();
  }

  return (
    <>
      <motion.div
        variants={container}
        initial="initial"
        animate="animate"
        className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4"
      >
        <motion.button
          type="button"
          variants={item}
          onClick={() => setDialogOpen(true)}
          whileHover={{ scale: 1.03, y: -2 }}
          whileTap={{ scale: 0.97 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
          className="group relative aspect-[4/5] rounded-2xl overflow-hidden flex flex-col items-center justify-center gap-3 border-2 border-dashed border-neon-pink/25 hover:border-neon-pink/60 bg-neon-pink/[0.02] hover:bg-neon-pink/[0.06] transition-colors duration-300"
        >
          <motion.div
            aria-hidden
            className="absolute inset-0 opacity-40 group-hover:opacity-70 transition-opacity duration-300"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,45,149,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,45,149,0.08) 1px, transparent 1px)",
              backgroundSize: "22px 22px",
            }}
          />
          <motion.span
            className="relative z-10 text-4xl font-thin text-neon-pink leading-none"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
          >
            +
          </motion.span>
          <span className="relative z-10 text-sm tracking-widest text-neon-pink/80">
            新建行程
          </span>
          <span className="relative z-10 text-[10px] tracking-wider text-gray-600">
            记录一段旅程 · 留住风景
          </span>
        </motion.button>

        {trips.map((trip) => (
          <motion.div key={trip.id} variants={item}>
            <TripCard trip={trip} />
          </motion.div>
        ))}
      </motion.div>

      <TripUploadDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onCreated={handleCreated}
      />
    </>
  );
}
