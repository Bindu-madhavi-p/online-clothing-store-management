import { type ActionFunctionArgs } from "react-router";
import { z } from "zod";
import { acceptDeliveryOrder } from "~/lib/deliveryboy-order.server";
import { badRequest } from "~/utils/hooks/misc.server";
import { type inferErrors, validateAction } from "~/utils/hooks/validation";

const AcceptOrderSchema = z.object({
  orderId: z.string().min(1, "Order ID is required"),
});

export interface ActionData {
  fieldErrors?: inferErrors<typeof AcceptOrderSchema>;
  success: boolean;
  message?: string;
}

export const action = async ({ request }: ActionFunctionArgs) => {
  const { fields, fieldErrors } = await validateAction(
    request,
    AcceptOrderSchema
  );

  if (fieldErrors) {
    return badRequest({ fieldErrors, success: false });
  }

  try {
    await acceptDeliveryOrder(fields.orderId);

    return {
      success: true,
      message: "Order accepted successfully!",
    };
  } catch (error) {
    console.error("Error accepting order:", error);
    return badRequest({
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to accept order",
    });
  }
};
