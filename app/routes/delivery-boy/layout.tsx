import { IconShirt, IconShoppingCart } from "@tabler/icons-react";
import { Outlet, type LoaderFunctionArgs } from "react-router";
import {
  DashboardSidebar,
  type DashboardNavItem,
} from "~/components/dashboard-sidebar";
import { requireUserId, validateUserRole } from "~/lib/session.server";
import { UserRole } from "~/utils/prisma-enums";

const deliveryBoyNavItems: DashboardNavItem[] = [
  {
    title: "Products",
    url: "/delivery-boy/products",
    icon: IconShirt,
  },
  {
    title: "Orders",
    url: "/delivery-boy/orders",
    icon: IconShoppingCart,
  },
];

export const loader = async ({ request }: LoaderFunctionArgs) => {
  await requireUserId(request);
  await validateUserRole(request, UserRole.DELIVERY_BOY);
  return null;
};

export default function DeliveryBoyLayout() {
  return (
    <div className="flex h-screen bg-gray-50">
      <DashboardSidebar
        navItems={deliveryBoyNavItems}
        roleLabel="Delivery Boy Panel"
        className="border-r border-gray-200 shadow-lg"
      />
      <main className="flex-1 overflow-auto">
        <div className="container mx-auto p-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
