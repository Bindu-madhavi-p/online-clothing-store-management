import { type ActionFunctionArgs } from "react-router";
import { z } from "zod";
import { db } from "~/lib/prisma.server";
import { badRequest } from "~/utils/hooks/misc.server";
import { type inferErrors, validateAction } from "~/utils/hooks/validation";

const DeleteProductSchema = z.object({
  id: z.string().min(1, "ID is required"),
});

export interface ActionData {
  fieldErrors?: inferErrors<typeof DeleteProductSchema>;
  success: boolean;
  message?: string;
}

export const action = async ({ request }: ActionFunctionArgs) => {
  const { fields, fieldErrors } = await validateAction(
    request,
    DeleteProductSchema
  );

  if (fieldErrors) {
    return badRequest({ fieldErrors, success: false });
  }

  try {
    await db.$transaction(async (tx) => {
      await tx.product.delete({
        where: {
          id: fields.id,
        },
      });

      await tx.productVariant.deleteMany({
        where: {
          productId: fields.id,
        },
      });
    });

    return {
      success: true,
      message: "Product deleted successfully!",
    };
  } catch (error) {
    console.error("Error deleting product:", error);
    return badRequest({
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to delete the product",
    });
  }
};
