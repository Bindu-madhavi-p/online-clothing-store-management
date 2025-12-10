import { IconSearch, IconShoppingCart } from "@tabler/icons-react";
import {
  Link,
  type LoaderFunctionArgs,
  Outlet,
  useLocation,
} from "react-router";
import { NavUser } from "~/components/nav-user";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { requireUserId, validateUserRole } from "~/lib/session.server";
import { UserRole } from "~/utils/prisma-enums";
import { useCart } from "~/context/cart-context";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  await requireUserId(request);
  await validateUserRole(request, UserRole.CUSTOMER);
  return null;
};

export default function CustomerLayout() {
  const location = useLocation();
  const { state } = useCart();

  const navItems = [
    { name: "Home", href: "/" },
    { name: "Orders", href: "/orders" },
    { name: "Payment History", href: "/payment-history" },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Navigation Bar */}
      <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo and Brand */}
            <div className="flex items-center space-x-8">
              <Link to="/" className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                  <IconShoppingCart className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-bold text-gray-900">
                  Fashion Store
                </span>
              </Link>

              {/* Navigation Links */}
              <div className="hidden md:flex items-center space-x-8">
                {navItems.map((item) => {
                  const isActive = location.pathname === item.href;
                  return (
                    <Link
                      key={item.name}
                      to={item.href}
                      className={`text-sm font-medium transition-colors duration-200 ${
                        isActive
                          ? "text-purple-600 border-b-2 border-purple-600 pb-1"
                          : "text-gray-600 hover:text-purple-600"
                      }`}
                    >
                      {item.name}
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Right Side Actions */}
            <div className="flex items-center space-x-4">
              {/* Mobile Search Button */}
              <Button
                variant="ghost"
                size="sm"
                className="lg:hidden text-gray-600 hover:text-purple-600"
              >
                <IconSearch className="h-5 w-5" />
              </Button>

              {/* Shopping Cart */}
              <Button
                variant="ghost"
                size="sm"
                className="text-gray-600 hover:text-purple-600 relative"
                asChild
              >
                <Link to="/cart">
                  <IconShoppingCart className="h-5 w-5" />
                  {state.itemCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                      {state.itemCount}
                    </span>
                  )}
                </Link>
              </Button>

              {/* User Menu */}
              <div className="relative">
                <NavUser />
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="lg:hidden border-t border-gray-200 bg-white">
          <div className="px-4 py-2">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <IconSearch className="h-5 w-5 text-gray-400" />
              </div>
              <Input
                type="text"
                placeholder="Search for products..."
                className="pl-10 h-10 border-gray-300 focus:border-purple-500 focus:ring-purple-500 rounded-full"
              />
            </div>
          </div>
          <div className="px-4 py-2 border-t border-gray-200">
            <div className="flex space-x-8 overflow-x-auto">
              {navItems.map((item) => {
                const isActive = location.pathname === item.href;
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={`text-sm font-medium whitespace-nowrap transition-colors duration-200 ${
                      isActive
                        ? "text-purple-600 border-b-2 border-purple-600 pb-1"
                        : "text-gray-600 hover:text-purple-600"
                    }`}
                  >
                    {item.name}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <p className="text-center text-sm text-gray-600">
            © 2024 Fashion Store. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
