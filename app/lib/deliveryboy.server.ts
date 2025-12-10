import { db } from "./prisma.server";

export const getDeliveryBoys = async () => {
  const deliveryBoys = await db.deliveryBoy.findMany({
    include: {
      deliveries: {
        include: {
          productVariants: {
            include: {
              product: true,
            },
          },
          user: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return deliveryBoys;
};
