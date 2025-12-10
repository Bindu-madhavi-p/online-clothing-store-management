import { type ActionFunctionArgs } from "react-router";
import { z } from "zod";
import { db } from "~/lib/prisma.server";
import { badRequest } from "~/utils/hooks/misc.server";
import { type inferErrors, validateAction } from "~/utils/hooks/validation";

const DeleteCategorySchema = z.object({
  id: z.string().min(1, "ID is required"),
});

export interface ActionData {
  fieldErrors?: inferErrors<typeof DeleteCategorySchema>;
  success: boolean;
  message?: string;
}

export const action = async ({ request }: ActionFunctionArgs) => {
  const { fields, fieldErrors } = await validateAction(
    request,
    DeleteCategorySchema
  );

  if (fieldErrors) {
    return badRequest({ fieldErrors, success: false });
  }

  try {
    await db.category.delete({
      where: {
        id: fields.id,
      },
    });

    return {
      success: true,
      message: "Category deleted successfully!",
    };
  } catch (error) {
    console.error("Error deleting category:", error);
    return badRequest({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to delete the category",
    });
  }
};
