import { type ActionFunctionArgs, data } from "react-router";
import { z } from "zod";
import { returnCustomerOrder } from "~/lib/order.server";
import { getUserId } from "~/lib/session.server";
import { validateAction } from "~/utils/hooks/validation";
import { ReturnMethod } from "~/utils/prisma-enums";

const ReturnOrderSchema = z.object({
  orderId: z.string().min(1, "Order ID is required"),
  returnMethod: z.nativeEnum(ReturnMethod, {
    errorMap: () => ({ message: "Valid return method is required" }),
  }),
  returnReason: z.string().min(1, "Return reason is required"),
});

export interface ActionData {
  success: boolean;
  message?: string;
}

export const action = async ({ request }: ActionFunctionArgs) => {
  const { fields, fieldErrors } = await validateAction(
    request,
    ReturnOrderSchema
  );

  if (fieldErrors) {
    return data({ fieldErrors, success: false }, { status: 400 });
  }

  try {
    const userId = await getUserId(request);
    if (!userId) {
      return data(
        { success: false, message: "You must be logged in to return orders" },
        { status: 401 }
      );
    }

    await returnCustomerOrder(
      fields.orderId,
      userId,
      fields.returnMethod,
      fields.returnReason
    );

    return data({
      success: true,
      message: "Return request submitted successfully!",
    });
  } catch (error) {
    console.error("Error returning order:", error);
    return data(
      {
        success: false,
        message:
          error instanceof Error ? error.message : "Failed to return order",
      },
      { status: 400 }
    );
  }
};
