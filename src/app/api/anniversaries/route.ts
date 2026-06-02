import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const anniversaries = await db.anniversary.findMany({
      orderBy: { date: "asc" },
    });
    return NextResponse.json(anniversaries);
  } catch (error) {
    console.error("[GET /api/anniversaries]", error);
    return NextResponse.json({ error: "获取纪念日列表失败" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const anniversary = await db.anniversary.create({ data: body });
    return NextResponse.json(anniversary, { status: 201 });
  } catch (error) {
    console.error("[POST /api/anniversaries]", error);
    return NextResponse.json({ error: "创建纪念日失败" }, { status: 500 });
  }
}
