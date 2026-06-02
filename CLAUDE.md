# PhotoNext 项目工程规则

> 情侣照片网站 — 记录照片、旅行、纪念日

## 技术栈

- Next.js 16 App Router + React 19 + TypeScript 5 (strict)
- TailwindCSS v4 (theme: pink/rose 系)
- Prisma 7 + SQLite (better-sqlite3 adapter)
- framer-motion (动效)

## 目录约定

```
src/
├── app/           # Next.js App Router (页面 + API)
├── components/    # 通用组件 (PascalCase 文件名)
├── lib/           # 工具与单例 (db.ts, utils.ts)
└── generated/     # Prisma Client 生成代码 (不手动编辑)
```

## 组件规范

- 文件名用 PascalCase，与组件名一致
- 所有 Props 必须定义 interface（命名为 `{ComponentName}Props`）
- 列表渲染用唯一 id 作 key，禁止用 index
- 页面优先 Server Component；有交互/状态/动效才加 `"use client"`
- 新组件放 `src/components/`，页面专属组件可放页面文件夹

```typescript
// ✅ 正确示例
interface PhotoCardProps {
  id: string;
  title: string;
  url: string;
  location?: string;
}

export default function PhotoCard({ id, title, url, location }: PhotoCardProps) {
  return (/* ... */);
}
```

## 样式规范

- 主题色: pink-600 (主), rose-50/30 (背景), pink-100 (边框)
- 优先 Tailwind 原子类，不手写 CSS 除非必须
- 响应式: 移动优先，sm/md/lg 断点
- 颜色不使用硬编码 hex，用 Tailwind 预设色值

## API 路由规范

- 文件: `src/app/api/<resource>/route.ts`
- 必须 try-catch + 统一错误格式: `{ error: string }`
- 成功响应用 `NextResponse.json(data, { status })`
- POST/PUT 先 `await request.json()` 取 body
- Prisma 查询通过 `@/lib/db` 导入的 `db` 单例

```typescript
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const items = await db.photo.findMany({ orderBy: { createdAt: "desc" } });
    return NextResponse.json(items);
  } catch (error) {
    console.error("[GET /api/photos]", error);
    return NextResponse.json({ error: "获取失败" }, { status: 500 });
  }
}
```

## 数据库规范

- Prisma Client 单例: `import { db } from "@/lib/db"`
- `db.$disconnect()` 仅在 seed 脚本中调用，API 路由不需要
- 查询按需 `include` 关联，避免不必要的数据加载
- 软删除暂不实现（后续按需添加）

## 动效规范

- 使用 framer-motion，不手写 CSS transition/animation
- 常用模式: `motion.div` + `initial`/`animate` + `whileHover`/`whileTap`
- 页面切换用 `AnimatePresence`
- 列表 stagger 用 `staggerChildren`

## 类型规范

- 禁止 `any`、`as any`、`@ts-ignore`、`@ts-nocheck`
- API 响应类型从 Prisma Client 推导，不手写重复类型
- 复杂数据用 interface，简单数据可用 type

## 禁止事项

- 不修改 `src/generated/` 下的文件
- 不硬编码敏感信息（API Key、Token、密码）
- 不提交 `.env`、`dev.db`
- 不自动格式化未修改的文件
- 不引入新依赖前先确认必要性
- 图片用 `next/image`，不用 `<img>`（除非有明确理由）

## 导航结构

| 路径 | 内容 |
|------|------|
| `/` | 首页 |
| `/albums` | 相册列表 |
| `/trips` | 行程列表 |
| `/anniversaries` | 纪念日列表 |
| `/api/photos` | 照片 CRUD |
| `/api/albums` | 相册 CRUD |
| `/api/trips` | 行程 CRUD |
| `/api/anniversaries` | 纪念日 CRUD |
