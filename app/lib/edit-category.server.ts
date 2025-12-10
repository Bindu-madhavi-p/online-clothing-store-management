import { type ActionFunctionArgs } from "react-router";
import { z } from "zod";
import { db } from "~/lib/prisma.server";
import { badRequest } from "~/utils/hooks/misc.server";
import { type inferErrors, validateAction } from "~/utils/hooks/validation";

const EditCategorySchema = z.object({
  id: z.string().min(1, "ID is required"),
  name: z.string().min(1, "Category name is required"),
});

export interface ActionData {
  fieldErrors?: inferErrors<typeof EditCategorySchema>;
  success: boolean;
  message?: string;
}

export const action = async ({ request }: ActionFunctionArgs) => {
  const { fields, fieldErrors } = await validateAction(
    request,
    EditCategorySchema
  );

  if (fieldErrors) {
    return badRequest({ fieldErrors, success: false });
  }

  try {
    await db.category.update({
      where: {
        id: fields.id,
      },
      data: {
        name: fields.name,
      },
    });

    return {
      success: true,
      message: "Category updated successfully!",
    };
  } catch (error) {
    console.error("Error updating category:", error);
    return badRequest({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to update the category",
    });
  }
};
