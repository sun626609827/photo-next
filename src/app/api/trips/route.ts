import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const trips = await db.trip.findMany({
      orderBy: { startDate: "desc" },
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
    const trip = await db.trip.create({ data: body });
    return NextResponse.json(trip, { status: 201 });
  } catch (error) {
    console.error("[POST /api/trips]", error);
    return NextResponse.json({ error: "创建行程失败" }, { status: 500 });
  }
}
