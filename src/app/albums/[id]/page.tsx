import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BackButton from "@/components/BackButton";
import SectionTitle from "@/components/SectionTitle";
import AlbumGallery, { type GalleryPhoto } from "@/components/AlbumGallery";
import EmptyState from "@/components/EmptyState";
import PhotoAppendUploader from "@/components/PhotoAppendUploader";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

interface AlbumDetailPageProps {
  params: Promise<{ id: string }>;
}

async function getAlbum(id: string) {
  return db.album.findUnique({
    where: { id },
    include: { photos: { orderBy: { createdAt: "asc" } } },
  });
}

export async function generateMetadata({ params }: AlbumDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const album = await getAlbum(id);
  return {
    title: album ? `${album.name} - 相册` : "相册",
    description: album?.description ?? "珍藏每一张有故事的照片。",
  };
}

export default async function AlbumDetailPage({ params }: AlbumDetailPageProps) {
  const { id } = await params;
  const album = await getAlbum(id);

  if (!album) {
    notFound();
  }

  const photos: GalleryPhoto[] = album.photos.map((photo) => ({
    id: photo.id,
    title: photo.title,
    url: photo.url,
    thumbnail: photo.thumbnail,
    location: photo.location,
  }));

  const subtitleParts = [album.location, `${photos.length} 张照片`].filter(Boolean);

  return (
    <div className="max-w-5xl mx-auto px-4 py-16">
      <div className="flex items-center justify-between mb-6">
        <BackButton href="/albums" label="返回相册" />
        <PhotoAppendUploader endpoint={`/api/albums/${album.id}/photos`} accent="cyan" />
      </div>
      <SectionTitle
        title={album.name}
        subtitle={album.description ?? subtitleParts.join(" · ")}
        color="cyan"
      />
      {photos.length > 0 ? (
        <AlbumGallery photos={photos} />
      ) : (
        <EmptyState icon="📷" title="这个相册还没有照片" description="点击右上角「添加照片」上传吧" />
      )}
    </div>
  );
}
