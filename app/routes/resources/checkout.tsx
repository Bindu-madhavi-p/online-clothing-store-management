import { IconCalendar } from "@tabler/icons-react";
import { format } from "date-fns";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "~/components/ui/button";
import { Calendar } from "~/components/ui/calendar";
import { Card, CardContent } from "~/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "~/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import { Separator } from "~/components/ui/separator";
import { Textarea } from "~/components/ui/textarea";
import { useCart } from "~/context/cart-context";
import { formatCurrency } from "~/utils/hooks/format-currency";
import { useFetcherCallback } from "~/utils/hooks/use-fetcher-callback";
import { OrderType, PaymentMethod } from "~/utils/prisma-enums";

import { useNavigate } from "react-router";
import type { ActionData } from "~/lib/checkout.server";
export { action } from "~/lib/checkout.server";

const CHECKOUT_ROUTE = "/checkout";

// Format card number with spaces
const formatCardNumber = (value: string) => {
  const v = value.replace(/\s+/g, "").replace(/[^0-9]/gi, "");
  const matches = v.match(/\d{4,16}/g);
  const match = (matches && matches[0]) || "";
  const parts = [];

  for (let i = 0, len = match.length; i < len; i += 4) {
    parts.push(match.substring(i, i + 4));
  }

  if (parts.length) {
    return parts.join(" ");
  } else {
    return value;
  }
};

// Format expiry date for display (MM/YY)
const formatExpiryDate = (date: Date | undefined) => {
  if (!date) return "";
  return date.toLocaleDateString("en-US", {
    month: "2-digit",
    year: "2-digit",
  });
};

interface CheckoutModalProps {
  open: boolean;
  onClose: () => void;
  userId: string;
}

