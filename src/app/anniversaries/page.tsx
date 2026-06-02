import type { Metadata } from "next";
import SectionTitle from "@/components/SectionTitle";
import EmptyState from "@/components/EmptyState";

export const metadata: Metadata = {
  title: "纪念日 - 重要的日子",
  description: "每一个重要的日子，都值得被铭记。",
};

export default function AnniversariesPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-16">
      <SectionTitle title="纪念日" subtitle="每一个重要的日子，都值得被铭记。" color="purple" />
      <div className="space-y-4">
        {/* Anniversary cards will be rendered here */}
      </div>
      <EmptyState icon="💕" title="还没有纪念日" description="添加属于你们的特殊日子吧" />
    </div>
  );
}
