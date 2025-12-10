import * as React from "react";
import { Outlet } from "react-router";
import { type DashboardNavItem, DashboardSidebar } from "./dashboard-sidebar";

interface DashboardLayoutProps {
  navItems: DashboardNavItem[];
  roleLabel?: string;
  brandIcon?: React.ComponentType<{ className?: string }>;
}

export function DashboardLayout({
  navItems,
  roleLabel: subBrandName,
  brandIcon,
}: DashboardLayoutProps) {
  return (
    <div className="flex h-screen bg-gray-50">
      <DashboardSidebar
        navItems={navItems}
        roleLabel={subBrandName}
        brandIcon={brandIcon}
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
