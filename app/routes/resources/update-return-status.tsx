import { type ActionFunctionArgs, data } from "react-router";
import { z } from "zod";
import { db } from "~/lib/prisma.server";
import { validateAction } from "~/utils/hooks/validation";
import { ReturnStatus } from "~/utils/prisma-enums";

const UpdateReturnStatusSchema = z.object({
  orderId: z.string().min(1, "Order ID is required"),
  returnStatus: z.nativeEnum(ReturnStatus, {
    errorMap: () => ({ message: "Valid return status is required" }),
  }),
});

export interface ActionData {
  success: boolean;
  message?: string;
}

export const action = async ({ request }: ActionFunctionArgs) => {
  const { fields, fieldErrors } = await validateAction(
    request,
    UpdateReturnStatusSchema
  );

  if (fieldErrors) {
    return data({ fieldErrors, success: false }, { status: 400 });
  }

  try {
    // Check if order exists and has a return status
    const order = await db.order.findUnique({
      where: { id: fields.orderId },
    });

    if (!order) {
      return data(
        { success: false, message: "Order not found" },
        { status: 404 }
      );
    }

    if (!order.returnStatus) {
      return data(
        { success: false, message: "Order does not have a return request" },
        { status: 400 }
      );
    }

    // Update the return status
    await db.order.update({
      where: { id: fields.orderId },
      data: { returnStatus: fields.returnStatus },
    });

    return data({
      success: true,
      message: "Return status updated successfully!",
    });
  } catch (error) {
    console.error("Error updating return status:", error);
    return data(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Failed to update return status",
      },
      { status: 400 }
    );
  }
};
