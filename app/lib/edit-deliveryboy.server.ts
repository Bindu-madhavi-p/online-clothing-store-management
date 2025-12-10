import type { Prisma } from "@prisma/client";
import { type ActionFunctionArgs } from "react-router";
import { z } from "zod";
import { db } from "~/lib/prisma.server";
import { badRequest, createPasswordHash } from "~/utils/hooks/misc.server";
import { type inferErrors, validateAction } from "~/utils/hooks/validation";
import { emailSchema } from "~/utils/zod.schema";

export const EditDeliveryBoySchema = z
  .object({
    id: z.string().min(1, "Delivery Boy ID is required"),
    firstName: z.string().trim().min(1, "First name is required"),
    lastName: z.string().trim().min(1, "Last name is required"),
    email: emailSchema,
    password: z.string().optional(),
    confirmPassword: z.string().optional(),
    phoneNumber: z.string().min(1, "Phone number is required"),
    street: z.string().min(1, "Street address is required"),
    city: z.string().min(1, "City is required"),
    state: z.string().min(1, "State is required"),
    zipcode: z.string().min(1, "Zipcode is required"),
    dob: z.string().min(1, "Date of birth is required"),
    ssn: z.string().min(1, "SSN is required"),
  })
  .superRefine((data, ctx) => {
    // Only validate password if both password and confirmPassword are provided
    if (data.password && data.confirmPassword) {
      if (data.password !== data.confirmPassword) {
        return ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Passwords do not match",
          path: ["confirmPassword", "password"],
        });
      }

      // Validate password strength if password is being updated
      if (data.password.length < 8) {
        return ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Password must be at least 8 characters long",
          path: ["password"],
        });
      }
    }
  });

export interface ActionData {
  fieldErrors: inferErrors<typeof EditDeliveryBoySchema>;
  success?: boolean;
}

export const action = async ({ request }: ActionFunctionArgs) => {
  const { fieldErrors, fields } = await validateAction(
    request,
    EditDeliveryBoySchema
  );

  if (fieldErrors) {
    return badRequest<ActionData>({ fieldErrors });
  }

  const {
    id,
    email,
    password,
    firstName,
    lastName,
    phoneNumber,
    street,
    city,
    state,
    zipcode,
    dob,
    ssn,
  } = fields;

  // Check if email already exists for a different delivery boy
  const existingDeliveryBoy = await db.deliveryBoy.findFirst({
    where: {
      email,
      NOT: { id },
    },
  });

  if (existingDeliveryBoy) {
    return badRequest<ActionData>({
      fieldErrors: {
        email: "A user with this email already exists",
      },
    });
  }

  // Prepare update data
  const updateData: Prisma.DeliveryBoyUpdateInput = {
    email,
    firstName,
    lastName,
    phoneNo: phoneNumber,
    street,
    city,
    state,
    zipcode,
    dob: new Date(dob),
    ssn: ssn || "",
  };

  // Only update password if provided
  if (password && password.trim()) {
    updateData.password = await createPasswordHash(password);
  }

  // Update the delivery boy
  await db.deliveryBoy.update({
    where: { id },
    data: updateData,
  });

  return { success: true };
};
