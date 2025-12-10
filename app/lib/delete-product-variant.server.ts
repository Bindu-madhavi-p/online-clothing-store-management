import { type ActionFunctionArgs } from "react-router";
import { z } from "zod";
import { db } from "~/lib/prisma.server";
import { badRequest } from "~/utils/hooks/misc.server";
import { type inferErrors, validateAction } from "~/utils/hooks/validation";

const DeleteProductVariantSchema = z.object({
  id: z.string().min(1, "ID is required"),
});

export interface ActionData {
  fieldErrors?: inferErrors<typeof DeleteProductVariantSchema>;
  success: boolean;
  message?: string;
}

export const action = async ({ request }: ActionFunctionArgs) => {
  const { fields, fieldErrors } = await validateAction(
    request,
    DeleteProductVariantSchema
  );

  if (fieldErrors) {
    return badRequest({ fieldErrors, success: false });
  }

  try {
    await db.productVariant.delete({
      where: {
        id: fields.id,
      },
    });

    return {
      success: true,
      message: "Product variant deleted successfully!",
    };
  } catch (error) {
    console.error("Error deleting product variant:", error);
    return badRequest({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to delete the product variant",
    });
  }
};
