"use client";

import ProfileHeader from "@/features/auth/components/ProfileHeader";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
} from "./ui/sidebar";
import { useRouter } from "next/navigation";

const addLinks = [
  { name: "Add word", path: "/add-word" },
  { name: "Add language", path: "/add-language" },
  { name: "Add category", path: "/add-category" },
];
const editLinks = [
  { name: "Manage words", path: "/manage-word" },
  { name: "Manage languages", path: "/manage-language" },
  { name: "Manage categories", path: "/manage-category" },
];

const AppSidebar = () => {
  const router = useRouter();
  return (
    <Sidebar>
      <SidebarHeader>
        <ProfileHeader />
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu>
            {addLinks.map((link) => (
              <SidebarMenuItem key={link.path}>
                <SidebarMenuButton onClick={() => router.push(link.path)}>
                  {link.name}
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>

        <SidebarSeparator />

        <SidebarGroup>
          <SidebarMenu>
            {editLinks.map((link) => (
              <SidebarMenuItem key={link.path}>
                <SidebarMenuButton onClick={() => router.push(link.path)}>
                  {link.name}
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <p className="text-center text-sm">2026</p>
      </SidebarFooter>
    </Sidebar>
  );
};
export default AppSidebar;
