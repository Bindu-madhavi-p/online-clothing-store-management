import {
  IconShirt,
  IconShoppingCart,
  IconUsersGroup,
} from "@tabler/icons-react";
import { Outlet, type LoaderFunctionArgs } from "react-router";
import {
  DashboardSidebar,
  type DashboardNavItem,
} from "~/components/dashboard-sidebar";
import { requireUserId, validateUserRole } from "~/lib/session.server";
import { UserRole } from "~/utils/prisma-enums";

const managerNavItems: DashboardNavItem[] = [
  {
    title: "Products",
    url: "/manager/products",
    icon: IconShirt,
  },
  {
    title: "Orders",
    url: "/manager/orders",
    icon: IconShoppingCart,
  },
  {
    title: "Delivery Boys",
    url: "/manager/delivery-boys",
    icon: IconUsersGroup,
  },
];

export const loader = async ({ request }: LoaderFunctionArgs) => {
  await requireUserId(request);
  await validateUserRole(request, UserRole.MANAGER);
  return null;
};

export default function ManagerLayout() {
  return (
    <div className="flex h-screen bg-gray-50">
      <DashboardSidebar
        navItems={managerNavItems}
        roleLabel="Manager Panel"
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
