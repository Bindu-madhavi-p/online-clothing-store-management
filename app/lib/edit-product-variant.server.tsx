import { type ActionFunctionArgs } from "react-router";
import { z } from "zod";
import { db } from "~/lib/prisma.server";
import { badRequest } from "~/utils/hooks/misc.server";
import { type inferErrors, validateAction } from "~/utils/hooks/validation";
import { Size, Color, TargetAudience } from "~/utils/prisma-enums";

const EditProductVariantSchema = z.object({
  id: z.string().min(1, "ID is required"),
  size: z.nativeEnum(Size, {
    errorMap: () => ({ message: "Please select a valid size" }),
  }),
  color: z.nativeEnum(Color, {
    errorMap: () => ({ message: "Please select a valid color" }),
  }),
  price: z.coerce.number().min(0, "Price must be positive"),
  quantity: z.coerce.number().min(0, "Quantity must be positive"),
  guarantee: z.coerce.number().min(1, "Guarantee must be at least 1 month"),
  targetAudience: z.nativeEnum(TargetAudience, {
    errorMap: () => ({ message: "Please select a valid target audience" }),
  }),
});

export interface ActionData {
  fieldErrors?: inferErrors<typeof EditProductVariantSchema>;
  success: boolean;
  message?: string;
}

export const action = async ({ request }: ActionFunctionArgs) => {
  const { fields, fieldErrors } = await validateAction(
    request,
    EditProductVariantSchema
  );

  if (fieldErrors) {
    return badRequest({ fieldErrors, success: false });
  }

  try {
    await db.productVariant.update({
      where: {
        id: fields.id,
      },
      data: {
        size: fields.size,
        color: fields.color,
        price: fields.price,
        quantity: fields.quantity,
        guarantee: fields.guarantee,
        targetAudience: fields.targetAudience,
      },
    });

    return {
      success: true,
      message: "Product variant updated successfully!",
    };
  } catch (error) {
    console.error("Error updating product variant:", error);
    return badRequest({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to update the product variant",
    });
  }
};
