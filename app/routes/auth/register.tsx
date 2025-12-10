import {
  IconArrowRight,
  IconEyeClosed,
  IconEyeFilled,
  IconIdBadge2,
  IconLock,
  IconPhone,
  IconUser,
  IconUsers,
} from "@tabler/icons-react";
import { useState } from "react";
import { type ActionFunctionArgs, Link, useFetcher } from "react-router";
import { z } from "zod";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import { db } from "~/lib/prisma.server";
import { createUserSession } from "~/lib/session.server";
import {
  badRequest,
  createPasswordHash,
  safeRedirect,
} from "~/utils/hooks/misc.server";
import { type inferErrors, validateAction } from "~/utils/hooks/validation";
import { UserRole } from "~/utils/prisma-enums";
import { emailSchema, passwordSchema } from "~/utils/zod.schema";

const RegisterSchema = z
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
    role: z.nativeEnum(UserRole),
    ssn: z.string().optional(),
    redirectTo: z.string().trim().default("/"),
  })
  .superRefine((data, ctx) => {
    if (data.password !== data.confirmPassword) {
      return ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Passwords do not match",
        path: ["confirmPassword", "password"],
      });
    }

    // Require SSN for delivery boys
    if (data.role === UserRole.DELIVERY_BOY && !data.ssn) {
      return ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "SSN is required for delivery boys",
        path: ["ssn"],
      });
    }
  });

interface ActionData {
  fieldErrors: inferErrors<typeof RegisterSchema>;
}

export const action = async ({ request }: ActionFunctionArgs) => {
  const { fieldErrors, fields } = await validateAction(request, RegisterSchema);

  if (fieldErrors) {
    return badRequest<ActionData>({ fieldErrors });
  }

  const {
    email,
    password,
    redirectTo,
    firstName,
    lastName,
    phoneNumber,
    street,
    city,
    state,
    zipcode,
    dob,
    role,
    ssn,
  } = fields;

  // Check if user exists in any of the tables
  const [existingDeliveryBoy, existingCustomer] = await Promise.all([
    db.admin.findUnique({ where: { email } }),
    db.deliveryBoy.findUnique({ where: { email } }),
    db.customer.findUnique({ where: { email } }),
  ]);

  if (existingDeliveryBoy || existingCustomer) {
    return badRequest<ActionData>({
      fieldErrors: {
        email: "A user with this email already exists",
      },
    });
  }

  let insertedUser;

  if (role === UserRole.DELIVERY_BOY) {
    insertedUser = await db.deliveryBoy.create({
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
        ssn: ssn || "",
        dob: new Date(dob),
      },
    });
  } else if (role === UserRole.CUSTOMER) {
    insertedUser = await db.customer.create({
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
      },
    });
  } else if (role === UserRole.MANAGER) {
    insertedUser = await db.manager.create({
      data: {
        email,
        firstName,
        lastName,
        password: await createPasswordHash(password as string),
        phoneNo: phoneNumber,
        street,
        ssn: ssn || "",
        city,
        state,
        zipcode,
        dob: new Date(dob),
      },
    });
  } else {
    return badRequest<ActionData>({
      fieldErrors: {
        role: "Invalid role selected",
      },
    });
  }

  return createUserSession({
    redirectTo: safeRedirect(redirectTo),
    request,
    role: insertedUser.role,
    userId: insertedUser.id,
  });
};

