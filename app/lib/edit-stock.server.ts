import { type ActionFunctionArgs } from "react-router";
import { db } from "~/lib/prisma.server";
import { badRequest } from "~/utils/hooks/misc.server";

export interface ActionData {
  success: boolean;
  message?: string;
}

export const action = async ({ request }: ActionFunctionArgs) => {
  try {
    const formData = await request.formData();
    const productId = formData.get("productId") as string;

    if (!productId) {
      return badRequest({
        success: false,
        message: "Product ID is required",
      });
    }

    // Get all variants for this product
    const variants = await db.productVariant.findMany({
      where: { productId },
      select: { id: true },
    });

    const variantIds = variants.map((v) => v.id);

    // Extract quantities from form data
    const quantities: Record<string, number> = {};
    for (const variantId of variantIds) {
      const quantityKey = `quantity_${variantId}`;
      const quantityValue = formData.get(quantityKey);
      if (quantityValue !== null) {
        const quantity = parseInt(quantityValue.toString(), 10);
        if (isNaN(quantity) || quantity < 0) {
          return badRequest({
            success: false,
            message: `Invalid quantity for variant ${variantId}`,
          });
        }
        quantities[variantId] = quantity;
      }
    }

    // Update each variant's quantity
    const updatePromises = variantIds.map((variantId) => {
      const quantity = quantities[variantId] || 0;
      return db.productVariant.update({
        where: { id: variantId },
        data: { quantity },
      });
    });

    await Promise.all(updatePromises);

    return {
      success: true,
      message: "Stock quantities updated successfully!",
    };
  } catch (error) {
    console.error("Error updating stock quantities:", error);
    return badRequest({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to update stock quantities",
    });
  }
};
