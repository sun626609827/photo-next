"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import HoloCard from "@/components/HoloCard";
import { formatDate, daysBetween } from "@/lib/utils";
import type { TripSummary } from "@/components/TripsView";

interface TripCardProps {
  trip: TripSummary;
}

export default function TripCard({ trip }: TripCardProps) {
  const router = useRouter();

  const start = new Date(trip.startDate);
  const end = new Date(trip.endDate);
  const sameDay = start.toDateString() === end.toDateString();
  const dateRange = sameDay
    ? formatDate(start)
    : `${formatDate(start)} – ${formatDate(end)}`;
  const dayCount = daysBetween(start, end) + 1;

  return (
    <HoloCard accent="pink" onClick={() => router.push(`/trips/${trip.id}`)}>
      <div className="relative aspect-[4/5]">
        {trip.coverUrl ? (
          <Image
            src={trip.coverUrl}
            alt={trip.title}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-900/60 text-3xl opacity-40">
            ✈️
          </div>
        )}

        {/* 渐变压暗，保证文字可读 */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />

        {/* 霓虹角标 */}
        <span className="absolute top-0 left-0 w-5 h-5 border-t border-l border-neon-pink/50 rounded-tl-md" />
        <span className="absolute bottom-0 right-0 w-5 h-5 border-b border-r border-neon-pink/50 rounded-br-md" />

        {/* 发光天数 chip */}
        <div className="absolute top-2 right-2 px-2 py-0.5 rounded-full text-[10px] font-mono tracking-wider text-neon-pink bg-black/40 backdrop-blur-sm border border-neon-pink/30 shadow-[0_0_10px_rgba(255,45,149,0.25)]">
          {dayCount} 天
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-3">
          <h3 className="text-sm font-medium text-white truncate">{trip.title}</h3>
          <p className="text-[11px] text-neon-pink/70 mt-0.5 truncate">
            ◇ {trip.location}
          </p>
          <p className="text-[10px] text-gray-400 mt-0.5 truncate">{dateRange}</p>
        </div>
      </div>
    </HoloCard>
  );
}
