import type { Route } from ".react-router/types/app/routes/customer/+types/payment-history";
import {
  IconCash,
  IconCreditCard,
  IconReceipt,
  IconWallet,
} from "@tabler/icons-react";
import { type LoaderFunctionArgs } from "react-router";
import { Badge } from "~/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { getCustomerPayments } from "~/lib/order.server";
import { getUserId } from "~/lib/session.server";
import { formatCurrency } from "~/utils/hooks/format-currency";

export async function loader({ request }: LoaderFunctionArgs) {
  const userId = await getUserId(request);
  const payments = await getCustomerPayments(userId!);
  return { payments };
}

export default function PaymentHistory({ loaderData }: Route.ComponentProps) {
  const { payments } = loaderData;

  const getPaymentMethodIcon = (method: string) => {
    switch (method) {
      case "CREDIT_CARD":
        return <IconCreditCard className="h-4 w-4 text-blue-500" />;
      case "DEBIT_CARD":
        return <IconCreditCard className="h-4 w-4 text-green-500" />;
      case "CASH":
        return <IconCash className="h-4 w-4 text-green-500" />;
      case "BANK_TRANSFER":
        return <IconWallet className="h-4 w-4 text-purple-500" />;
      default:
        return <IconReceipt className="h-4 w-4 text-gray-500" />;
    }
  };

  const getPaymentMethodColor = (method: string) => {
    switch (method) {
      case "CREDIT_CARD":
        return "bg-blue-100 text-blue-800";
      case "DEBIT_CARD":
        return "bg-green-100 text-green-800";
      case "CASH":
        return "bg-green-100 text-green-800";
      case "BANK_TRANSFER":
        return "bg-purple-100 text-purple-800";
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

  const formatCardNumber = (cardNumber: string) => {
    if (!cardNumber) return "N/A";
    const last4 = cardNumber.slice(-4);
    return `**** **** **** ${last4}`;
  };

  const formatExpiryDate = (date: string | Date) => {
    if (!date) return "N/A";
    return new Date(date).toLocaleDateString("en-US", {
      month: "2-digit",
      year: "2-digit",
    });
  };

  if (payments.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8 min-h-screen">
        <div className="text-center">
          <IconReceipt className="mx-auto h-16 w-16 text-gray-400 mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            No Payment History
          </h2>
          <p className="text-gray-600 mb-6">
            You haven't made any payments yet. Your payment history will appear
            here after you place orders.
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
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Payment History
        </h1>
        <p className="text-gray-600">
          View all your payment transactions and receipts
        </p>
      </div>

      <div className="space-y-6">
        {/* biome-ignore lint/suspicious/noExplicitAny: <explanation> */}
        {payments.map((payment: any) => (
          <Card key={payment.id} className="border border-gray-200">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  {getPaymentMethodIcon(payment.paymentMethod)}
                  <div>
                    <CardTitle className="text-lg">
                      Payment #{payment.id.slice(-8).toUpperCase()}
                    </CardTitle>
                    <p className="text-sm text-gray-600">
                      {formatDate(payment.createdAt)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <Badge
                    className={getPaymentMethodColor(payment.paymentMethod)}
                  >
                    {payment.paymentMethod.replace("_", " ")}
                  </Badge>
                  <div className="text-right">
                    <p className="text-sm text-gray-600">Amount</p>
                    <p className="font-semibold text-lg text-green-600">
                      {formatCurrency(payment.amount)}
                    </p>
                    <p className="text-xs text-gray-500">
                      Order Total: {formatCurrency(payment.order.price)}
                    </p>
                  </div>
                </div>
              </div>
            </CardHeader>

            <CardContent>
              <div className="space-y-4">
                {/* Payment Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <h4 className="font-medium text-gray-900">
                      Payment Information
                    </h4>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Card Holder:</span>
                        <span className="font-medium">
                          {payment.cardHolderName}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Card Number:</span>
                        <span className="font-medium">
                          {formatCardNumber(payment.cardNumber)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Expiry Date:</span>
                        <span className="font-medium">
                          {formatExpiryDate(payment.cardExpiryDate)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-medium text-gray-900">
                      Order Information
                    </h4>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Order ID:</span>
                        <span className="font-medium">
                          #{payment.order.id.slice(-8).toUpperCase()}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Order Type:</span>
                        <Badge variant="outline" className="text-xs">
                          {payment.order.type}
                        </Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Items:</span>
                        <span className="font-medium">
                          {payment.order.orderItems?.length || 0}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Order Products */}
                <div className="space-y-3">
                  <h4 className="font-medium text-gray-900">Order Products</h4>
                  {/* biome-ignore lint/suspicious/noExplicitAny: <explanation> */}
                  {payment.order.orderItems?.map((item: any, index: number) => (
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

                {/* Order Details */}
                {payment.order.type === "PICKUP" &&
                  payment.order.pickupTime && (
                    <div className="bg-blue-50 p-3 rounded-lg">
                      <p className="text-sm font-medium text-blue-900">
                        Pickup Time: {formatDate(payment.order.pickupTime)}
                      </p>
                    </div>
                  )}

                {payment.order.type === "DELIVERY" && (
                  <div className="bg-green-50 p-3 rounded-lg">
                    <p className="text-sm font-medium text-green-900">
                      Delivery Address:
                    </p>
                    <p className="text-sm text-green-800">
                      {payment.order.street}
                      {payment.order.apt && `, ${payment.order.apt}`}
                      {payment.order.city && `, ${payment.order.city}`}
                      {payment.order.state && `, ${payment.order.state}`}
                      {payment.order.zipcode && ` ${payment.order.zipcode}`}
                    </p>
                  </div>
                )}

                {/* Notes */}
                {payment.order.notes && (
                  <div className="bg-yellow-50 p-3 rounded-lg">
                    <p className="text-sm font-medium text-yellow-900">
                      Order Notes:
                    </p>
                    <p className="text-sm text-yellow-800">
                      {payment.order.notes}
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
