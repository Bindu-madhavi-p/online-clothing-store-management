import { db } from "./prisma.server";

export const getProducts = async () => {
  const products = await db.product.findMany({
    include: {
      category: true,
      variants: true,
    },
  });

  return products;
};

export const getProductById = async (id: string) => {
  const product = await db.product.findUnique({
    where: { id },
    include: {
      category: true,
      variants: true,
    },
  });

  return product;
};
