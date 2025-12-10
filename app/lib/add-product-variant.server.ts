import { type ActionFunctionArgs } from "react-router";
import { z } from "zod";
import { db } from "~/lib/prisma.server";
import { badRequest } from "~/utils/hooks/misc.server";
import { type inferErrors, validateAction } from "~/utils/hooks/validation";
import { Size, Color, TargetAudience } from "~/utils/prisma-enums";

const AddProductVariantSchema = z.object({
  productId: z.string().min(1, "Product ID is required"),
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
  fieldErrors?: inferErrors<typeof AddProductVariantSchema>;
  success: boolean;
  message?: string;
}

export const action = async ({ request }: ActionFunctionArgs) => {
  const { fields, fieldErrors } = await validateAction(
    request,
    AddProductVariantSchema
  );

  if (fieldErrors) {
    return badRequest({ fieldErrors, success: false });
  }

  try {
    await db.productVariant.create({
      data: {
        productId: fields.productId,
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
      message: "Product variant added successfully!",
    };
  } catch (error) {
    console.error("Error adding product variant:", error);
    return badRequest({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to add the product variant",
    });
  }
};
