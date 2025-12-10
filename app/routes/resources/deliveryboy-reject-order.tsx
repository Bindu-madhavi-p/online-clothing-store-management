import { type ActionFunctionArgs } from "react-router";
import { z } from "zod";
import { rejectDeliveryOrder } from "~/lib/deliveryboy-order.server";
import { badRequest } from "~/utils/hooks/misc.server";
import { type inferErrors, validateAction } from "~/utils/hooks/validation";

const RejectOrderSchema = z.object({
  orderId: z.string().min(1, "Order ID is required"),
});

export interface ActionData {
  fieldErrors?: inferErrors<typeof RejectOrderSchema>;
  success: boolean;
  message?: string;
}

export const action = async ({ request }: ActionFunctionArgs) => {
  const { fields, fieldErrors } = await validateAction(
    request,
    RejectOrderSchema
  );

  if (fieldErrors) {
    return badRequest({ fieldErrors, success: false });
  }

  try {
    await rejectDeliveryOrder(fields.orderId);

    return {
      success: true,
      message: "Order rejected successfully!",
    };
  } catch (error) {
    console.error("Error rejecting order:", error);
    return badRequest({
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to reject order",
    });
  }
};
