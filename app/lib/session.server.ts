import type { Admin, DeliveryBoy, Customer, Manager } from "@prisma/client";
import { createCookieSessionStorage, redirect } from "react-router";
import { match } from "ts-pattern";

import { getUserById, type UserReturn } from "~/lib/auth.server";
import { serverEnv } from "~/lib/env.server";
import { UserRole } from "~/utils/prisma-enums";

type AnyUser = Admin | DeliveryBoy | Customer | Manager;

export const sessionStorage = createCookieSessionStorage({
  cookie: {
    httpOnly: true,
    maxAge: 0,
    name: "__clothing_store",
    path: "/",
    sameSite: "lax",
    secrets: [serverEnv.SESSION_SECRET],
    secure: process.env.NODE_ENV === "production",
  },
});

export const USER_SESSION_KEY = "userId";
const USER_ROLE_KEY = "userRole";
const fourteenDaysInSeconds = 60 * 60 * 24 * 14;
const thirtyDaysInSeconds = 60 * 60 * 24 * 30;

export async function getSession(request: Request) {
  const cookie = request.headers.get("Cookie");
  return sessionStorage.getSession(cookie);
}

/**
 * Returns the userId from the session.
 */
export async function getUserId(
  request: Request
): Promise<AnyUser["id"] | undefined> {
  const session = await getSession(request);
  const userId = session.get(USER_SESSION_KEY);
  return userId;
}

/**
 * Returns the userRole from the session.
 */
export async function getUserRole(
  request: Request
): Promise<UserRole | undefined> {
  const session = await getSession(request);
  const userRole = session.get(USER_ROLE_KEY);
  return userRole;
}

export async function getUser(request: Request): Promise<UserReturn | null> {
  const userId = await getUserId(request);
  if (userId === undefined) {
    return null;
  }

  try {
    const user = await getUserById(userId);
    if (user) {
      return user;
    }

    // If user not found, log them out
    // Check if error is already a redirect response to prevent loops
    const logoutResponse = await logout(request);
    throw logoutResponse;
  } catch (error) {
    console.error("Error getting user:", error);

    // If the error is already a redirect, don't wrap it in another redirect
    if (error instanceof Response && error.status === 302) {
      throw error;
    }

    throw redirect("/login");
  }
}

export async function requireUserId(
  request: Request,
  redirectTo: string = new URL(request.url).pathname
) {
  const userId = await getUserId(request);
  if (!userId) {
    throw redirect(`/login?redirectTo=${redirectTo}`);
  }

  return userId;
}

export async function requireUser(
  request: Request,
  redirectTo: string = new URL(request.url).pathname
) {
  const userId = await requireUserId(request, redirectTo);
  const user = await getUserById(userId);
  if (user) {
    return user;
  }

  throw await logout(request);
}

export async function createUserSession({
  redirectTo,
  remember = false,
  request,
  role,
  userId,
}: {
  redirectTo: string;
  remember?: boolean;
  request: Request;
  role: UserRole;
  userId: AnyUser["id"];
}) {
  const session = await getSession(request);
  session.set(USER_SESSION_KEY, userId);
  session.set(USER_ROLE_KEY, role);

  return redirect(redirectTo, {
    headers: {
      "Set-Cookie": await sessionStorage.commitSession(session, {
        maxAge: remember ? thirtyDaysInSeconds : fourteenDaysInSeconds,
      }),
    },
  });
}

export async function logout(request: Request) {
  const session = await getSession(request);

  // // For some reason destroySession isn't removing session keys
  // // So, unsetting the keys manually
  // session.unset(USER_SESSION_KEY);
  // session.unset(USER_ROLE_KEY);

  return redirect("/login", {
    headers: {
      "Set-Cookie": await sessionStorage.destroySession(session),
    },
  });
}

export async function validateUserRole(
  request: Request,
  role: UserRole | null
): Promise<Response | void> {
  const existingUserRole = await getUserRole(request);

  // If no user is logged in
  if (!existingUserRole) {
    // If this is an auth route (role === null), allow access by returning void
    if (role === null) {
      return;
    }
    // Otherwise redirect to login by returning a Response
    return redirect("/login");
  }

  // If user is logged in and trying to access auth routes
  if (role === null) {
    // Redirect to their role-based route by returning a Response
    return redirectUser(existingUserRole);
  }

  // If user is trying to access a role-specific route
  if (existingUserRole !== role) {
    // Redirect to their role-based route by returning a Response
    return redirectUser(existingUserRole);
  }

  // If user's role matches the required role, allow access by returning void
  return;
}

const redirectUser = (role: UserRole) => {
  return match(role)
    .with(UserRole.ADMIN, () => {
      throw redirect("/admin");
    })
    .with(UserRole.DELIVERY_BOY, () => {
      throw redirect("/delivery-boy");
    })
    .with(UserRole.MANAGER, () => {
      throw redirect("/manager");
    })
    .with(UserRole.CUSTOMER, () => {
      throw redirect("/");
    })
    .exhaustive();
};
