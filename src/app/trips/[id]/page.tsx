import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BackButton from "@/components/BackButton";
import SectionTitle from "@/components/SectionTitle";
import AlbumGallery, { type GalleryPhoto } from "@/components/AlbumGallery";
import EmptyState from "@/components/EmptyState";
import TripDeleteButton from "@/components/TripDeleteButton";
import PhotoAppendUploader from "@/components/PhotoAppendUploader";
import { formatDate, daysBetween } from "@/lib/utils";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

interface TripDetailPageProps {
  params: Promise<{ id: string }>;
}

async function getTrip(id: string) {
  return db.trip.findUnique({
    where: { id },
    include: { photos: { orderBy: { createdAt: "asc" } } },
  });
}

export async function generateMetadata({ params }: TripDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const trip = await getTrip(id);
  return {
    title: trip ? `${trip.title} - 行程` : "行程",
    description: trip?.description ?? "一起走过的路，每一段都是最美的风景。",
  };
}

export default async function TripDetailPage({ params }: TripDetailPageProps) {
  const { id } = await params;
  const trip = await getTrip(id);

  if (!trip) {
    notFound();
  }

  const photos: GalleryPhoto[] = trip.photos.map((photo) => ({
    id: photo.id,
    title: photo.title,
    url: photo.url,
    thumbnail: photo.thumbnail,
    location: photo.location,
  }));

  const sameDay = trip.startDate.toDateString() === trip.endDate.toDateString();
  const dateRange = sameDay
    ? formatDate(trip.startDate)
    : `${formatDate(trip.startDate)} – ${formatDate(trip.endDate)}`;
  const dayCount = daysBetween(trip.startDate, trip.endDate) + 1;

  const subtitleParts = [
    trip.location,
    dateRange,
    `${dayCount} 天`,
    `${photos.length} 张照片`,
  ].filter(Boolean);

  return (
    <div className="max-w-5xl mx-auto px-4 py-16">
      <div className="flex items-center justify-between mb-6">
        <BackButton href="/trips" label="返回行程" />
        <div className="flex items-center gap-3">
          <PhotoAppendUploader endpoint={`/api/trips/${trip.id}/photos`} accent="pink" />
          <TripDeleteButton id={trip.id} title={trip.title} />
        </div>
      </div>
      <div data-disintegrate-target>
        <SectionTitle
          title={trip.title}
          subtitle={trip.description ?? subtitleParts.join(" · ")}
          color="pink"
        />
        {trip.description && (
          <p className="text-sm text-gray-500 -mt-6 mb-8 ml-4">{subtitleParts.join(" · ")}</p>
        )}
        {photos.length > 0 ? (
          <AlbumGallery photos={photos} />
        ) : (
          <EmptyState icon="✈️" title="这段行程还没有照片" description="点击右上角「添加照片」上传吧" />
        )}
      </div>
    </div>
  );
}
