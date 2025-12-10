import {
  IconCategory,
  IconShirt,
  IconShoppingCart,
  IconTruckDelivery,
  IconUsersGroup,
} from "@tabler/icons-react";
import { Outlet, type LoaderFunctionArgs } from "react-router";
import {
  DashboardSidebar,
  type DashboardNavItem,
} from "~/components/dashboard-sidebar";
import { requireUserId, validateUserRole } from "~/lib/session.server";
import { UserRole } from "~/utils/prisma-enums";

const adminNavItems: DashboardNavItem[] = [
  {
    title: "Products",
    url: "/admin/products",
    icon: IconShirt,
  },
  {
    title: "Categories",
    url: "/admin/categories",
    icon: IconCategory,
  },
  {
    title: "Orders",
    url: "/admin/orders",
    icon: IconShoppingCart,
  },
  {
    title: "Customers",
    url: "/admin/customers",
    icon: IconUsersGroup,
  },
  {
    title: "Delivery Boys",
    url: "/admin/delivery-boys",
    icon: IconTruckDelivery,
  },
  {
    title: "Managers",
    url: "/admin/managers",
    icon: IconUsersGroup,
  },
];

export const loader = async ({ request }: LoaderFunctionArgs) => {
  await requireUserId(request);
  await validateUserRole(request, UserRole.ADMIN);
  return null;
};

export default function AdminLayout() {
  return (
    <div className="flex h-screen bg-gray-50">
      <DashboardSidebar
        navItems={adminNavItems}
        roleLabel="Admin Panel"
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
