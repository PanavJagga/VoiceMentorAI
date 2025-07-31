"use client";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/sidebar";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { SideBarOptions } from "@/lib/Constants";

export function AppSidebar() {
  const path = usePathname();
  const router = useRouter();

  return (
    <Sidebar>
      <SidebarHeader className="flex flex-col items-center gap-4 mt-5">
        <Link
          href="/"
          onClick={() => {
            // Set flag to allow logged-in users to stay on landing page
            sessionStorage.setItem('fromDashboard', 'true');
          }}
        >
          <span className="text-2xl font-bold tracking-tight cursor-pointer" style={{ color: '#8b5cf6' }}>VoiceMentorAI</span>
        </Link>
        <Button
          className="w-full mt-5 flex items-center gap-2 bg-[#8b5cf6] text-white hover:bg-[#7c3aed] cursor-pointer"
          onClick={() => router.push('/dashboard/create-interview')}
        >
          <Plus className="w-4 h-4" />
          Create New Interview
        </Button>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu>
            {SideBarOptions.map((option, index) => {
              const isActive = path === option.path;

              return (
                <SidebarMenuItem key={index} className="p-1">
                  <SidebarMenuButton
                    asChild
                    className={`p-5 w-full text-left ${
                      isActive ? "bg-[#ede9fe] text-[#8b5cf6]" : "" 
                    }`}
                  >
                    <Link href={option.path}>
                      <div className="flex items-center gap-2">
                        <option.icon
                          className={`w-5 h-5 ${option.name === 'Dashboard' ? 'text-[#8b5cf6]' : (isActive ? 'text-primary' : 'text-muted-foreground')}`}
                        />
                        <span
                          className={`text-[16px] font-medium ${option.name === 'Dashboard' ? 'text-[#8b5cf6]' : (isActive ? 'text-primary' : 'text-muted-foreground')}`}
                        >
                          {option.name}
                        </span>
                      </div>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter />
      <style jsx>{`
        .sidebar-title:hover {
          text-decoration: none !important;
        }
      `}</style>
    </Sidebar>
  );
}
