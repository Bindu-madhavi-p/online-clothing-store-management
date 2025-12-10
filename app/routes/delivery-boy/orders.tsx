import type { Route } from ".react-router/types/app/routes/delivery-boy/+types/orders";
import {
  IconCheck,
  IconClock,
  IconPackage,
  IconTruck,
  IconUser,
  IconX,
} from "@tabler/icons-react";
import { type LoaderFunctionArgs, useRevalidator } from "react-router";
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
import { getAssignedOrders } from "~/lib/deliveryboy-order.server";
import { getUserId } from "~/lib/session.server";
import { formatCurrency } from "~/utils/hooks/format-currency";
import { useFetcherCallback } from "~/utils/hooks/use-fetcher-callback";
import { DeliveryStatus } from "~/utils/prisma-enums";

export async function loader({ request }: LoaderFunctionArgs) {
  const userId = await getUserId(request);
  const orders = await getAssignedOrders(userId!);
  return { orders };
}

export default function DeliveryBoyOrders({
  loaderData,
}: Route.ComponentProps) {
  const { orders } = loaderData;
  const revalidator = useRevalidator();

  const acceptOrderFetcher = useFetcherCallback({
    // biome-ignore lint/suspicious/noExplicitAny: <explanation>
    onSuccess: (data: any) => {
      if (data.success) {
        toast.success(data.message || "Order accepted successfully!");
        revalidator.revalidate();
      }
    },
    // biome-ignore lint/suspicious/noExplicitAny: <explanation>
    onError: (error: any) => {
      toast.error("Failed to accept order", {
        description: error.message || "An unexpected error occurred",
      });
    },
  });

  const rejectOrderFetcher = useFetcherCallback({
    // biome-ignore lint/suspicious/noExplicitAny: <explanation>
    onSuccess: (data: any) => {
      if (data.success) {
        toast.success(data.message || "Order rejected successfully!");
        revalidator.revalidate();
      }
    },
    // biome-ignore lint/suspicious/noExplicitAny: <explanation>
    onError: (error: any) => {
      toast.error("Failed to reject order", {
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

  const getDeliveryStatusIcon = (status: string) => {
    switch (status) {
      case "PENDING":
        return <IconClock className="h-4 w-4 text-yellow-500" />;
      case "PICKED_UP":
        return <IconPackage className="h-4 w-4 text-blue-500" />;
      case "IN_TRANSIT":
        return <IconTruck className="h-4 w-4 text-purple-500" />;
      case "DELIVERED":
        return <IconCheck className="h-4 w-4 text-green-500" />;
      case "FAILED":
        return <IconX className="h-4 w-4 text-red-500" />;
      case "REJECTED":
        return <IconX className="h-4 w-4 text-red-500" />;
      default:
        return <IconClock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getDeliveryStatusColor = (status: string) => {
    switch (status) {
      case "PENDING":
        return "bg-yellow-100 text-yellow-800";
      case "PICKED_UP":
        return "bg-blue-100 text-blue-800";
      case "IN_TRANSIT":
        return "bg-purple-100 text-purple-800";
      case "DELIVERED":
        return "bg-green-100 text-green-800";
      case "FAILED":
        return "bg-red-100 text-red-800";
      case "REJECTED":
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
    acceptOrderFetcher.submit(formData, {
      method: "POST",
      action: "/deliveryboy-accept-order",
    });
  };

  const handleRejectOrder = (orderId: string) => {
    const formData = new FormData();
    formData.append("orderId", orderId);
    rejectOrderFetcher.submit(formData, {
      method: "POST",
      action: "/deliveryboy-reject-order",
    });
  };

  const handleDeliveryStatusChange = (
    orderId: string,
    deliveryStatus: string
  ) => {
    const formData = new FormData();
    formData.append("orderId", orderId);
    formData.append("deliveryStatus", deliveryStatus);
    deliveryStatusFetcher.submit(formData, {
      method: "POST",
      action: "/deliveryboy-update-delivery-status",
    });
  };

  const isNewlyAssigned = (deliveryStatus: string, orderStatus: string) => {
    // Show accept/reject buttons when order is assigned to delivery and delivery status is PENDING
    return (
      orderStatus === "ASSIGNED_TO_DELIVERY" && deliveryStatus === "PENDING"
    );
  };

  const isAcceptedOrder = (deliveryStatus: string, orderStatus: string) => {
    // Show delivery status options if order is accepted (not newly assigned) and not delivered
    return (
      orderStatus === "ASSIGNED_TO_DELIVERY" &&
      deliveryStatus !== "PENDING" && // Exclude newly assigned orders
      deliveryStatus !== "DELIVERED" && // Exclude delivered orders
      (deliveryStatus === "PICKED_UP" || deliveryStatus === "IN_TRANSIT")
    );
  };

  const isRejectedOrder = (deliveryStatus: string) => {
    return deliveryStatus === "REJECTED";
  };

  const isCompletedOrder = (deliveryStatus: string) => {
    return deliveryStatus === "DELIVERED" || deliveryStatus === "FAILED";
  };

  const isDeliveredOrder = (deliveryStatus: string) => {
    return deliveryStatus === "DELIVERED";
  };

  if (orders.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <IconTruck className="mx-auto h-16 w-16 text-gray-400 mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            No Assigned Orders
          </h2>
          <p className="text-gray-600">
            You don't have any orders assigned to you at the moment.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          My Assigned Orders
        </h1>
        <p className="text-gray-600">
          Manage and update the status of your assigned delivery orders
        </p>
      </div>

      <div className="space-y-6">
        {/* biome-ignore lint/suspicious/noExplicitAny: <explanation> */}
        {orders.map((order: any) => (
          <Card key={order.id} className="border border-gray-200">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  {getDeliveryStatusIcon(order.deliveryStatus)}
                  <div>
                    <CardTitle className="text-lg">
                      Order #{order.id.slice(-8).toUpperCase()}
                    </CardTitle>
                    <p className="text-sm text-gray-600">
                      Assigned on {formatDate(order.updatedAt)}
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
                  <Badge
                    className={getDeliveryStatusColor(order.deliveryStatus)}
                  >
                    {order.deliveryStatus
                      ? order.deliveryStatus.replace("_", " ")
                      : "NEWLY ASSIGNED"}
                  </Badge>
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

                {/* Delivery Address */}
                {order.type === "DELIVERY" && (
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

                {/* Action Buttons */}
                <Separator />

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    {isNewlyAssigned(order.deliveryStatus, order.status) && (
                      <>
                        <Button
                          size="sm"
                          onClick={() => handleAcceptOrder(order.id)}
                          disabled={acceptOrderFetcher.state !== "idle"}
                          className="bg-green-600 hover:bg-green-700"
                        >
                          <IconCheck className="h-4 w-4 mr-1" />
                          Accept Order
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleRejectOrder(order.id)}
                          disabled={rejectOrderFetcher.state !== "idle"}
                        >
                          <IconX className="h-4 w-4 mr-1" />
                          Reject Order
                        </Button>
                      </>
                    )}

                    {isAcceptedOrder(order.deliveryStatus, order.status) && (
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-medium">
                          Delivery Status:
                        </span>
                        <Select
                          value={order.deliveryStatus}
                          onValueChange={(value) =>
                            handleDeliveryStatusChange(order.id, value)
                          }
                          disabled={deliveryStatusFetcher.state !== "idle"}
                        >
                          <SelectTrigger className="w-40">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value={DeliveryStatus.PICKED_UP}>
                              Picked Up
                            </SelectItem>
                            <SelectItem value={DeliveryStatus.IN_TRANSIT}>
                              In Transit
                            </SelectItem>
                            <SelectItem value={DeliveryStatus.DELIVERED}>
                              Delivered
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    )}

                    {isDeliveredOrder(order.deliveryStatus) && (
                      <div className="flex items-center space-x-2">
                        <Badge className="bg-green-100 text-green-800">
                          <IconCheck className="h-4 w-4 mr-1" />
                          Delivery Completed
                        </Badge>
                        <span className="text-sm text-gray-600">
                          Order has been successfully delivered
                        </span>
                      </div>
                    )}

                    {isRejectedOrder(order.deliveryStatus) && (
                      <Badge
                        className={getDeliveryStatusColor(order.deliveryStatus)}
                      >
                        Order Rejected - Will be reassigned
                      </Badge>
                    )}

                    {isCompletedOrder(order.deliveryStatus) &&
                      !isDeliveredOrder(order.deliveryStatus) && (
                        <Badge
                          className={getDeliveryStatusColor(
                            order.deliveryStatus
                          )}
                        >
                          {order.deliveryStatus.replace("_", " ")}
                        </Badge>
                      )}
                  </div>

                  <div className="text-sm text-gray-500">
                    {acceptOrderFetcher.state !== "idle" ||
                    rejectOrderFetcher.state !== "idle" ||
                    deliveryStatusFetcher.state !== "idle"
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
