"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import AishaLogoLong from "@/assets/logos/aisha-logo-long";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/context/auth/auth-context";
import { useBrandSetup } from "@/context/brand-setup-context";

export function OnboardingHeader() {
  const router = useRouter();
  const { wantsMultipleBrands, resetFlow, currentStep, steps } = useBrandSetup();
  const { user, logout } = useAuth();

  // Base: all steps minus another-brand step (unless wantsMultipleBrands)
  const totalSteps = steps.length - (wantsMultipleBrands ? 0 : 1);
  const progress = (currentStep / totalSteps) * 100;

  const getInitials = (name: string) => {
    return name
      ?.split(" ")
      ?.map((n) => n[0])
      ?.join("")
      ?.toUpperCase();
  };

  const handleLogout = () => {
    resetFlow();
    logout();
    toast.success("Logged out successfully");
    router.push("/");
  };

  return (
    <div className="relative border-b border-border bg-[#f2f2f2ad] dark:bg-white/5">
      <div className="mx-auto flex justify-between items-center p-3">
        <AishaLogoLong className="w-30 text-black dark:text-white" />

        <div className="flex items-center gap-4">
          <span className="text-sm text-muted-foreground">
            Step {currentStep} of {totalSteps}
          </span>

          {/* User Profile */}
          {user && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="cursor-pointer relative h-9 w-9 rounded-full">
                  <Avatar className="h-9 w-9 bg-black/20 dark:bg-white/30">
                    <AvatarImage src={user.profilePictureUrl || ""} alt={`@${user.name}`} className="object-cover" />
                    <AvatarFallback className="text-xs">{getInitials(user.name)}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{user.name}</p>
                    <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="cursor-pointer">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>

      {/* Progress bar */}
      <div className="absolute bottom-0 left-0 w-full h-0.5 bg-[#20263A1A] dark:bg-white/30">
        <div className="h-full bg-primary transition-all duration-300 ease-out" style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}
