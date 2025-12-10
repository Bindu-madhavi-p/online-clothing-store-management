import { type ActionFunctionArgs } from "react-router";
import { z } from "zod";
import { updateDeliveryStatus } from "~/lib/deliveryboy-order.server";
import { badRequest } from "~/utils/hooks/misc.server";
import { type inferErrors, validateAction } from "~/utils/hooks/validation";
import { DeliveryStatus } from "~/utils/prisma-enums";

const UpdateDeliveryStatusSchema = z.object({
  orderId: z.string().min(1, "Order ID is required"),
  deliveryStatus: z.nativeEnum(DeliveryStatus),
});

export interface ActionData {
  fieldErrors?: inferErrors<typeof UpdateDeliveryStatusSchema>;
  success: boolean;
  message?: string;
}

export const action = async ({ request }: ActionFunctionArgs) => {
  const { fields, fieldErrors } = await validateAction(
    request,
    UpdateDeliveryStatusSchema
  );

  if (fieldErrors) {
    return badRequest({ fieldErrors, success: false });
  }

  try {
    await updateDeliveryStatus(fields.orderId, fields.deliveryStatus);

    return {
      success: true,
      message: "Delivery status updated successfully!",
    };
  } catch (error) {
    console.error("Error updating delivery status:", error);
    return badRequest({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to update delivery status",
    });
  }
};
