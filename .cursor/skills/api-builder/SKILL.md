---
description: Build Prisma-backed CRUD API routes following PhotoNext conventions. Use when the user asks to create an API endpoint, add a new resource, build a REST route, or scaffold backend API.
arguments: [resource-name]
---

## API Builder

Create a Prisma-backed CRUD API route for resource `$0` following the project pattern.

### File Location
`src/app/api/$0/route.ts`

### Template

```typescript
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const items = await db.$0.findMany({
      orderBy: { createdAt: "desc" as const },
    });
    return NextResponse.json(items);
  } catch (error) {
    console.error("[GET /api/$0]", error);
    return NextResponse.json({ error: "获取列表失败" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const item = await db.$0.create({ data: body });
    return NextResponse.json(item, { status: 201 });
  } catch (error) {
    console.error("[POST /api/$0]", error);
    return NextResponse.json({ error: "创建失败" }, { status: 500 });
  }
}
```

### Rules
- Every handler wrapped in try-catch
- Error responses: `{ error: string }` with appropriate HTTP status
- GET returns array, POST returns single created item with 201
- Console.error includes `[METHOD /api/resource]` prefix for log filtering
- Order GET results by `createdAt: "desc"` unless specified otherwise
- Use `db` from `@/lib/db` (Prisma singleton)
- Never call `db.$disconnect()` in API routes

### Adding [id] route (PUT/DELETE by ID)

Create `src/app/api/$0/[id]/route.ts`:

```typescript
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const item = await db.$0.update({ where: { id }, data: body });
    return NextResponse.json(item);
  } catch (error) {
    console.error("[PUT /api/$0]", error);
    return NextResponse.json({ error: "更新失败" }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await db.$0.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[DELETE /api/$0]", error);
    return NextResponse.json({ error: "删除失败" }, { status: 500 });
  }
}
```

### Note
- Next.js 16 params are `Promise<>`, must `await` them
- Replace `$0` in the template with the actual Prisma model name (camelCase)
