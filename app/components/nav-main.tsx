import { type Icon } from "@tabler/icons-react";
import { NavLink } from "react-router";

import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "~/components/ui/sidebar";

export function NavMain({
  items,
}: {
  items: {
    title: string;
    url: string;
    icon?: Icon;
  }[];
}) {
  return (
    <SidebarGroup>
      <SidebarGroupContent className="flex flex-col gap-1">
        <SidebarMenu>
          {items.map((item) => (
            <SidebarMenuItem key={item.title}>
              <NavLink to={item.url} className="w-full">
                {({ isActive }: { isActive: boolean }) => (
                  <SidebarMenuButton
                    tooltip={item.title}
                    isActive={isActive}
                    className="data-[slot=sidebar-menu-button]:!px-4 data-[slot=sidebar-menu-button]:!py-3 data-[slot=sidebar-menu-button]:!rounded-xl data-[slot=sidebar-menu-button]:!transition-all data-[slot=sidebar-menu-button]:!duration-200 data-[slot=sidebar-menu-button]:!hover:bg-purple-50 data-[slot=sidebar-menu-button]:!hover:text-purple-700 data-[slot=sidebar-menu-button]:!data-[active=true]:bg-purple-100 data-[slot=sidebar-menu-button]:!data-[active=true]:text-purple-700 data-[slot=sidebar-menu-button]:!data-[active=true]:border-r-2 data-[slot=sidebar-menu-button]:!data-[active=true]:border-purple-500"
                  >
                    {item.icon && <item.icon className="!size-5" />}
                    <span className="font-medium">{item.title}</span>
                  </SidebarMenuButton>
                )}
              </NavLink>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
