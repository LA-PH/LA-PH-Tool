import path from "node:path";
import { PrismaClient } from "@/generated/prisma-current/client";

// The generated Prisma client resolves relative sqlite "file:" URLs relative to its
// own output directory, which breaks once Next.js bundles the server code. Resolve
// relative file URLs against the prisma/ directory ourselves instead, matching how
// the Prisma CLI (migrate/seed) resolves the same DATABASE_URL value.
function resolveDatasourceUrl(): string | undefined {
  const url = process.env.DATABASE_URL;
  if (!url || !url.startsWith("file:")) return url;
  const relativePath = url.slice("file:".length);
  if (path.isAbsolute(relativePath)) return url;
  return `file:${path.resolve(process.cwd(), "prisma", relativePath)}`;
}

// Reuse a single PrismaClient across hot-reloads in dev to avoid exhausting
// database connections.
const datasourceUrl = resolveDatasourceUrl();
const globalForPrisma = globalThis as unknown as {
  prisma: InstanceType<typeof PrismaClient> | undefined;
};

export const prisma = globalForPrisma.prisma ?? new PrismaClient({ datasourceUrl });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
