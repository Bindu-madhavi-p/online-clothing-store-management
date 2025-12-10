import { db } from "./prisma.server";

export const getCustomers = async () => {
  const customers = await db.customer.findMany({
    include: {
      orders: {
        include: {
          productVariants: {
            include: {
              product: true,
            },
          },
        },
      },
      payments: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return customers;
};
