import { type ActionFunctionArgs } from "react-router";
import { z } from "zod";
import { updateOrderStatus } from "~/lib/admin-order.server";
import { badRequest } from "~/utils/hooks/misc.server";
import { type inferErrors, validateAction } from "~/utils/hooks/validation";
import { OrderStatus } from "~/utils/prisma-enums";

const UpdateOrderStatusSchema = z.object({
  orderId: z.string().min(1, "Order ID is required"),
  status: z.nativeEnum(OrderStatus),
});

export interface ActionData {
  fieldErrors?: inferErrors<typeof UpdateOrderStatusSchema>;
  success: boolean;
  message?: string;
}

export const action = async ({ request }: ActionFunctionArgs) => {
  const { fields, fieldErrors } = await validateAction(
    request,
    UpdateOrderStatusSchema
  );

  if (fieldErrors) {
    return badRequest({ fieldErrors, success: false });
  }

  try {
    await updateOrderStatus(fields.orderId, fields.status);

    return {
      success: true,
      message: "Order status updated successfully!",
    };
  } catch (error) {
    console.error("Error updating order status:", error);
    return badRequest({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to update order status",
    });
  }
};
