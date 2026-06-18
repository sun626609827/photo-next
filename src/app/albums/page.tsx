import type { Metadata } from "next";
import SectionTitle from "@/components/SectionTitle";
import AlbumsView, { type AlbumSummary } from "@/components/AlbumsView";
import { db } from "@/lib/db";

export const metadata: Metadata = {
  title: "相册 - 我们的照片集",
  description: "珍藏每一张有故事的照片。",
};

export const dynamic = "force-dynamic";

async function getAlbums(): Promise<AlbumSummary[]> {
  const albums = await db.album.findMany({
    orderBy: { createdAt: "desc" },
    include: { photos: { orderBy: { createdAt: "asc" } } },
  });

  return albums.map((album) => ({
    id: album.id,
    name: album.name,
    description: album.description,
    location: album.location,
    coverUrl: album.coverUrl ?? album.photos[0]?.thumbnail ?? album.photos[0]?.url ?? null,
    photoCount: album.photos.length,
    createdAt: album.createdAt.toISOString(),
  }));
}

export default async function AlbumsPage() {
  const albums = await getAlbums();

  return (
    <div className="max-w-5xl mx-auto px-4 py-16">
      <SectionTitle title="相册" subtitle="珍藏每一张有故事的照片。" color="cyan" />
      <AlbumsView albums={albums} />
    </div>
  );
}
