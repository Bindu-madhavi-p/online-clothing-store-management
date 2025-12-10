import type { Route } from ".react-router/types/app/routes/manager/+types/orders";
import type { Order } from "@prisma/client";
import {
  IconCheck,
  IconClock,
  IconPackage,
  IconTruck,
  IconUser,
  IconX,
} from "@tabler/icons-react";
import { useRevalidator } from "react-router";
import { toast } from "sonner";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import { Separator } from "~/components/ui/separator";
import { getAllOrders, getDeliveryPartners } from "~/lib/admin-order.server";
import { formatCurrency } from "~/utils/hooks/format-currency";
import { useFetcherCallback } from "~/utils/hooks/use-fetcher-callback";
import {
  OrderStatus,
  ReturnStatus,
  DeliveryStatus,
  OrderType,
} from "~/utils/prisma-enums";

export async function loader() {
  const [orders, deliveryPartners] = await Promise.all([
    getAllOrders(),
    getDeliveryPartners(),
  ]);
  return { orders, deliveryPartners };
}

export default function Orders({ loaderData }: Route.ComponentProps) {
  const { orders, deliveryPartners } = loaderData;
  const revalidator = useRevalidator();

  const orderStatusFetcher = useFetcherCallback({
    // biome-ignore lint/suspicious/noExplicitAny: <explanation>
    onSuccess: (data: any) => {
      if (data.success) {
        toast.success(data.message || "Order status updated successfully!");
        revalidator.revalidate();
      }
    },
    // biome-ignore lint/suspicious/noExplicitAny: <explanation>
    onError: (error: any) => {
      toast.error("Failed to update order status", {
        description: error.message || "An unexpected error occurred",
      });
    },
  });

  const deliveryStatusFetcher = useFetcherCallback({
    // biome-ignore lint/suspicious/noExplicitAny: <explanation>
    onSuccess: (data: any) => {
      if (data.success) {
        toast.success(data.message || "Delivery status updated successfully!");
        revalidator.revalidate();
      }
    },
    // biome-ignore lint/suspicious/noExplicitAny: <explanation>
    onError: (error: any) => {
      toast.error("Failed to update delivery status", {
        description: error.message || "An unexpected error occurred",
      });
    },
  });

  const deliveryPartnerFetcher = useFetcherCallback({
    // biome-ignore lint/suspicious/noExplicitAny: <explanation>
    onSuccess: (data: any) => {
      if (data.success) {
        toast.success(
          data.message || "Delivery partner assigned successfully!"
        );
        revalidator.revalidate();
      }
    },
    // biome-ignore lint/suspicious/noExplicitAny: <explanation>
    onError: (error: any) => {
      toast.error("Failed to assign delivery partner", {
        description: error.message || "An unexpected error occurred",
      });
    },
  });

  const returnStatusFetcher = useFetcherCallback({
    // biome-ignore lint/suspicious/noExplicitAny: <explanation>
    onSuccess: (data: any) => {
      if (data.success) {
        toast.success(data.message || "Return status updated successfully!");
        revalidator.revalidate();
      }
    },
    // biome-ignore lint/suspicious/noExplicitAny: <explanation>
    onError: (error: any) => {
      toast.error("Failed to update return status", {
        description: error.message || "An unexpected error occurred",
      });
    },
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case OrderStatus.PENDING:
        return <IconClock className="h-4 w-4 text-yellow-500" />;
      case OrderStatus.ACCEPTED:
        return <IconCheck className="h-4 w-4 text-green-500" />;
      case OrderStatus.READY_FOR_PICKUP:
        return <IconPackage className="h-4 w-4 text-blue-500" />;
      case OrderStatus.ASSIGNED_TO_DELIVERY:
        return <IconTruck className="h-4 w-4 text-purple-500" />;
      case OrderStatus.REJECTED:
        return <IconX className="h-4 w-4 text-red-500" />;
      case OrderStatus.CANCELLED:
        return <IconX className="h-4 w-4 text-red-500" />;
      case OrderStatus.COMPLETED:
        return <IconCheck className="h-4 w-4 text-green-500" />;
      default:
        return <IconClock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case OrderStatus.PENDING:
        return "bg-yellow-100 text-yellow-800";
      case OrderStatus.ACCEPTED:
        return "bg-green-100 text-green-800";
      case OrderStatus.READY_FOR_PICKUP:
        return "bg-blue-100 text-blue-800";
      case OrderStatus.ASSIGNED_TO_DELIVERY:
        return "bg-purple-100 text-purple-800";
      case OrderStatus.REJECTED:
        return "bg-red-100 text-red-800";
      case OrderStatus.CANCELLED:
        return "bg-red-100 text-red-800";
      case OrderStatus.COMPLETED:
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getDeliveryStatusColor = (status: string) => {
    switch (status) {
      case DeliveryStatus.PENDING:
        return "bg-yellow-100 text-yellow-800";
      case DeliveryStatus.PICKED_UP:
        return "bg-blue-100 text-blue-800";
      case DeliveryStatus.IN_TRANSIT:
        return "bg-purple-100 text-purple-800";
      case DeliveryStatus.DELIVERED:
        return "bg-green-100 text-green-800";
      case DeliveryStatus.REJECTED:
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleAcceptOrder = (orderId: string) => {
    const formData = new FormData();
    formData.append("orderId", orderId);
    formData.append("status", "ACCEPTED");
    orderStatusFetcher.submit(formData, {
      method: "POST",
      action: "/update-order-status",
    });
  };

  const handleRejectOrder = (orderId: string) => {
    const formData = new FormData();
    formData.append("orderId", orderId);
    formData.append("status", "REJECTED");
    orderStatusFetcher.submit(formData, {
      method: "POST",
      action: "/update-order-status",
    });
  };

  const handleOrderStatusChange = (orderId: string, status: string) => {
    const formData = new FormData();
    formData.append("orderId", orderId);
    formData.append("status", status);
    orderStatusFetcher.submit(formData, {
      method: "POST",
      action: "/update-order-status",
    });
  };

  const handleDeliveryPartnerAssignment = (
    orderId: string,
    deliveryPersonId: string
  ) => {
    const formData = new FormData();
    formData.append("orderId", orderId);
    formData.append("deliveryPersonId", deliveryPersonId);
    deliveryPartnerFetcher.submit(formData, {
      method: "POST",
      action: "/assign-delivery-partner",
    });
  };

  const isPendingOrder = (status: string) => {
    return status === OrderStatus.PENDING;
  };

  const isAcceptedOrder = (status: string) => {
    return (
      status === OrderStatus.ACCEPTED || status === OrderStatus.READY_FOR_PICKUP
    );
  };

  const isAssignedToDeliveryPartner = (order: Order) => {
    return (
      order.deliveryPersonId !== null && order.deliveryPersonId !== undefined
    );
  };

  const canChangeOrderStatus = (order: Order) => {
    // Admin can change order status if:
    // 1. Order is not assigned to delivery partner, OR
    // 2. Delivery partner has rejected the order (deliveryStatus === "REJECTED")
    return (
      !isAssignedToDeliveryPartner(order) || order.deliveryStatus === "REJECTED"
    );
  };

  const canCompleteOrder = (order: Order) => {
    // Admin can complete order if delivery status is "DELIVERED"
    return order.deliveryStatus === "DELIVERED";
  };

  const isAssignedToDelivery = (status: string) => {
    return status === OrderStatus.ASSIGNED_TO_DELIVERY;
  };

  const isCompletedOrder = (status: string) => {
    return (
      status === OrderStatus.COMPLETED ||
      status === OrderStatus.REJECTED ||
      status === OrderStatus.CANCELLED
    );
  };

  const getReturnStatusColor = (status: ReturnStatus) => {
    switch (status) {
      case ReturnStatus.REJECTED:
        return "bg-red-100 text-red-800";
      case ReturnStatus.APPROVED:
        return "bg-blue-100 text-blue-800";
      case ReturnStatus.RECEIVED:
        return "bg-yellow-100 text-yellow-800";
      case ReturnStatus.REFUNDED:
        return "bg-green-100 text-green-800";
      case ReturnStatus.CANCELLED:
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const isReturnStatusFinal = (status: ReturnStatus) => {
    return (
      status === ReturnStatus.REFUNDED || status === ReturnStatus.CANCELLED
    );
  };

  const handleReturnStatusChange = (orderId: string, returnStatus: string) => {
    const formData = new FormData();
    formData.append("orderId", orderId);
    formData.append("returnStatus", returnStatus);
    returnStatusFetcher.submit(formData, {
      method: "POST",
      action: "/update-return-status",
    });
  };

  if (orders.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <IconPackage className="mx-auto h-16 w-16 text-gray-400 mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">No Orders</h2>
          <p className="text-gray-600">
            There are no orders to display at the moment.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">All Orders</h1>
        <p className="text-gray-600">Manage and track all customer orders</p>
      </div>

      <div className="space-y-6">
        {/* biome-ignore lint/suspicious/noExplicitAny: <explanation> */}
        {orders.map((order: any) => (
          <Card key={order.id} className="border border-gray-200">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  {getStatusIcon(order.status)}
                  <div>
                    <CardTitle className="text-lg">
                      Order #{order.id.slice(-8).toUpperCase()}
                    </CardTitle>
                    <p className="text-sm text-gray-600">
                      Placed on {formatDate(order.createdAt)}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <IconUser className="h-4 w-4 text-gray-500" />
                      <span className="text-sm text-gray-600">
                        {order.user.firstName} {order.user.lastName} (
                        {order.user.email})
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="flex flex-col space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-medium text-gray-500">
                        ORDER STATUS:
                      </span>
                      <Badge className={getStatusColor(order.status)}>
                        {order.status.replace("_", " ")}
                      </Badge>
                    </div>
                    {isAssignedToDelivery(order.status) && (
                      <div className="flex items-center space-x-2">
                        <span className="text-xs font-medium text-gray-500">
                          DELIVERY STATUS:
                        </span>
                        <Badge
                          className={getDeliveryStatusColor(
                            order.deliveryStatus
                          )}
                        >
                          {order.deliveryStatus.replace("_", " ")}
                        </Badge>
                      </div>
                    )}
                  </div>
                  {order.deliveryPerson && (
                    <div className="text-sm text-gray-600 border-l border-gray-200 pl-3">
                      <span className="font-medium text-gray-700">
                        Assigned to:
                      </span>
                      <br />
                      <span className="text-gray-900">
                        {order.deliveryPerson.firstName}{" "}
                        {order.deliveryPerson.lastName}
                      </span>
                      <br />
                      <span className="text-xs text-gray-500">
                        {order.deliveryPerson.email}
                      </span>
                      <br />
                      <span className="text-xs text-gray-500">
                        {order.deliveryPerson.phoneNo}
                      </span>
                    </div>
                  )}
                  <div className="text-right">
                    <p className="text-sm text-gray-600">Total</p>
                    <p className="font-semibold text-lg">
                      {formatCurrency(order.price)}
                    </p>
                  </div>
                </div>
              </div>
            </CardHeader>

            <CardContent>
              <div className="space-y-4">
                {/* Order Type and Details */}
                <div className="flex items-center justify-between text-sm">
                  <div>
                    <span className="font-medium">Order Type:</span>{" "}
                    <Badge variant="outline" className="ml-2">
                      {order.type}
                    </Badge>
                  </div>
                  <div>
                    <span className="font-medium">Items:</span>{" "}
                    {order.orderItems?.length || 0}
                  </div>
                </div>

                {/* Pickup/Delivery Details */}
                {order.type === OrderType.PICKUP && order.pickupTime && (
                  <div className="bg-blue-50 p-3 rounded-lg">
                    <p className="text-sm font-medium text-blue-900">
                      Pickup Time: {formatDate(order.pickupTime)}
                    </p>
                  </div>
                )}

                {order.type === OrderType.DELIVERY && (
                  <div className="bg-green-50 p-3 rounded-lg">
                    <p className="text-sm font-medium text-green-900">
                      Delivery Address:
                    </p>
                    <p className="text-sm text-green-800">
                      {order.street}
                      {order.apt && `, ${order.apt}`}
                      {order.city && `, ${order.city}`}
                      {order.state && `, ${order.state}`}
                      {order.zipcode && ` ${order.zipcode}`}
                    </p>
                  </div>
                )}

                {/* Products */}
                <div className="space-y-3">
                  <h4 className="font-medium text-gray-900">Products</h4>
                  {/* biome-ignore lint/suspicious/noExplicitAny: <explanation> */}
                  {order.orderItems?.map((item: any, index: number) => (
                    <div
                      key={index}
                      className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg"
                    >
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{item.name}</p>
                        <p className="text-sm text-gray-600">
                          {item.size} • {item.color.replace("_", " ")} •{" "}
                          {item.audience}
                        </p>
                        <p className="text-sm text-gray-600">
                          Qty: {item.quantity}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">
                          {formatCurrency(item.price * item.quantity)}
                        </p>
                        <p className="text-sm text-gray-600">
                          {formatCurrency(item.price)} each
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Notes */}
                {order.notes && (
                  <div className="bg-yellow-50 p-3 rounded-lg">
                    <p className="text-sm font-medium text-yellow-900">
                      Notes:
                    </p>
                    <p className="text-sm text-yellow-800">{order.notes}</p>
                  </div>
                )}

                {/* Return Status */}
                {order.returnStatus && (
                  <div className="bg-orange-50 p-3 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-orange-900">
                          Return Request
                        </p>
                        <p className="text-sm text-orange-800">
                          Requested on {formatDate(order.returnRequestAt!)}
                        </p>
                        <p className="text-sm text-orange-800">
                          Method: {order.returnMethod?.replace("_", " ")}
                        </p>
                        {order.returnReason && (
                          <p className="text-sm text-orange-800">
                            Reason: {order.returnReason}
                          </p>
                        )}
                      </div>
                      <div className="flex flex-col items-end space-y-2">
                        <Badge
                          className={getReturnStatusColor(order.returnStatus)}
                        >
                          {order.returnStatus.replace("_", " ")}
                        </Badge>
                        {!isReturnStatusFinal(order.returnStatus) && (
                          <Select
                            value={order.returnStatus}
                            onValueChange={(value) =>
                              handleReturnStatusChange(order.id, value)
                            }
                            disabled={returnStatusFetcher.state !== "idle"}
                          >
                            <SelectTrigger className="w-40">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {Object.values(ReturnStatus).map((status) => (
                                <SelectItem key={status} value={status}>
                                  {status.replace("_", " ")}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <Separator />

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    {isPendingOrder(order.status) && (
                      <>
                        <Button
                          size="sm"
                          onClick={() => handleAcceptOrder(order.id)}
                          disabled={orderStatusFetcher.state !== "idle"}
                          className="bg-green-600 hover:bg-green-700"
                        >
                          <IconCheck className="h-4 w-4 mr-1" />
                          Accept
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleRejectOrder(order.id)}
                          disabled={orderStatusFetcher.state !== "idle"}
                        >
                          <IconX className="h-4 w-4 mr-1" />
                          Reject
                        </Button>
                      </>
                    )}

                    {isAcceptedOrder(order.status) &&
                      canChangeOrderStatus(order) && (
                        <div className="flex items-center space-x-2">
                          <span className="text-sm font-medium">
                            Order Status:
                          </span>
                          <Select
                            value={order.status}
                            onValueChange={(value) =>
                              handleOrderStatusChange(order.id, value)
                            }
                            disabled={orderStatusFetcher.state !== "idle"}
                          >
                            <SelectTrigger className="w-40">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value={OrderStatus.ACCEPTED}>
                                Accepted
                              </SelectItem>
                              {order.type === OrderType.PICKUP ? (
                                <>
                                  <SelectItem
                                    value={OrderStatus.READY_FOR_PICKUP}
                                  >
                                    Ready for Pickup
                                  </SelectItem>
                                  <SelectItem value={OrderStatus.COMPLETED}>
                                    Completed
                                  </SelectItem>
                                </>
                              ) : (
                                <SelectItem value={OrderStatus.COMPLETED}>
                                  Completed
                                </SelectItem>
                              )}
                            </SelectContent>
                          </Select>
                        </div>
                      )}

                    {isAcceptedOrder(order.status) &&
                      isAssignedToDeliveryPartner(order) &&
                      !canChangeOrderStatus(order) && (
                        <div className="flex items-center space-x-2">
                          <span className="text-sm font-medium text-gray-600">
                            Order Status: {order.status.replace("_", " ")}
                          </span>
                          <span className="text-xs text-gray-500">
                            (Waiting for delivery partner)
                          </span>
                        </div>
                      )}

                    {isAcceptedOrder(order.status) &&
                      order.type === OrderType.DELIVERY && (
                        <div className="flex items-center space-x-2">
                          <span className="text-sm font-medium">
                            Assign Delivery Partner:
                          </span>
                          <Select
                            onValueChange={(value) =>
                              handleDeliveryPartnerAssignment(order.id, value)
                            }
                            disabled={deliveryPartnerFetcher.state !== "idle"}
                          >
                            <SelectTrigger className="w-40">
                              <SelectValue placeholder="Select partner" />
                            </SelectTrigger>
                            <SelectContent>
                              {/* biome-ignore lint/suspicious/noExplicitAny: <explanation> */}
                              {deliveryPartners.map((partner: any) => (
                                <SelectItem key={partner.id} value={partner.id}>
                                  {partner.firstName} {partner.lastName}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      )}

                    {isAssignedToDelivery(order.status) && (
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-medium text-gray-600">
                          Delivery Status:{" "}
                          {order.deliveryStatus.replace("_", " ")}
                        </span>
                        <span className="text-xs text-gray-500">
                          (Managed by delivery partner)
                        </span>
                      </div>
                    )}

                    {isAssignedToDelivery(order.status) &&
                      canCompleteOrder(order) && (
                        <div className="flex items-center space-x-2">
                          <Button
                            size="sm"
                            onClick={() =>
                              handleOrderStatusChange(
                                order.id,
                                OrderStatus.COMPLETED
                              )
                            }
                            disabled={orderStatusFetcher.state !== "idle"}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            <IconCheck className="h-4 w-4 mr-1" />
                            Complete Order
                          </Button>
                        </div>
                      )}

                    {isCompletedOrder(order.status) && (
                      <Badge className={getStatusColor(order.status)}>
                        {order.status.replace("_", " ")}
                      </Badge>
                    )}
                  </div>

                  <div className="text-sm text-gray-500">
                    {orderStatusFetcher.state !== "idle" ||
                    deliveryStatusFetcher.state !== "idle" ||
                    deliveryPartnerFetcher.state !== "idle" ||
                    returnStatusFetcher.state !== "idle"
                      ? "Updating..."
                      : "Last updated: " + formatDate(order.updatedAt)}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
