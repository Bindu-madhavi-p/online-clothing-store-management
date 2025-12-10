import { type ActionFunctionArgs } from "react-router";
import { z } from "zod";
import { db } from "~/lib/prisma.server";
import { badRequest, createPasswordHash } from "~/utils/hooks/misc.server";
import { type inferErrors, validateAction } from "~/utils/hooks/validation";
import { emailSchema, passwordSchema } from "~/utils/zod.schema";

export const AddManagerSchema = z
  .object({
    firstName: z.string().trim().min(1, "First name is required"),
    lastName: z.string().trim().min(1, "Last name is required"),
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: passwordSchema,
    phoneNumber: z.string().min(1, "Phone number is required"),
    street: z.string().min(1, "Street address is required"),
    city: z.string().min(1, "City is required"),
    state: z.string().min(1, "State is required"),
    zipcode: z.string().min(1, "Zipcode is required"),
    dob: z.string().min(1, "Date of birth is required"),
    ssn: z.string().min(1, "SSN is required"),
  })
  .superRefine((data, ctx) => {
    if (data.password !== data.confirmPassword) {
      return ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Passwords do not match",
        path: ["confirmPassword", "password"],
      });
    }
  });

export interface ActionData {
  fieldErrors: inferErrors<typeof AddManagerSchema>;
  success?: boolean;
}

export const action = async ({ request }: ActionFunctionArgs) => {
  const { fieldErrors, fields } = await validateAction(
    request,
    AddManagerSchema
  );

  if (fieldErrors) {
    return badRequest<ActionData>({ fieldErrors });
  }

  const {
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

  // Check if user exists in any of the tables
  const existingManager = await db.manager.findUnique({
    where: { email },
  });

  if (existingManager) {
    return badRequest<ActionData>({
      fieldErrors: {
        email: "A user with this email already exists",
      },
    });
  }

  // Create the manager
  await db.manager.create({
    data: {
      email,
      firstName,
      lastName,
      password: await createPasswordHash(password as string),
      phoneNo: phoneNumber,
      street,
      city,
      state,
      zipcode,
      dob: new Date(dob),
      ssn: ssn || "",
    },
  });

  return { success: true };
};
