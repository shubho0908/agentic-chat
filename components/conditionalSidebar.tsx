"use client";

import dynamic from "next/dynamic";
import { AuthSidebarTrigger } from "@/components/authSidebarTrigger";
import { useLayout } from "@/components/providers/layoutProvider";
import { useSession } from "@/lib/authClient";

const AppSidebar = dynamic(() => import("@/components/appSidebar").then((module) => module.AppSidebar));

export function ConditionalSidebar() {
  const { showSidebar } = useLayout();
  const { data: session } = useSession();

  if (!showSidebar || !session) {
    return null;
  }

  return (
    <>
      <AppSidebar />
      <AuthSidebarTrigger />
    </>
  );
}