export function CheckoutModal({ open, onClose, userId }: CheckoutModalProps) {
  const { state, clearCart } = useCart();
  const [orderType, setOrderType] = useState<OrderType>(OrderType.PICKUP);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    PaymentMethod.CREDIT_CARD
  );
  const [cardNumber, setCardNumber] = useState("");
  const [expiryDate, setExpiryDate] = useState<Date>();
  const [pickupDate, setPickupDate] = useState<Date>();
  const [pickupTime, setPickupTime] = useState("");

  const navigate = useNavigate();

  const fetcher = useFetcherCallback<ActionData>({
    onSuccess: (data) => {
      if (data.success) {
        toast.success(data.message || "Order placed successfully!");
        clearCart();
        onClose();
        navigate("/orders");
      }
    },
    onError: (error) => {
      toast.error("Failed to place order", {
        description: error.message || "An unexpected error occurred",
      });
    },
  });
  const isSubmitting = fetcher.state !== "idle";

  const subtotal = state.total;
  const tax = subtotal * 0.08;
  const total = subtotal + tax;

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCardNumber(e.target.value);
    setCardNumber(formatted);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="min-w-4xl border border-purple-100 h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-purple-600">
            Checkout
          </DialogTitle>
        </DialogHeader>

        <fetcher.Form
          action={CHECKOUT_ROUTE}
          className="flex-1 flex flex-col min-h-0"
          method="POST"
        >
          <input defaultValue={userId} hidden name="userId" />
          <input
            defaultValue={JSON.stringify(state.items)}
            hidden
            name="cartItems"
          />

          <div className="flex-1 overflow-y-auto pr-2 space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Order Details */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  Order Details
                </h3>

                <div className="space-y-2">
                  <Label htmlFor="orderType">Order Type</Label>
                  <Select
                    value={orderType}
                    onValueChange={(value) => setOrderType(value as OrderType)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select order type" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.values(OrderType).map((type) => (
                        <SelectItem key={type} value={type}>
                          {type.charAt(0) + type.slice(1).toLowerCase()}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <input name="orderType" type="hidden" value={orderType} />
                </div>

                {orderType === "PICKUP" && (
                  <div className="space-y-2">
                    <Label htmlFor="pickupTime">Pickup Date & Time</Label>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-2">
                        <Label htmlFor="pickupDate" className="text-sm">
                          Date
                        </Label>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              className="w-full justify-start text-left font-normal"
                            >
                              <IconCalendar className="mr-2 h-4 w-4" />
                              {pickupDate
                                ? format(pickupDate, "PPP")
                                : "Pick a date"}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={pickupDate}
                              onSelect={setPickupDate}
                              initialFocus
                              disabled={(date) => date < new Date()}
                            />
                          </PopoverContent>
                        </Popover>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="pickupTime" className="text-sm">
                          Time
                        </Label>
                        <Input
                          id="pickupTime"
                          name="pickupTime"
                          type="time"
                          value={pickupTime}
                          onChange={(e) => setPickupTime(e.target.value)}
                          placeholder="Select time"
                          required
                        />
                      </div>
                    </div>
                    <input
                      name="pickupTime"
                      type="hidden"
                      defaultValue={
                        pickupDate && pickupTime
                          ? `${format(pickupDate, "yyyy-MM-dd")}T${pickupTime}`
                          : ""
                      }
                    />
                  </div>
                )}

                {orderType === "DELIVERY" && (
                  <>
                    <Separator />

                    {/* Delivery Address */}
                    <div className="space-y-4">
                      <h4 className="text-md font-medium text-gray-900">
                        Delivery Address
                      </h4>

                      <div className="space-y-2">
                        <Label htmlFor="street">Street Address</Label>
                        <Input
                          id="street"
                          name="street"
                          placeholder="Enter street address"
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="apt">Apartment/Suite</Label>
                        <Input
                          id="apt"
                          name="apt"
                          placeholder="Enter apartment or suite number"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-2">
                          <Label htmlFor="city">City</Label>
                          <Input
                            id="city"
                            name="city"
                            placeholder="Enter city"
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="state">State</Label>
                          <Input
                            id="state"
                            name="state"
                            placeholder="Enter state"
                            required
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="zipcode">ZIP Code</Label>
                        <Input
                          id="zipcode"
                          name="zipcode"
                          placeholder="Enter ZIP code"
                          required
                          maxLength={5}
                        />
                      </div>
                    </div>
                  </>
                )}

                <div className="space-y-2">
                  <Label htmlFor="notes">Order Notes (Optional)</Label>
                  <Textarea
                    id="notes"
                    name="notes"
                    placeholder="Any special instructions or notes"
                    rows={3}
                  />
                </div>
              </div>

              {/* Payment Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  Payment Information
                </h3>

                <div className="space-y-2">
                  <Label htmlFor="paymentMethod">Payment Method</Label>
                  <Select
                    value={paymentMethod}
                    onValueChange={(value) =>
                      setPaymentMethod(value as PaymentMethod)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select payment method" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.values(PaymentMethod).map((method) => (
                        <SelectItem key={method} value={method}>
                          {method.replace("_", " ")}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <input
                    name="paymentMethod"
                    type="hidden"
                    value={paymentMethod}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="cardHolderName">Card Holder Name</Label>
                  <Input
                    id="cardHolderName"
                    name="cardHolderName"
                    placeholder="Enter card holder name"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="cardNumber">Card Number</Label>
                  <Input
                    id="cardNumber"
                    name="cardNumber"
                    value={cardNumber}
                    onChange={handleCardNumberChange}
                    placeholder="0000 0000 0000 0000"
                    maxLength={19}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-2">
                    <Label htmlFor="cardExpiryDate">Expiry Date</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className="w-full justify-start text-left font-normal"
                          type="button"
                        >
                          <IconCalendar className="mr-2 h-4 w-4" />
                          {expiryDate
                            ? formatExpiryDate(expiryDate)
                            : "Select expiry date"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={expiryDate}
                          onSelect={setExpiryDate}
                          initialFocus
                          disabled={(date) => date < new Date()}
                          fromYear={new Date().getFullYear()}
                          toYear={new Date().getFullYear() + 20}
                        />
                      </PopoverContent>
                    </Popover>
                    <input
                      name="cardExpiryDate"
                      type="hidden"
                      value={expiryDate ? formatExpiryDate(expiryDate) : ""}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cardCVV">CVV</Label>
                    <Input
                      id="cardCVV"
                      name="cardCVV"
                      placeholder="CVV"
                      maxLength={4}
                      required
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <Separator />

          {/* Order Summary */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">
              Order Summary
            </h3>

            <Card>
              <CardContent className="p-4">
                <div className="space-y-3">
                  {state.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex justify-between items-center"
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
                      <p className="font-medium text-gray-900">
                        {formatCurrency(item.price * item.quantity)}
                      </p>
                    </div>
                  ))}

                  <Separator />

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Subtotal</span>
                      <span className="font-medium">
                        {formatCurrency(subtotal)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Tax (8%)</span>
                      <span className="font-medium">{formatCurrency(tax)}</span>
                    </div>
                    <div className="flex justify-between text-lg font-bold">
                      <span>Total</span>
                      <span className="text-purple-600">
                        {formatCurrency(total)}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="flex items-center justify-end gap-4 mt-auto border-t pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
              className="border-purple-200 text-gray-700 hover:bg-purple-50 hover:text-purple-700"
            >
              Cancel
            </Button>
            <Button
              disabled={isSubmitting || state.items.length === 0}
              type="submit"
              className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white"
            >
              {isSubmitting
                ? "Processing..."
                : `Place Order - ${formatCurrency(total)}`}
            </Button>
          </div>
        </fetcher.Form>
      </DialogContent>
    </Dialog>
  );
}
