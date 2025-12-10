import { type ActionFunctionArgs } from "react-router";
import { z } from "zod";
import { db } from "~/lib/prisma.server";
import { badRequest } from "~/utils/hooks/misc.server";
import { type inferErrors, validateAction } from "~/utils/hooks/validation";
import { ClothType } from "@prisma/client";

const EditProductSchema = z.object({
  id: z.string().min(1, "ID is required"),
  name: z.string().min(1, "Name is required"),
  description: z.string().min(1, "Description is required"),
  image: z.string().min(1, "Image URL is required"),
  type: z.nativeEnum(ClothType, {
    errorMap: () => ({ message: "Please select a valid material type" }),
  }),
  categoryId: z.string().optional(),
});

export interface ActionData {
  fieldErrors?: inferErrors<typeof EditProductSchema>;
  success: boolean;
  message?: string;
}

export const action = async ({ request }: ActionFunctionArgs) => {
  const { fields, fieldErrors } = await validateAction(
    request,
    EditProductSchema
  );

  if (fieldErrors) {
    return badRequest({ fieldErrors, success: false });
  }

  try {
    await db.product.update({
      where: {
        id: fields.id,
      },
      data: {
        name: fields.name,
        description: fields.description,
        image: fields.image,
        type: fields.type,
        categoryId:
          fields.categoryId === "none" ? null : fields.categoryId || null,
      },
    });

    return {
      success: true,
      message: "Product updated successfully!",
    };
  } catch (error) {
    console.error("Error updating product:", error);
    return badRequest({
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to update the product",
    });
  }
};
