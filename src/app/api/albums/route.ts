import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const albums = await db.album.findMany({
      orderBy: { createdAt: "desc" },
      include: { photos: true },
    });
    return NextResponse.json(albums);
  } catch (error) {
    console.error("[GET /api/albums]", error);
    return NextResponse.json({ error: "获取相册列表失败" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const album = await db.album.create({ data: body });
    return NextResponse.json(album, { status: 201 });
  } catch (error) {
    console.error("[POST /api/albums]", error);
    return NextResponse.json({ error: "创建相册失败" }, { status: 500 });
  }
}
