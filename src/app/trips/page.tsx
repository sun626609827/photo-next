import type { Metadata } from "next";
import SectionTitle from "@/components/SectionTitle";
import TripsView, { type TripSummary } from "@/components/TripsView";
import { db } from "@/lib/db";

export const metadata: Metadata = {
  title: "行程 - 一起走过的地方",
  description: "一起走过的路，每一段都是最美的风景。",
};

export const dynamic = "force-dynamic";

async function getTrips(): Promise<TripSummary[]> {
  const trips = await db.trip.findMany({
    orderBy: { startDate: "desc" },
    include: { photos: { orderBy: { createdAt: "asc" } } },
  });

  return trips.map((trip) => ({
    id: trip.id,
    title: trip.title,
    description: trip.description,
    location: trip.location,
    coverUrl: trip.coverUrl ?? trip.photos[0]?.thumbnail ?? trip.photos[0]?.url ?? null,
    startDate: trip.startDate.toISOString(),
    endDate: trip.endDate.toISOString(),
    photoCount: trip.photos.length,
  }));
}

export default async function TripsPage() {
  const trips = await getTrips();

  return (
    <div className="max-w-5xl mx-auto px-4 py-16">
      <SectionTitle title="行程" subtitle="一起走过的路，每一段都是最美的风景。" color="pink" />
      <TripsView trips={trips} />
    </div>
  );
}
