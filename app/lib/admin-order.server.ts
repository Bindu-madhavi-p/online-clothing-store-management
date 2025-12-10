import { DeliveryStatus, OrderStatus } from "~/utils/prisma-enums";
import { db } from "./prisma.server";

export async function getAllOrders() {
  return await db.order.findMany({
    include: {
      user: {
        select: {
          firstName: true,
          lastName: true,
          email: true,
          phoneNo: true,
        },
      },
      deliveryPerson: {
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

export async function getDeliveryPartners() {
  return await db.deliveryBoy.findMany({
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      phoneNo: true,
    },
    orderBy: {
      firstName: "asc",
    },
  });
}

export async function updateOrderStatus(orderId: string, status: OrderStatus) {
  return await db.order.update({
    where: { id: orderId },
    data: { status },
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

export async function assignDeliveryPerson(
  orderId: string,
  deliveryPersonId: string
) {
  return await db.order.update({
    where: { id: orderId },
    data: {
      deliveryPersonId,
      status: "ASSIGNED_TO_DELIVERY" as OrderStatus,
    },
  });
}
