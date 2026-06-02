import type { Metadata } from "next";
import SectionTitle from "@/components/SectionTitle";
import EmptyState from "@/components/EmptyState";

export const metadata: Metadata = {
  title: "相册 - 我们的照片集",
  description: "珍藏每一张有故事的照片。",
};

export default function AlbumsPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-16">
      <SectionTitle title="相册" subtitle="珍藏每一张有故事的照片。" color="cyan" />
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {/* Album cards will be rendered here */}
      </div>
      <EmptyState icon="📷" title="还没有相册" description="记录你们的美好时光吧" />
    </div>
  );
}
