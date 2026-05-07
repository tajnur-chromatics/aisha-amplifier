"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import * as React from "react";

import { Button } from "@/components/ui/button";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  AppRoute,
  getRoutesByCategory,
  filterRoutesByRole,
} from "@/constants/navigation/paths";
import { useAuth } from "@/context/auth/auth-context";
import { cn } from "@/lib/utils";

export function CommandSearch() {
  const [open, setOpen] = React.useState(false);
  const router = useRouter();
  const { user } = useAuth();

  // Get all route groups filtered by user role
  const navigationRoutes = React.useMemo(
    () => filterRoutesByRole(getRoutesByCategory("navigation"), user?.role),
    [user?.role]
  );
  const createRoutes = React.useMemo(
    () => filterRoutesByRole(getRoutesByCategory("create"), user?.role),
    [user?.role]
  );
  const helpRoutes = React.useMemo(
    () => filterRoutesByRole(getRoutesByCategory("help"), user?.role),
    [user?.role]
  );
  const adminRoutes = React.useMemo(
    () => filterRoutesByRole(getRoutesByCategory("admin"), user?.role),
    [user?.role]
  );

  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || e.key === "/") {
        if (
          (e.target instanceof HTMLElement && e.target.isContentEditable) ||
          e.target instanceof HTMLInputElement ||
          e.target instanceof HTMLTextAreaElement ||
          e.target instanceof HTMLSelectElement
        ) {
          return;
        }

        e.preventDefault();
        setOpen((open) => !open);
      }
    };

    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const runCommand = React.useCallback((command: () => unknown) => {
    setOpen(false);
    command();
  }, []);

  const renderCommandItem = (route: AppRoute) => (
    <CommandItem
      key={route.path}
      value={`${route.title} ${route.keywords?.join(" ") || ""}`}
      onSelect={() => {
        runCommand(() => router.push(route.path));
      }}
      className="cursor-pointer"
    >
      {/* Use a standardized way to render icons */}
      {route.icon && <route.icon className="mr-2 h-4 w-4" />}
      <span>{route.title}</span>
    </CommandItem>
  );

  return (
    <>
      <Button
        variant="outline"
        className={cn(
          "relative h-9 sm:h-11 w-full max-w-113 justify-start rounded-full px-3 sm:px-4 py-2 sm:py-4 bg-background text-xs sm:text-sm font-normal text-muted-foreground shadow-none lg:w-3/5"
        )}
        onClick={() => setOpen(true)}
      >
        <Search className="mr-2 h-3 w-3 sm:h-4 sm:w-4" />
        <span className="hidden md:inline-flex">Search navigation...</span>
        <span className="inline-flex md:hidden">Search...</span>
        <kbd className="pointer-events-none absolute right-[0.3rem] top-[0.5rem] sm:top-[0.7rem] hidden h-5 select-none items-center gap-1 rounded px-1.5 font-mono text-xs font-medium opacity-100 sm:flex">
          ⌘K
        </kbd>
      </Button>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder="Type a command or search..." />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>

          {navigationRoutes.length > 0 && (
            <CommandGroup heading="Navigation">
              {navigationRoutes.map(renderCommandItem)}
            </CommandGroup>
          )}

          {createRoutes.length > 0 && (
            <CommandGroup heading="Create">
              {createRoutes.map(renderCommandItem)}
            </CommandGroup>
          )}

          {helpRoutes.length > 0 && (
            <CommandGroup heading="Help & Support">
              {helpRoutes.map(renderCommandItem)}
            </CommandGroup>
          )}

          {adminRoutes.length > 0 && (
            <CommandGroup heading="Admin">
              {adminRoutes.map(renderCommandItem)}
            </CommandGroup>
          )}
        </CommandList>
      </CommandDialog>
    </>
  );
}
