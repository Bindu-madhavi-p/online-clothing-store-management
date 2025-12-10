import { db } from "./prisma.server";

export const getCategories = async () => {
  return await db.category.findMany({
    include: {
      products: true,
    },
  });
};
