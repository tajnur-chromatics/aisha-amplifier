"use client";

import { LogOut, Moon, Sun, User, Volume2, VolumeOff } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/context/auth/auth-context";
import { UserCreditBadge } from "@/features/billing/components/user-credit-badge";
import { useNotificationSound } from "@/hooks/use-notification-sound";
import { cn } from "@/lib/utils";
import { AutomationStatusButton } from "./automation-status-button";

export function UserProfile() {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const { user, logout } = useAuth();
  const { soundEnabled, toggleSound } = useNotificationSound();

  const getInitials = (name: string) => {
    return name
      ?.split(" ")
      ?.map((n) => n[0])
      ?.join("")
      ?.toUpperCase();
  };

  const handleLogout = () => {
    // Use auth context logout function which removes token from localStorage
    logout();
    // Show success message
    toast.success("Logged out successfully");
    // Redirect to home page
    router.push("/");
  };

  // If no user data, don't render the component
  if (!user) {
    return null;
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="relative h-11 w-11 flex justify-center items-center bg-white hover:bg-primary/10 dark:bg-gray-700 dark:hover:bg-primary rounded-full shadow-sm cursor-pointer transition-colors duration-300">
          <Avatar className="h-11 w-11">
            <AvatarImage src={user.profilePictureUrl || ""} alt={`@${user.name}`} className="object-cover" />
            <AvatarFallback className="bg-white hover:bg-primary/10 dark:bg-gray-700 dark:hover:bg-primary dark:hover:text-accent">
              {getInitials(user.name)}
            </AvatarFallback>
          </Avatar>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end" forceMount>
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">{user.name}</p>
            <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
          </div>
        </DropdownMenuLabel>

        <div className="lg:hidden">
          <DropdownMenuSeparator />
          <DropdownMenuItem className="p-0">
            <AutomationStatusButton className="w-full" />
          </DropdownMenuItem>
        </div>
        <div className="lg:hidden">
          <DropdownMenuSeparator />
          <DropdownMenuItem className="p-0 [&>a]:w-full [&>a]:justify-center">
            <UserCreditBadge />
          </DropdownMenuItem>
        </div>

        <div className="lg:hidden">
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="cursor-pointer flex items-center justify-between"
            onSelect={(e) => e.preventDefault()}
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            <div className="flex items-center">
              {theme === "dark" ? <Moon className="mr-2 h-4 w-4" /> : <Sun className="mr-2 h-4 w-4" />}
              <span>{theme === "dark" ? "Dark Mode" : "Light Mode"}</span>
            </div>
            <div
              className={cn(
                "w-9 h-5 rounded-full relative transition-colors duration-300",
                theme === "dark" ? "bg-primary" : "bg-gray-300",
              )}
            >
              <span
                className={cn(
                  "absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform duration-300",
                  theme === "dark" && "translate-x-4",
                )}
              />
            </div>
          </DropdownMenuItem>
        </div>

        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem
            className="cursor-pointer flex items-center justify-between"
            onSelect={(e) => e.preventDefault()}
            onClick={toggleSound}
          >
            <div className="flex items-center">
              {soundEnabled ? <Volume2 className="mr-2 h-4 w-4" /> : <VolumeOff className="mr-2 h-4 w-4" />}
              <span>Notification Sounds</span>
            </div>
            <div
              className={cn(
                "w-9 h-5 rounded-full relative transition-colors duration-300",
                soundEnabled ? "bg-primary" : "bg-gray-300",
              )}
            >
              <span
                className={cn(
                  "absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform duration-300",
                  soundEnabled && "translate-x-4",
                )}
              />
            </div>
          </DropdownMenuItem>
          <DropdownMenuItem asChild className="cursor-pointer">
            <Link href="/profile">
              <User className="mr-2 h-4 w-4" />
              <span>Profile</span>
            </Link>
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleLogout} className="cursor-pointer">
          <LogOut className="mr-2 h-4 w-4" />
          <span>Log out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
