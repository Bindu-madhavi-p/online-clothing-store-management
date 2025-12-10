import { useRouteLoaderData, useSubmit } from "react-router";

import { useCart } from "~/context/cart-context";
import { UserRole } from "~/utils/prisma-enums";

export function useUser() {
  const { user } = useRouteLoaderData("root");

  if (!user) {
    throw new Error("No user found");
  }

  return user;
}

export const useAuth = () => {
  const submit = useSubmit();
  const user = useUser();
  const { clearCart } = useCart();

  const isDeliveryBoy = user.role === UserRole.DELIVERY_BOY;
  const isAdmin = user.role === UserRole.ADMIN;
  const isCustomer = user.role === UserRole.CUSTOMER;
  const isManager = user.role === UserRole.MANAGER;

  const signOut = () => {
    // Clear cart before logout
    clearCart();
    return submit(null, {
      action: "/logout",
      method: "POST",
      navigate: false,
    });
  };

  const name = `${user.firstName} ${user.lastName}`;

  return {
    signOut,
    isDeliveryBoy,
    isAdmin,
    isCustomer,
    isManager,
    user: {
      ...user,
      name,
    },
  };
};
