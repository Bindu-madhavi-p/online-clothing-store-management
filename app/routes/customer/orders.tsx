import type { Route } from ".react-router/types/app/routes/customer/+types/orders";
import type { Order } from "@prisma/client";
import {
  IconCheck,
  IconClock,
  IconPackage,
  IconTruck,
  IconX,
} from "@tabler/icons-react";
import { useState } from "react";
import { type LoaderFunctionArgs } from "react-router";
import { toast } from "sonner";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog";
import { Label } from "~/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import { Textarea } from "~/components/ui/textarea";
import { getCustomerOrders } from "~/lib/order.server";
import { getUserId } from "~/lib/session.server";
import { formatCurrency } from "~/utils/hooks/format-currency";
import { useFetcherCallback } from "~/utils/hooks/use-fetcher-callback";
import {
  DeliveryStatus,
  OrderStatus,
  OrderType,
  ReturnMethod,
} from "~/utils/prisma-enums";

export async function loader({ request }: LoaderFunctionArgs) {
  const userId = await getUserId(request);
  const orders = await getCustomerOrders(userId!);
  return { orders };
}

export default function Orders({ loaderData }: Route.ComponentProps) {
  const { orders } = loaderData;
  const [cancelOrderId, setCancelOrderId] = useState<string | null>(null);
  const [returnOrderId, setReturnOrderId] = useState<string | null>(null);
  const [returnMethod, setReturnMethod] = useState<ReturnMethod | null>(null);
  const [returnReason, setReturnReason] = useState("");

  const cancelFetcher = useFetcherCallback<{
    success: boolean;
    message?: string;
  }>({
    onSuccess: (data) => {
      if (data.success) {
        toast.success(data.message || "Order cancelled successfully!");
        setCancelOrderId(null);
        // Refresh the page to show updated order status
        window.location.reload();
      }
    },
    onError: (error) => {
      toast.error("Failed to cancel order", {
        description: error.message || "An unexpected error occurred",
      });
    },
  });

  const returnFetcher = useFetcherCallback<{
    success: boolean;
    message?: string;
  }>({
    onSuccess: (data) => {
      if (data.success) {
        toast.success(data.message || "Return request submitted successfully!");
        setReturnOrderId(null);
        setReturnMethod(null);
        setReturnReason("");
        // Refresh the page to show updated order status
        window.location.reload();
      }
    },
    onError: (error) => {
      toast.error("Failed to submit return request", {
        description: error.message || "An unexpected error occurred",
      });
    },
  });

  const handleCancelOrder = (orderId: string) => {
    setCancelOrderId(orderId);
  };

  const confirmCancelOrder = () => {
    if (cancelOrderId) {
      cancelFetcher.submit(
        { orderId: cancelOrderId },
        { method: "POST", action: "/cancel-order" }
      );
    }
  };

  const handleReturnOrder = (orderId: string) => {
    setReturnOrderId(orderId);
  };

  const confirmReturnOrder = () => {
    if (returnOrderId && returnMethod && returnReason) {
      returnFetcher.submit(
        {
          orderId: returnOrderId,
          returnMethod: returnMethod,
          returnReason: returnReason,
        },
        { method: "POST", action: "/return-order" }
      );
    }
  };

  const canCancelOrder = (order: Order) => {
    // Pickup orders: can be cancelled if status is PENDING or ACCEPTED
    if (order.type === OrderType.PICKUP) {
      return (
        order.status === OrderStatus.PENDING ||
        order.status === OrderStatus.ACCEPTED
      );
    }

    // Delivery orders: can be cancelled if status is PENDING, ACCEPTED, or ASSIGNED_TO_DELIVERY,
    // and delivery status is PENDING
    if (order.type === OrderType.DELIVERY) {
      const validOrderStatuses: OrderStatus[] = [
        OrderStatus.PENDING,
        OrderStatus.ACCEPTED,
        OrderStatus.ASSIGNED_TO_DELIVERY,
      ];
      return (
        validOrderStatuses.includes(order.status) &&
        order.deliveryStatus === DeliveryStatus.PENDING
      );
    }

    return false;
  };

  const getCancelMessage = (order: Order) => {
    if (order.type === OrderType.PICKUP) {
      if (
        order.status === OrderStatus.PENDING ||
        order.status === OrderStatus.ACCEPTED
      ) {
        return "Can be cancelled";
      } else {
        return `Pickup orders can only be cancelled when status is "Pending" or "Accepted". Current: ${order.status.replace(
          "_",
          " "
        )}`;
      }
    } else if (order.type === OrderType.DELIVERY) {
      const validOrderStatuses: OrderStatus[] = [
        OrderStatus.PENDING,
        OrderStatus.ACCEPTED,
        OrderStatus.ASSIGNED_TO_DELIVERY,
      ];

      if (
        validOrderStatuses.includes(order.status) &&
        order.deliveryStatus === DeliveryStatus.PENDING
      ) {
        return "Can be cancelled";
      } else {
        let message = "Delivery orders can only be cancelled when: ";
        message +=
          "status is 'Pending', 'Accepted', or 'Assigned to Delivery' AND delivery status is 'Pending'. ";
        message += `Current: ${order.status.replace(
          "_",
          " "
        )} / ${order.deliveryStatus.replace("_", " ")}`;
        return message;
      }
    }
    return "Order cannot be cancelled at this stage";
  };

  const canReturnOrder = (order: Order) => {
    return order.status === OrderStatus.COMPLETED && !order.returnStatus;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "PENDING":
        return <IconClock className="h-4 w-4 text-yellow-500" />;
      case "ACCEPTED":
        return <IconCheck className="h-4 w-4 text-green-500" />;
      case "READY_FOR_PICKUP":
        return <IconPackage className="h-4 w-4 text-blue-500" />;
      case "ASSIGNED_TO_DELIVERY":
        return <IconTruck className="h-4 w-4 text-purple-500" />;
      case "COMPLETED":
        return <IconCheck className="h-4 w-4 text-green-500" />;
      case "REJECTED":
        return <IconClock className="h-4 w-4 text-red-500" />;
      case "CANCELLED":
        return <IconClock className="h-4 w-4 text-red-500" />;
      default:
        return <IconClock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PENDING":
        return "bg-yellow-100 text-yellow-800";
      case "ACCEPTED":
        return "bg-green-100 text-green-800";
      case "READY_FOR_PICKUP":
        return "bg-blue-100 text-blue-800";
      case "ASSIGNED_TO_DELIVERY":
        return "bg-purple-100 text-purple-800";
      case "COMPLETED":
        return "bg-green-100 text-green-800";
      case "REJECTED":
        return "bg-red-100 text-red-800";
      case "CANCELLED":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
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

  if (orders.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8 min-h-screen">
        <div className="text-center">
          <IconPackage className="mx-auto h-16 w-16 text-gray-400 mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            No Orders Yet
          </h2>
          <p className="text-gray-600 mb-6">
            You haven't placed any orders yet. Start shopping to see your orders
            here!
          </p>
          <a
            href="/"
            className="inline-flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            Start Shopping
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 min-h-screen">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">My Orders</h1>
        <p className="text-gray-600">
          Track your orders and view their current status
        </p>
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
                    {order.status === "ASSIGNED_TO_DELIVERY" &&
                      order.deliveryStatus && (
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
                        Delivery Partner:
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
                    {canCancelOrder(order) ? (
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleCancelOrder(order.id)}
                        className="mt-2 hover:cursor-pointer"
                      >
                        <IconX className="h-4 w-4 mr-1" />
                        Cancel Order
                      </Button>
                    ) : canReturnOrder(order) ? (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleReturnOrder(order.id)}
                        className="mt-2 hover:cursor-pointer border-orange-200 text-orange-700 hover:bg-orange-50"
                      >
                        <IconPackage className="h-4 w-4 mr-1" />
                        Return Order
                      </Button>
                    ) : (
                      <div className="mt-2 text-xs text-gray-500 max-w-48">
                        {getCancelMessage(order)}
                      </div>
                    )}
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
                </div>

                {/* Pickup/Delivery Details */}
                {order.type === "PICKUP" && order.pickupTime && (
                  <div className="bg-blue-50 p-3 rounded-lg">
                    <p className="text-sm font-medium text-blue-900">
                      Pickup Time: {formatDate(order.pickupTime)}
                    </p>
                  </div>
                )}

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

                {/* Return Status */}
                {order.returnStatus && (
                  <div className="bg-orange-50 p-3 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-orange-900">
                          Return Details
                        </p>
                        <p className="text-sm text-orange-800">
                          Return initiated on{" "}
                          {formatDate(order.returnRequestAt!)}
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
                      <Badge className="bg-orange-100 text-orange-800">
                        {order.returnStatus.replace("_", " ")}
                      </Badge>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Cancel Order Confirmation Dialog */}
      <Dialog
        open={!!cancelOrderId}
        onOpenChange={() => setCancelOrderId(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel Order</DialogTitle>
            <DialogDescription>
              Are you sure you want to cancel this order? This action cannot be
              undone.
              {cancelOrderId && (
                <div className="mt-2 text-sm text-gray-600">
                  Order #{cancelOrderId.slice(-8).toUpperCase()}
                </div>
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setCancelOrderId(null)}
              disabled={cancelFetcher.isPending}
            >
              Keep Order
            </Button>
            <Button
              variant="destructive"
              onClick={confirmCancelOrder}
              disabled={cancelFetcher.isPending}
            >
              {cancelFetcher.isPending ? "Cancelling..." : "Cancel Order"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Return Order Dialog */}
      <Dialog
        open={!!returnOrderId}
        onOpenChange={() => {
          setReturnOrderId(null);
          setReturnMethod(null);
          setReturnReason("");
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Return Order</DialogTitle>
            <DialogDescription>
              Please provide return details for your order.
              {returnOrderId && (
                <div className="mt-2 text-sm text-gray-600">
                  Order #{returnOrderId.slice(-8).toUpperCase()}
                </div>
              )}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="returnMethod">Return Method</Label>
              <Select
                value={returnMethod || ""}
                onValueChange={(value) =>
                  setReturnMethod(value as ReturnMethod)
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select return method" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ReturnMethod.UPS_STORE}>
                    UPS Store
                  </SelectItem>
                  <SelectItem value={ReturnMethod.IN_STORE}>
                    In Store
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="returnReason">Return Reason</Label>
              <Textarea
                id="returnReason"
                value={returnReason}
                onChange={(e) => setReturnReason(e.target.value)}
                placeholder="Please provide a reason for return"
                rows={3}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setReturnOrderId(null);
                setReturnMethod(null);
                setReturnReason("");
              }}
              disabled={returnFetcher.isPending}
            >
              Cancel
            </Button>
            <Button
              onClick={confirmReturnOrder}
              disabled={
                returnFetcher.isPending || !returnMethod || !returnReason
              }
              className="bg-orange-600 hover:bg-orange-700"
            >
              {returnFetcher.isPending
                ? "Submitting..."
                : "Submit Return Request"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
