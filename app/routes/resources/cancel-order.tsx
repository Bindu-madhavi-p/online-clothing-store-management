import { type ActionFunctionArgs, data } from "react-router";
import { z } from "zod";
import { cancelCustomerOrder } from "~/lib/order.server";
import { getUserId } from "~/lib/session.server";
import { validateAction } from "~/utils/hooks/validation";

const CancelOrderSchema = z.object({
  orderId: z.string().min(1, "Order ID is required"),
});

export interface ActionData {
  success: boolean;
  message?: string;
}

export const action = async ({ request }: ActionFunctionArgs) => {
  const { fields, fieldErrors } = await validateAction(
    request,
    CancelOrderSchema
  );

  if (fieldErrors) {
    return data({ fieldErrors, success: false }, { status: 400 });
  }

  try {
    const userId = await getUserId(request);
    if (!userId) {
      return data(
        { success: false, message: "You must be logged in to cancel orders" },
        { status: 401 }
      );
    }

    await cancelCustomerOrder(fields.orderId, userId);

    return data({
      success: true,
      message: "Order cancelled successfully!",
    });
  } catch (error) {
    console.error("Error cancelling order:", error);
    return data(
      {
        success: false,
        message:
          error instanceof Error ? error.message : "Failed to cancel order",
      },
      { status: 400 }
    );
  }
};
