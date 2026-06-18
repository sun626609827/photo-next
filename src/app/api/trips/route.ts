import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const trips = await db.trip.findMany({
      orderBy: { startDate: "desc" },
      include: { photos: { orderBy: { createdAt: "asc" } } },
    });
    return NextResponse.json(trips);
  } catch (error) {
    console.error("[GET /api/trips]", error);
    return NextResponse.json({ error: "获取行程列表失败" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const title = typeof body.title === "string" ? body.title.trim() : "";
    const location = typeof body.location === "string" ? body.location.trim() : "";
    const startDate = body.startDate ? new Date(body.startDate) : null;
    const endDate = body.endDate ? new Date(body.endDate) : null;
    if (
      !title ||
      !location ||
      !startDate ||
      Number.isNaN(startDate.getTime()) ||
      !endDate ||
      Number.isNaN(endDate.getTime())
    ) {
      return NextResponse.json(
        { error: "title、location、startDate、endDate 为必填且日期合法" },
        { status: 400 }
      );
    }

    const trip = await db.trip.create({
      data: {
        title,
        location,
        startDate,
        endDate,
        description: typeof body.description === "string" ? body.description : null,
        coverUrl: typeof body.coverUrl === "string" ? body.coverUrl : null,
        photos: typeof body.photos === "string" ? body.photos : null,
      },
    });
    return NextResponse.json(trip, { status: 201 });
  } catch (error) {
    console.error("[POST /api/trips]", error);
    return NextResponse.json({ error: "创建行程失败" }, { status: 500 });
  }
}
