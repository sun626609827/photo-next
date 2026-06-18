import { NextRequest, NextResponse } from "next/server";
import { processImage, ImageValidationError } from "@/lib/image";
import { db } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const title = (formData.get("title") as string | null)?.trim();
    const location = (formData.get("location") as string | null)?.trim();
    const description = (formData.get("description") as string | null)?.trim() || null;
    const startRaw = (formData.get("startDate") as string | null)?.trim();
    const endRaw = (formData.get("endDate") as string | null)?.trim();
    const files = formData.getAll("files").filter((f): f is File => f instanceof File);

    if (!title) {
      return NextResponse.json({ error: "请输入行程标题" }, { status: 400 });
    }
    if (!location) {
      return NextResponse.json({ error: "请输入地点" }, { status: 400 });
    }

    const startDate = startRaw ? new Date(startRaw) : null;
    const endDate = endRaw ? new Date(endRaw) : null;
    if (!startDate || Number.isNaN(startDate.getTime())) {
      return NextResponse.json({ error: "请选择合法的开始日期" }, { status: 400 });
    }
    if (!endDate || Number.isNaN(endDate.getTime())) {
      return NextResponse.json({ error: "请选择合法的结束日期" }, { status: 400 });
    }
    if (endDate.getTime() < startDate.getTime()) {
      return NextResponse.json({ error: "结束日期不能早于开始日期" }, { status: 400 });
    }

    if (files.length === 0) {
      return NextResponse.json({ error: "请至少选择一张照片" }, { status: 400 });
    }

    const processed = await Promise.all(files.map((file) => processImage(file)));

    const trip = await db.trip.create({
      data: {
        title,
        location,
        description,
        startDate,
        endDate,
        coverUrl: processed[0]?.url ?? null,
        photos: {
          create: processed.map((result, index) => ({
            title: `${title} #${index + 1}`,
            url: result.url,
            thumbnail: result.thumbnail,
          })),
        },
      },
      include: { photos: true },
    });

    return NextResponse.json(trip, { status: 201 });
  } catch (error) {
    if (error instanceof ImageValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error("[POST /api/trips/upload]", error);
    return NextResponse.json({ error: "创建行程失败" }, { status: 500 });
  }
}
