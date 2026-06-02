"use client";

import { motion } from "framer-motion";

interface TimelineItemProps {
  title: string;
  date: string;
  description?: string;
  icon?: string;
  type?: "love" | "trip" | "photo";
}

const typeColors = {
  love: { dot: "bg-rose-400", line: "bg-rose-200" },
  trip: { dot: "bg-blue-400", line: "bg-blue-200" },
  photo: { dot: "bg-pink-400", line: "bg-pink-200" },
};

export default function TimelineItem({
  title,
  date,
  description,
  icon,
  type = "love",
}: TimelineItemProps) {
  const colors = typeColors[type];

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4 }}
      className="flex gap-4"
    >
      <div className="flex flex-col items-center">
        <div className={`w-3 h-3 rounded-full ${colors.dot} mt-1.5 shrink-0`} />
        <div className={`w-0.5 flex-1 ${colors.line}`} />
      </div>
      <div className="pb-6">
        <div className="flex items-center gap-2 mb-0.5">
          {icon && <span>{icon}</span>}
          <h3 className="font-medium text-gray-800">{title}</h3>
        </div>
        <p className="text-xs text-gray-400 mb-1">{date}</p>
        {description && <p className="text-sm text-gray-500">{description}</p>}
      </div>
    </motion.div>
  );
}
