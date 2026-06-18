import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { deleteImageFiles } from "@/lib/image";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, { params }: RouteContext) {
  try {
    const { id } = await params;
    const trip = await db.trip.findUnique({
      where: { id },
      include: { photos: { orderBy: { createdAt: "asc" } } },
    });

    if (!trip) {
      return NextResponse.json({ error: "行程不存在" }, { status: 404 });
    }

    return NextResponse.json(trip);
  } catch (error) {
    console.error("[GET /api/trips/[id]]", error);
    return NextResponse.json({ error: "获取行程失败" }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, { params }: RouteContext) {
  try {
    const { id } = await params;
    const trip = await db.trip.findUnique({
      where: { id },
      include: { photos: true },
    });

    if (!trip) {
      return NextResponse.json({ error: "行程不存在" }, { status: 404 });
    }

    // 先尽力清理磁盘文件(原图 + 缩略图),失败仅记日志不阻断删除
    const fileUrls = trip.photos.flatMap((photo) => [photo.url, photo.thumbnail]);
    await deleteImageFiles(fileUrls);

    // 删除行程,关联照片记录由 onDelete: Cascade 自动删除
    await db.trip.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[DELETE /api/trips/[id]]", error);
    return NextResponse.json({ error: "删除行程失败" }, { status: 500 });
  }
}
