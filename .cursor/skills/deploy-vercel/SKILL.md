---
description: Deploy checklist and steps for deploying PhotoNext to Vercel. Use when the user asks about deployment, Vercel, going live, or shipping to production.
disable-model-invocation: true
---

## Vercel 部署检查清单

### 前置检查
1. `npm run build` 成功无 error
2. `npx tsc --noEmit` 无类型错误
3. `.env` 中 `DATABASE_URL` 已配置
4. `.gitignore` 包含 `dev.db`、`.env*`

### 部署步骤

1. **推送代码到 GitHub**
   ```bash
   git add .
   git commit -m "deploy: ready for Vercel"
   git push origin main
   ```

2. **连接 Vercel**
   - 访问 vercel.com，Import 该 GitHub 仓库
   - Framework: Next.js (auto-detected)
   - Build Command: `npx prisma generate && next build`
   - Output Directory: `.next`

3. **环境变量**（Vercel Dashboard → Settings → Environment Variables）
   - `DATABASE_URL`: PostgreSQL 连接串（Vercel Postgres 或其他）

4. **注意事项**
   - SQLite 不能用于 Vercel 生产环境（无持久化文件系统）
   - 需要迁移到 PostgreSQL：修改 `prisma/schema.prisma` 的 provider
   - 或使用 Turso (SQLite edge) 作为替代
   - `src/generated/prisma/` 会被 gitignore，部署时通过 `prisma generate` 生成

5. **数据库迁移（如果切到 PostgreSQL）**
   ```bash
   npx prisma db push    # 开发环境
   # 或
   npx prisma migrate deploy  # 生产环境
   ```

6. **验证部署**
   - 检查 `https://<project>.vercel.app` 可访问
   - 测试各 API 端点返回正常
   - 图片路径确认不会 404
