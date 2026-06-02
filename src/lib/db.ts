import path from "node:path";
import { PrismaClient } from "@/generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaNeon } from "@prisma/adapter-neon";
import { Pool } from "@neondatabase/serverless";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function getDatabaseUrl(): string {
  // Prefer Prisma-optimized URL on Vercel (avoids channel_binding issues)
  if (process.env.POSTGRES_PRISMA_URL) {
    return process.env.POSTGRES_PRISMA_URL;
  }
  // Fall back to DATABASE_URL_UNPOOLED (avoids connection pooler issues)
  if (process.env.DATABASE_URL_UNPOOLED) {
    return process.env.DATABASE_URL_UNPOOLED;
  }
  return process.env.DATABASE_URL ?? "file:./dev.db";
}

function createPrisma(): PrismaClient {
  const url = getDatabaseUrl();
  console.log("[db] Creating PrismaClient, url protocol:", url.substring(0, 20));

  if (url.startsWith("postgres://") || url.startsWith("postgresql://")) {
    try {
      // Neon serverless Pool (HTTP-based, works on Vercel)
      const pool = new Pool({ connectionString: url });
      const adapter = new PrismaNeon(pool);
      console.log("[db] PrismaNeon adapter created via Pool");
      return new PrismaClient({ adapter });
    } catch (err) {
      console.error("[db] Failed to create PrismaNeon adapter:", err);
      throw err;
    }
  }

  // SQLite — local development only
  // path.resolve inside function to avoid Turbopack NFT tracing at module level
  const dbPath = url.startsWith("file:") ? path.resolve(url.slice(5)) : path.resolve(url);
  const adapter = new PrismaBetterSqlite3({ url: dbPath });
  return new PrismaClient({ adapter });
}

// Lazy singleton — PrismaClient is only created on first property access,
// not at import time. This prevents better-sqlite3 connection attempts
// during build-time static analysis.
function getPrisma(): PrismaClient {
  if (globalForPrisma.prisma) return globalForPrisma.prisma;
  const client = createPrisma();
  if (process.env.NODE_ENV !== "production") {
    globalForPrisma.prisma = client;
  }
  return client;
}

// Proxy that delegates all property access to the lazily-created PrismaClient.
// Usage stays identical: db.photo.findMany(...), db.album.create(...), etc.
export const db = new Proxy({} as PrismaClient, {
  get(_target, prop, _receiver) {
    const client = getPrisma();
    const value: unknown = Reflect.get(client, prop, client);
    if (typeof value === "function") {
      return value.bind(client);
    }
    return value;
  },
});
