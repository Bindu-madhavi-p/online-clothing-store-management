import { type ActionFunctionArgs } from "react-router";
import { z } from "zod";
import { assignDeliveryPerson } from "~/lib/admin-order.server";
import { badRequest } from "~/utils/hooks/misc.server";
import { type inferErrors, validateAction } from "~/utils/hooks/validation";

const AssignDeliveryPartnerSchema = z.object({
  orderId: z.string().min(1, "Order ID is required"),
  deliveryPersonId: z.string().min(1, "Delivery person ID is required"),
});

export interface ActionData {
  fieldErrors?: inferErrors<typeof AssignDeliveryPartnerSchema>;
  success: boolean;
  message?: string;
}

export const action = async ({ request }: ActionFunctionArgs) => {
  const { fields, fieldErrors } = await validateAction(
    request,
    AssignDeliveryPartnerSchema
  );

  if (fieldErrors) {
    return badRequest({ fieldErrors, success: false });
  }

  try {
    await assignDeliveryPerson(fields.orderId, fields.deliveryPersonId);

    return {
      success: true,
      message: "Delivery partner assigned successfully!",
    };
  } catch (error) {
    console.error("Error assigning delivery partner:", error);
    return badRequest({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to assign delivery partner",
    });
  }
};
