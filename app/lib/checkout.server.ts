import { type ActionFunctionArgs } from "react-router";
import { z } from "zod";
import { badRequest } from "~/utils/hooks/misc.server";
import { type inferErrors, validateAction } from "~/utils/hooks/validation";
import { OrderType, PaymentMethod } from "~/utils/prisma-enums";
import { db } from "./prisma.server";

// Schema for checkout form data
export const CheckoutSchema = z
  .object({
    // Order details
    orderType: z.enum(["DELIVERY", "PICKUP"]),
    pickupTime: z.string().optional(),

    // Delivery address (required for delivery orders)
    street: z.string().optional(),
    apt: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    zipcode: z.string().optional(),

    // Payment details
    paymentMethod: z.enum(["CREDIT_CARD", "DEBIT_CARD"]),
    cardHolderName: z.string().min(1, "Card holder name is required"),
    cardNumber: z
      .string()
      .min(16, "Card number must be at least 16 digits")
      .max(19, "Card number must be at most 19 digits"),
    cardExpiryDate: z.string().min(1, "Card expiry date is required"),
    cardCVV: z
      .string()
      .min(3, "CVV must be at least 3 digits")
      .max(4, "CVV must be at most 4 digits"),

    // Cart items (JSON string)
    cartItems: z.string(),

    // User ID
    userId: z.string().min(1, "User ID is required"),

    // Notes
    notes: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    // Validate delivery address for delivery orders
    if (data.orderType === "DELIVERY") {
      if (!data.street || !data.city || !data.state || !data.zipcode) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Delivery address is required for delivery orders",
          path: ["street"],
        });
      }
    }

    // Validate pickup time for pickup orders
    if (data.orderType === "PICKUP" && !data.pickupTime) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Pickup time is required for pickup orders",
        path: ["pickupTime"],
      });
    }

    // Validate cart items
    try {
      const cartItems = JSON.parse(data.cartItems);
      if (!Array.isArray(cartItems) || cartItems.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Cart must contain at least one item",
          path: ["cartItems"],
        });
      }
    } catch {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Invalid cart items format",
        path: ["cartItems"],
      });
    }
  });

export type CheckoutFormData = z.infer<typeof CheckoutSchema>;

export interface ActionData {
  fieldErrors?: inferErrors<typeof CheckoutSchema>;
  success: boolean;
  message?: string;
  orderId?: string;
}

export const action = async ({ request }: ActionFunctionArgs) => {
  const { fields, fieldErrors } = await validateAction(request, CheckoutSchema);

  if (fieldErrors) {
    return badRequest({ fieldErrors, success: false });
  }

  try {
    // Parse cart items
    const cartItems = JSON.parse(fields.cartItems);

    console.log("Cart items:", cartItems);
    console.log("Cart items length:", cartItems.length);

    // Calculate total amount (including tax)
    // biome-ignore lint/suspicious/noExplicitAny: <explanation>
    const subtotal = cartItems.reduce((sum: number, item: any) => {
      return sum + item.price * item.quantity;
    }, 0);
    const tax = subtotal * 0.08; // 8% tax
    const totalAmount = subtotal + tax;

    // Use a transaction to ensure data consistency
    const result = await db.$transaction(async (tx) => {
      // Create order with orderItems JSON
      const order = await tx.order.create({
        data: {
          type: fields.orderType as OrderType,
          pickupTime: fields.pickupTime ? new Date(fields.pickupTime) : null,
          street: fields.street || null,
          apt: fields.apt || null,
          city: fields.city || null,
          state: fields.state || null,
          zipcode: fields.zipcode || null,
          notes: fields.notes || null,
          userId: fields.userId,
          status: "PENDING",
          deliveryStatus: "PENDING",
          price: totalAmount,
          orderItems: cartItems, // Store cart items as JSON
        },
      });

      // Create payment record
      await tx.payment.create({
        data: {
          amount: totalAmount, // This includes tax
          paymentMethod: fields.paymentMethod as PaymentMethod,
          cardHolderName: fields.cardHolderName,
          cardExpiryDate: new Date(fields.cardExpiryDate),
          cardNumber: fields.cardNumber,
          cardCVV: fields.cardCVV,
          orderId: order.id,
          userId: fields.userId,
        },
      });

      // Deduct quantities from product variants
      for (const item of cartItems) {
        console.log("Processing item:", item);
        console.log("Variant ID:", item.variantId);

        // First check if the variant exists and has sufficient quantity
        const variant = await tx.productVariant.findUnique({
          where: { id: item.variantId },
        });

        console.log("Found variant:", variant);

        if (!variant) {
          throw new Error(`Product variant not found: ${item.variantId}`);
        }

        if (variant.quantity < item.quantity) {
          throw new Error(
            `Insufficient quantity for ${item.name}. Available: ${variant.quantity}, Requested: ${item.quantity}`
          );
        }

        await tx.productVariant.update({
          where: {
            id: item.variantId,
          },
          data: {
            quantity: {
              decrement: item.quantity, // Deduct the purchased quantity from inventory
            },
          },
        });

        console.log("Successfully updated variant:", item.variantId);
      }

      return order;
    });

    return {
      success: true,
      message: "Order placed successfully!",
      orderId: result.id,
    };
  } catch (error) {
    console.error("Checkout error:", error);
    return badRequest({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "An unexpected error occurred while processing your order",
    });
  }
};