export default function Register() {
  const fetcher = useFetcher<ActionData>();

  const [dob, setDob] = useState("");
  const [role, setRole] = useState<UserRole>(UserRole.CUSTOMER);
  const [ssn, setSsn] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  return (
    <div className="space-y-8">
      <div className="text-center space-y-4">
        <div className="mx-auto h-16 w-16 flex items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-pink-500 shadow-lg">
          <IconUsers className="h-8 w-8 text-white" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-gray-900">
            Join Fashion Store
          </h2>
          <p className="text-gray-600">
            Create your account and start your fashion journey
          </p>
        </div>
      </div>

      <fetcher.Form method="post" className="space-y-6">
        <div className="space-y-2 w-full">
          <Label htmlFor="role" className="text-sm font-medium text-gray-700">
            Account Type
          </Label>
          <Select
            name="role"
            value={role}
            defaultValue={UserRole.CUSTOMER}
            onValueChange={(value) => setRole(value as UserRole)}
          >
            <SelectTrigger className="h-12 border-gray-300 focus:border-purple-500 focus:ring-purple-500 rounded-xl w-full">
              <SelectValue placeholder="Select account type" />
            </SelectTrigger>
            <SelectContent className="w-full">
              {Object.values(UserRole)
                .filter((role) => role !== UserRole.ADMIN)
                .map((role) => (
                  <SelectItem key={role} value={role}>
                    {role.charAt(0).toUpperCase() + role.slice(1).toLowerCase()}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
          {fetcher.data?.fieldErrors?.role && (
            <p className="text-xs text-red-600 mt-1">
              {fetcher.data.fieldErrors.role}
            </p>
          )}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label
              htmlFor="firstName"
              className="text-sm font-medium text-gray-700"
            >
              First name
            </Label>
            <div className="relative">
              <div className="absolute inset-y-0 left-3 flex items-center">
                <IconIdBadge2 className="h-5 w-5 text-gray-400" />
              </div>
              <Input
                id="firstName"
                name="firstName"
                type="text"
                required
                className={`pl-10 h-12 border-gray-300 focus:border-purple-500 focus:ring-purple-500 rounded-xl ${
                  fetcher.data?.fieldErrors?.firstName ? "border-red-500" : ""
                }`}
              />
            </div>
            {fetcher.data?.fieldErrors?.firstName && (
              <p className="text-xs text-red-600 mt-1">
                {fetcher.data.fieldErrors.firstName}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="lastName"
              className="text-sm font-medium text-gray-700"
            >
              Last name
            </Label>
            <div className="relative">
              <div className="absolute inset-y-0 left-3 flex items-center">
                <IconIdBadge2 className="h-5 w-5 text-gray-400" />
              </div>
              <Input
                id="lastName"
                name="lastName"
                type="text"
                required
                className={`pl-10 h-12 border-gray-300 focus:border-purple-500 focus:ring-purple-500 rounded-xl ${
                  fetcher.data?.fieldErrors?.lastName ? "border-red-500" : ""
                }`}
              />
            </div>
            {fetcher.data?.fieldErrors?.lastName && (
              <p className="text-xs text-red-600 mt-1">
                {fetcher.data.fieldErrors.lastName}
              </p>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="email" className="text-sm font-medium text-gray-700">
            Email address
          </Label>
          <div className="relative">
            <div className="absolute inset-y-0 left-3 flex items-center">
              <IconUser className="h-5 w-5 text-gray-400" />
            </div>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              className={`pl-10 h-12 border-gray-300 focus:border-purple-500 focus:ring-purple-500 rounded-xl ${
                fetcher.data?.fieldErrors?.email ? "border-red-500" : ""
              }`}
            />
          </div>
          {fetcher.data?.fieldErrors?.email && (
            <p className="text-xs text-red-600 mt-1">
              {fetcher.data.fieldErrors.email}
            </p>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label
              htmlFor="password"
              className="text-sm font-medium text-gray-700"
            >
              Password
            </Label>
            <div className="relative">
              <div className="absolute inset-y-0 left-3 flex items-center">
                <IconLock className="h-5 w-5 text-gray-400" />
              </div>
              <Input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                required
                className={`pl-10 h-12 border-gray-300 focus:border-purple-500 focus:ring-purple-500 rounded-xl ${
                  fetcher.data?.fieldErrors?.password ? "border-red-500" : ""
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-3 flex items-center"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <IconEyeFilled className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                ) : (
                  <IconEyeClosed className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                )}
              </button>
            </div>
            {fetcher.data?.fieldErrors?.password && (
              <p className="text-xs text-red-600 mt-1">
                {fetcher.data.fieldErrors.password}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="confirmPassword"
              className="text-sm font-medium text-gray-700"
            >
              Confirm Password
            </Label>
            <div className="relative">
              <div className="absolute inset-y-0 left-3 flex items-center">
                <IconLock className="h-5 w-5 text-gray-400" />
              </div>
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                autoComplete="new-password"
                required
                className={`pl-10 h-12 border-gray-300 focus:border-purple-500 focus:ring-purple-500 rounded-xl ${
                  fetcher.data?.fieldErrors?.confirmPassword
                    ? "border-red-500"
                    : ""
                }`}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute inset-y-0 right-3 flex items-center"
                aria-label={
                  showConfirmPassword
                    ? "Hide confirm password"
                    : "Show confirm password"
                }
              >
                {showConfirmPassword ? (
                  <IconEyeFilled className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                ) : (
                  <IconEyeClosed className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                )}
              </button>
            </div>
            {fetcher.data?.fieldErrors?.confirmPassword && (
              <p className="text-xs text-red-600 mt-1">
                {fetcher.data.fieldErrors.confirmPassword}
              </p>
            )}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label
              htmlFor="phoneNumber"
              className="text-sm font-medium text-gray-700"
            >
              Phone number
            </Label>
            <div className="relative">
              <div className="absolute inset-y-0 left-3 flex items-center">
                <IconPhone className="h-5 w-5 text-gray-400" />
              </div>
              <Input
                id="phoneNumber"
                name="phoneNumber"
                type="tel"
                maxLength={10}
                className="pl-10 h-12 border-gray-300 focus:border-purple-500 focus:ring-purple-500 rounded-xl"
              />
            </div>
          </div>
        </div>

        {role === UserRole.DELIVERY_BOY ||
          (role === UserRole.MANAGER && (
            <div className="space-y-2">
              <Label
                htmlFor="ssn"
                className="text-sm font-medium text-gray-700"
              >
                SSN (Required for delivery boys)
              </Label>
              <div className="relative">
                <div className="absolute inset-y-0 left-3 flex items-center">
                  <IconIdBadge2 className="h-5 w-5 text-gray-400" />
                </div>
                <Input
                  id="ssn"
                  name="ssn"
                  type="text"
                  value={ssn}
                  maxLength={9}
                  onChange={(e) => setSsn(e.target.value)}
                  className="pl-10 h-12 border-gray-300 focus:border-purple-500 focus:ring-purple-500 rounded-xl"
                />
              </div>
              {fetcher.data?.fieldErrors?.ssn && (
                <p className="text-xs text-red-600 mt-1">
                  {fetcher.data.fieldErrors.ssn}
                </p>
              )}
            </div>
          ))}

        <div className="space-y-2">
          <Label className="text-sm font-medium text-gray-700">Address</Label>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-2">
              <Label htmlFor="street" className="text-xs text-gray-500">
                Street
              </Label>
              <Input
                id="street"
                name="street"
                type="text"
                className="h-10 border-gray-300 focus:border-purple-500 focus:ring-purple-500 rounded-md"
              />
              {fetcher.data?.fieldErrors?.street && (
                <p className="text-xs text-red-600 mt-1">
                  {fetcher.data.fieldErrors.street}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="city" className="text-xs text-gray-500">
                City
              </Label>
              <Input
                id="city"
                name="city"
                type="text"
                className="h-10 border-gray-300 focus:border-purple-500 focus:ring-purple-500 rounded-md"
              />
              {fetcher.data?.fieldErrors?.city && (
                <p className="text-xs text-red-600 mt-1">
                  {fetcher.data.fieldErrors.city}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="state" className="text-xs text-gray-500">
                State
              </Label>
              <Input
                id="state"
                name="state"
                type="text"
                className="h-10 border-gray-300 focus:border-purple-500 focus:ring-purple-500 rounded-md"
              />
              {fetcher.data?.fieldErrors?.state && (
                <p className="text-xs text-red-600 mt-1">
                  {fetcher.data.fieldErrors.state}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="zipcode" className="text-xs text-gray-500">
                Zipcode
              </Label>
              <Input
                id="zipcode"
                name="zipcode"
                type="text"
                maxLength={5}
                className="h-10 border-gray-300 focus:border-purple-500 focus:ring-purple-500 rounded-md"
              />
              {fetcher.data?.fieldErrors?.zipcode && (
                <p className="text-xs text-red-600 mt-1">
                  {fetcher.data.fieldErrors.zipcode}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="dob" className="text-sm font-medium text-gray-700">
            Date of birth
          </Label>
          <div className="relative">
            <Input
              id="dob"
              name="dob"
              type="date"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              className="w-full h-12 border-gray-300 focus:border-purple-500 focus:ring-purple-500 rounded-xl [color-scheme:light] text-gray-900 [&::-webkit-calendar-picker-indicator]:opacity-100 [&::-webkit-calendar-picker-indicator]:text-gray-600"
            />
          </div>
        </div>

        <Button
          type="submit"
          className="w-full h-12 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold rounded-xl flex items-center justify-center gap-2 hover:gap-3 transition-all duration-200 shadow-lg hover:shadow-xl"
        >
          {fetcher.state !== "idle" ? "Creating account..." : "Create account"}
          <IconArrowRight className="h-5 w-5" />
        </Button>
      </fetcher.Form>

      <div className="text-center">
        <p className="text-gray-600 text-sm">
          Already have an account?{" "}
          <Link
            to="/login"
            className="text-purple-600 hover:text-purple-700 font-semibold underline-offset-2 hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
