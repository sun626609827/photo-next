import { NextRequest, NextResponse } from "next/server";
import { processImage, ImageValidationError } from "@/lib/image";
import { db } from "@/lib/db";

interface RouteContext {
  params: Promise<{ id: string }>;
}

/**
 * 向已有行程追加照片(支持多张)。
 * 与新建行程的 upload 共用 processImage 压缩流程,差别在于这里关联到已存在的 tripId。
 */
export async function POST(request: NextRequest, { params }: RouteContext) {
  try {
    const { id } = await params;

    const trip = await db.trip.findUnique({ where: { id } });
    if (!trip) {
      return NextResponse.json({ error: "行程不存在" }, { status: 404 });
    }

    const formData = await request.formData();
    const files = formData.getAll("files").filter((f): f is File => f instanceof File);
    if (files.length === 0) {
      return NextResponse.json({ error: "请至少选择一张照片" }, { status: 400 });
    }

    const processed = await Promise.all(files.map((file) => processImage(file)));

    // 计算续号:沿用 "{行程标题} #N" 命名,从当前已有照片数接着排
    const existingCount = await db.photo.count({ where: { tripId: id } });

    await db.photo.createMany({
      data: processed.map((result, index) => ({
        title: `${trip.title} #${existingCount + index + 1}`,
        url: result.url,
        thumbnail: result.thumbnail,
        tripId: id,
      })),
    });

    // 行程此前没有封面(如早期 seed 数据),用第一张新图补上
    if (!trip.coverUrl && processed[0]) {
      await db.trip.update({
        where: { id },
        data: { coverUrl: processed[0].url },
      });
    }

    const updated = await db.trip.findUnique({
      where: { id },
      include: { photos: { orderBy: { createdAt: "asc" } } },
    });

    return NextResponse.json(updated, { status: 201 });
  } catch (error) {
    if (error instanceof ImageValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error("[POST /api/trips/[id]/photos]", error);
    return NextResponse.json({ error: "添加照片失败" }, { status: 500 });
  }
}
