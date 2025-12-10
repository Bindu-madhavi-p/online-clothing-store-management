import { db } from "./prisma.server";
import {
  OrderStatus,
  OrderType,
  DeliveryStatus,
  ReturnStatus,
  ReturnMethod,
} from "~/utils/prisma-enums";

export async function getCustomerOrders(userId: string) {
  return await db.order.findMany({
    where: {
      userId: userId,
    },
    include: {
      productVariants: {
        include: {
          product: true,
        },
      },
      payment: true,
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

export async function cancelCustomerOrder(orderId: string, userId: string) {
  // First, get the order to validate it belongs to the user and check status
  const order = await db.order.findFirst({
    where: {
      id: orderId,
      userId: userId,
    },
  });

  if (!order) {
    throw new Error(
      "Order not found or you don't have permission to cancel it"
    );
  }

  // Check if order can be cancelled based on business rules
  let canCancel = false;

  // Pickup orders: can be cancelled if status is PENDING or ACCEPTED
  if (order.type === OrderType.PICKUP) {
    canCancel =
      order.status === OrderStatus.PENDING ||
      order.status === OrderStatus.ACCEPTED;
  }

  // Delivery orders: can be cancelled if status is PENDING, ACCEPTED, or ASSIGNED_TO_DELIVERY,
  // and delivery status is PENDING
  if (order.type === OrderType.DELIVERY) {
    const validOrderStatuses: string[] = [
      OrderStatus.PENDING,
      OrderStatus.ACCEPTED,
      OrderStatus.ASSIGNED_TO_DELIVERY,
    ];
    canCancel =
      validOrderStatuses.includes(order.status) &&
      order.deliveryStatus === DeliveryStatus.PENDING;
  }

  if (!canCancel) {
    let errorMessage = "Order cannot be cancelled at this stage. ";
    if (order.type === OrderType.PICKUP) {
      errorMessage += `Pickup orders can only be cancelled when status is "Pending" or "Accepted". Current status: ${order.status}`;
    } else if (order.type === OrderType.DELIVERY) {
      errorMessage += `Delivery orders can only be cancelled when status is "Pending", "Accepted", or "Assigned to Delivery" AND delivery status is "Pending". Current: ${order.status} / ${order.deliveryStatus}`;
    }
    throw new Error(errorMessage);
  }

  // Update the order status to CANCELLED
  return await db.order.update({
    where: {
      id: orderId,
    },
    data: {
      status: "CANCELLED",
    },
  });
}

export async function returnCustomerOrder(
  orderId: string,
  userId: string,
  returnMethod: ReturnMethod,
  returnReason: string
) {
  // First, get the order to validate it belongs to the user and check status
  const order = await db.order.findFirst({
    where: {
      id: orderId,
      userId: userId,
    },
  });

  if (!order) {
    throw new Error(
      "Order not found or you don't have permission to return it"
    );
  }

  // Check if order can be returned (must be completed and not already returned)
  if (order.status !== OrderStatus.COMPLETED) {
    throw new Error("Only completed orders can be returned");
  }

  if (order.returnStatus) {
    throw new Error("Order has already been returned");
  }

  // Update the order with return information
  return await db.order.update({
    where: {
      id: orderId,
    },
    data: {
      returnStatus: ReturnStatus.PENDING,
      returnMethod: returnMethod,
      returnReason: returnReason,
      returnRequestAt: new Date(),
    },
  });
}

export async function getCustomerPayments(userId: string) {
  return await db.payment.findMany({
    where: {
      userId: userId,
    },
    include: {
      order: {
        include: {
          productVariants: {
            include: {
              product: true,
            },
          },
          deliveryPerson: {
            select: {
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}
