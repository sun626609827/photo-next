import { NextRequest, NextResponse } from "next/server";
import { processImage } from "@/lib/image";
import { db } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const title = formData.get("title") as string | null;
    const description = formData.get("description") as string | null;
    const albumId = formData.get("albumId") as string | null;

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "请选择文件" }, { status: 400 });
    }

    if (!title) {
      return NextResponse.json({ error: "请输入标题" }, { status: 400 });
    }

    const result = await processImage(file);

    const photo = await db.photo.create({
      data: {
        title,
        description,
        url: result.url,
        thumbnail: result.thumbnail,
        albumId: albumId || null,
      },
    });

    return NextResponse.json(photo, { status: 201 });
  } catch (error) {
    console.error("[POST /api/upload]", error);
    return NextResponse.json({ error: "上传失败" }, { status: 500 });
  }
}
