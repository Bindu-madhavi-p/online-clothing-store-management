import { db } from "./prisma.server";

export async function getManagers() {
  return await db.manager.findMany();
}

export type GetMangersType = Awaited<ReturnType<typeof getManagers>>;
