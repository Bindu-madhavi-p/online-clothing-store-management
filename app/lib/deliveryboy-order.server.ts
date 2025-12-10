import { db } from "./prisma.server";
import { DeliveryStatus } from "~/utils/prisma-enums";

export async function getAssignedOrders(deliveryBoyId: string) {
  return await db.order.findMany({
    where: {
      deliveryPersonId: deliveryBoyId,
    },
    include: {
      user: {
        select: {
          firstName: true,
          lastName: true,
          email: true,
          phoneNo: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}

export async function updateDeliveryStatus(
  orderId: string,
  deliveryStatus: DeliveryStatus
) {
  return await db.order.update({
    where: { id: orderId },
    data: { deliveryStatus },
  });
}

export async function acceptDeliveryOrder(orderId: string) {
  return await db.order.update({
    where: { id: orderId },
    data: {
      deliveryStatus: "PICKED_UP" as DeliveryStatus, // Change to PICKED_UP to indicate acceptance
    },
  });
}

export async function rejectDeliveryOrder(orderId: string) {
  return await db.order.update({
    where: { id: orderId },
    data: {
      deliveryStatus: "REJECTED" as DeliveryStatus,
      deliveryPersonId: null,
    },
  });
}
