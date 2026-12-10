/**
 * Prisma クライアント（Supabase PostgreSQL への唯一の DB 入口）。
 * サーバーレス向けに Pool max:1、開発/本番ともインスタンス内でシングルトン再利用。
 */
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function createPrismaClient() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL が設定されていません");
  }

  // Vercel などサーバーレスではインスタンスごとに Pool が増えるため、1 接続に抑える
  const pool = new Pool({
    connectionString,
    max: 1,
    ssl: { rejectUnauthorized: false },
  });
  const adapter = new PrismaPg(pool);
  return new PrismaClient({ adapter });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

// 本番でもウォームインスタンス内で Prisma / Pool を再利用する（接続数削減）
globalForPrisma.prisma = prisma;
