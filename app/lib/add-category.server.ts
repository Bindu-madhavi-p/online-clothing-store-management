import { type ActionFunctionArgs } from "react-router";
import { z } from "zod";
import { db } from "~/lib/prisma.server";
import { badRequest } from "~/utils/hooks/misc.server";
import { type inferErrors, validateAction } from "~/utils/hooks/validation";

const AddCategorySchema = z.object({
  name: z.string().min(1, "Category name is required"),
});

export interface ActionData {
  fieldErrors?: inferErrors<typeof AddCategorySchema>;
  success: boolean;
  message?: string;
}

export const action = async ({ request }: ActionFunctionArgs) => {
  const { fields, fieldErrors } = await validateAction(
    request,
    AddCategorySchema
  );

  if (fieldErrors) {
    return badRequest({ fieldErrors, success: false });
  }

  try {
    await db.category.create({
      data: {
        name: fields.name,
      },
    });

    return {
      success: true,
      message: "Category added successfully!",
    };
  } catch (error) {
    console.error("Error adding category:", error);
    return badRequest({
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to add the category",
    });
  }
};
