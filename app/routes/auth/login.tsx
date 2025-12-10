import {
  IconArrowRight,
  IconEyeClosed,
  IconEyeFilled,
  IconLoader2,
  IconLock,
  IconUser,
} from "@tabler/icons-react";
import { useState } from "react";
import { type ActionFunctionArgs, Link, useFetcher } from "react-router";
import { z } from "zod";
import { Button } from "~/components/ui/button";
import { Checkbox } from "~/components/ui/checkbox";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { verifyLogin } from "~/lib/auth.server";
import { createUserSession } from "~/lib/session.server";
import { badRequest, safeRedirect } from "~/utils/hooks/misc.server";
import { type inferErrors, validateAction } from "~/utils/hooks/validation";

const LoginSchema = z.object({
  email: z.string().trim().min(3, "Email is required"),
  password: z.string().min(1, "Password is required"),
  redirectTo: z.string().trim().default("/"),
  remember: z.enum(["on"]).optional(),
});

interface ActionData {
  fieldErrors?: inferErrors<typeof LoginSchema>;
  message?: string;
}

export type SearchParams = {
  redirectTo?: string;
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const { fieldErrors, fields } = await validateAction(request, LoginSchema);

  if (fieldErrors) {
    return badRequest<ActionData>({ fieldErrors });
  }

  const { email, password, redirectTo, remember } = fields;

  const user = await verifyLogin(email, password);

  if (!user) {
    return badRequest<ActionData>({
      fieldErrors: {
        password: "Invalid username or password",
      },
    });
  }

  return createUserSession({
    redirectTo: safeRedirect(redirectTo),
    remember: remember === "on" ? true : false,
    request,
    role: user.role,
    userId: user.id,
  });
};

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const fetcher = useFetcher<ActionData>();

  return (
    <div className="space-y-8">
      <div className="text-center space-y-4">
        <div className="mx-auto h-16 w-16 flex items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-pink-500 shadow-lg">
          <svg
            className="h-8 w-8 text-white"
            fill="currentColor"
            viewBox="0 0 24 24"
          >
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
          </svg>
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-gray-900">Welcome back</h2>
          <p className="text-gray-600">
            Sign in to your account to continue shopping
          </p>
        </div>
      </div>

      <fetcher.Form method="post" className="space-y-6">
        <div className="space-y-4">
          <div className="space-y-2">
            <Label
              htmlFor="email"
              className="text-sm font-medium text-gray-700"
            >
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
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-10 h-12 border-gray-300 focus:border-purple-500 focus:ring-purple-500 rounded-xl"
                placeholder="Enter your email"
              />

              {fetcher.data?.fieldErrors?.email && (
                <p className="mt-2 text-sm text-red-600">
                  {fetcher.data.fieldErrors.email}
                </p>
              )}
            </div>
          </div>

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
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-10 h-12 border-gray-300 focus:border-purple-500 focus:ring-purple-500 rounded-xl"
                placeholder="Enter your password"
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
              <p className="mt-2 text-sm text-red-600">
                {fetcher.data.fieldErrors.password}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Checkbox id="remember" name="remember" className="rounded" />
            <Label htmlFor="remember" className="text-sm text-gray-600">
              Remember me
            </Label>
          </div>
        </div>

        <Button
          type="submit"
          className="w-full h-12 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold rounded-xl flex items-center justify-center gap-2 hover:gap-3 transition-all duration-200 shadow-lg hover:shadow-xl"
        >
          {fetcher.state !== "idle" ? (
            <IconLoader2 className="h-5 w-5 animate-spin" />
          ) : (
            <div className="flex items-center gap-2">
              Sign in
              <IconArrowRight className="h-5 w-5" />
            </div>
          )}
        </Button>
      </fetcher.Form>

      <div className="text-center">
        <p className="text-gray-600 text-sm">
          Don't have an account?{" "}
          <Link
            to="/register"
            className="text-purple-600 hover:text-purple-700 font-semibold underline-offset-2 hover:underline"
          >
            Create account
          </Link>
        </p>
      </div>
    </div>
  );
}
