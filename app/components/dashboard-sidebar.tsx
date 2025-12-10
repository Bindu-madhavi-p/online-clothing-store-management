import type { Icon } from "@tabler/icons-react";
import { IconBuilding } from "@tabler/icons-react";
import * as React from "react";
import { Link, useLocation } from "react-router";
import { NavUser } from "~/components/nav-user";

export interface DashboardNavItem {
  title: string;
  url: string;
  icon: Icon;
  items?: {
    title: string;
    url: string;
  }[];
}

interface DashboardSidebarProps {
  navItems: DashboardNavItem[];
  roleLabel?: string;
  brandIcon?: React.ComponentType<{ className?: string }>;
  className?: string;
}

export function DashboardSidebar({
  navItems,
  roleLabel,
  brandIcon = IconBuilding,
  className = "",
}: DashboardSidebarProps) {
  const location = useLocation();

  return (
    <div
      className={`w-64 bg-white border-r border-gray-200 shadow-lg flex flex-col ${className}`}
    >
      {/* Header */}
      <div className="border-b border-gray-200/50 bg-gradient-to-r from-purple-50 to-pink-50">
        <div className="p-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg flex-shrink-0">
              {React.createElement(brandIcon, {
                className: "!size-5 text-white",
              })}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-base font-bold text-gray-900 truncate">
                Clothing Store
              </span>
              {roleLabel && (
                <span className="text-xs font-medium text-purple-600 bg-purple-100 px-2 py-0.5 rounded-full w-fit mt-1">
                  {roleLabel}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 bg-white">
        <div className="p-4">
          <nav className="space-y-1">
            {navItems.map((item) => {
              const isActive = location.pathname === item.url;
              return (
                <Link
                  key={item.url}
                  to={item.url}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                    isActive
                      ? "bg-purple-100 text-purple-700 border-r-2 border-purple-500 shadow-sm"
                      : "text-gray-700 hover:bg-purple-50 hover:text-purple-700"
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                  <span className="font-medium">{item.title}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-gray-200/50 bg-gray-50/50">
        <div className="p-4">
          <NavUser />
        </div>
      </div>
    </div>
  );
}
