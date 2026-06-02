import type { Metadata } from "next";
import SectionTitle from "@/components/SectionTitle";
import EmptyState from "@/components/EmptyState";

export const metadata: Metadata = {
  title: "行程 - 一起走过的地方",
  description: "一起走过的路，每一段都是最美的风景。",
};

export default function TripsPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-16">
      <SectionTitle title="行程" subtitle="一起走过的路，每一段都是最美的风景。" color="pink" />
      <div className="space-y-4">
        {/* Trip cards will be rendered here */}
      </div>
      <EmptyState icon="✈️" title="还没有行程" description="开始记录你们的旅行吧" />
    </div>
  );
}
