import path from "node:path";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const adapter = new PrismaBetterSqlite3({
  url: path.join(process.cwd(), "dev.db"),
});
const db = new PrismaClient({ adapter });

async function main() {
  console.log("🌱 Seeding database...");

  const weddingAlbum = await db.album.create({
    data: {
      name: "婚礼",
      description: "我们的婚礼回忆",
      type: "photo",
      startDate: new Date("2024-01-01"),
      location: "上海",
    },
  });

  const travelAlbum = await db.album.create({
    data: {
      name: "旅行",
      description: "一起走遍世界",
      type: "trip",
      location: "多地",
    },
  });

  await db.anniversary.createMany({
    data: [
      {
        title: "第一次见面",
        date: new Date("2020-06-15"),
        description: "我们第一次相遇的日子",
        type: "first_meet",
        icon: "💫",
      },
      {
        title: "在一起",
        date: new Date("2020-08-20"),
        description: "正式确定关系的日子",
        type: "love",
        icon: "💕",
      },
      {
        title: "结婚纪念日",
        date: new Date("2024-01-01"),
        description: "我们结婚了",
        type: "love",
        icon: "💒",
      },
    ],
  });

  await db.trip.createMany({
    data: [
      {
        title: "蜜月旅行",
        description: "巴厘岛蜜月之旅，阳光沙滩",
        location: "巴厘岛",
        startDate: new Date("2024-01-15"),
        endDate: new Date("2024-01-22"),
      },
      {
        title: "周末郊游",
        description: "杭州西湖一日游",
        location: "杭州",
        startDate: new Date("2025-03-10"),
        endDate: new Date("2025-03-10"),
      },
    ],
  });

  console.log("✅ Seed completed!");
  console.log(`  - Albums: ${await db.album.count()}`);
  console.log(`  - Anniversaries: ${await db.anniversary.count()}`);
  console.log(`  - Trips: ${await db.trip.count()}`);
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
