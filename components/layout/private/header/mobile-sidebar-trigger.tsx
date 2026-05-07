"use client";

import { useSidebar } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button"; // Import Button
import { Menu } from "lucide-react"; // Import an icon

export default function MobileSidebarTrigger() {
  const { setOpenMobile } = useSidebar();
  return (
    <Button
      variant="ghost"
      size="icon"
      className="md:hidden" // Only show on smaller screens
      onClick={() => setOpenMobile(true)}
      aria-label="Open sidebar"
    >
      <Menu className="h-5 w-5" />
    </Button>
  );
}
