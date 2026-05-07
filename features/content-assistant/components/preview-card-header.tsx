"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useBrandContext } from "@/context/brand-context";
import { Clock, EllipsisVertical, Pencil, RotateCcw, Send } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface PreviewCardHeaderProps {
  isPublished: boolean;
  isMobileHeader?: boolean;
  onEditCaption: () => void;
  onSchedule: () => void;
  onPublish: () => void;
  onRegenerate?: () => void;
}

export function PreviewCardHeader({
  isPublished,
  isMobileHeader,
  onEditCaption,
  onSchedule,
  onPublish,
  onRegenerate,
}: PreviewCardHeaderProps) {
  const { selectedBrand } = useBrandContext();
  const [showRegenerateConfirm, setShowRegenerateConfirm] = useState(false);

  const brandName = selectedBrand?.name
    ? selectedBrand.name.length > 20
      ? selectedBrand.name.slice(0, 20) + "..."
      : selectedBrand.name
    : "Brand";
  const brandInitial = selectedBrand?.name?.charAt(0).toUpperCase() || "B";

  const iconBtnClass =
    "h-8 w-8 rounded-full bg-black/5 dark:bg-white/10 flex items-center justify-center hover:bg-black/10 dark:hover:bg-white/20 transition-colors cursor-pointer";

  return (
    <div className="flex items-center justify-between pb-3 mb-3 border-b w-full">
      <div className="flex items-center gap-2">
        <Avatar className="h-8 w-8">
          {selectedBrand?.logoUrl ? (
            <AvatarImage
              src={selectedBrand.logoUrl}
              alt={selectedBrand.name}
              className="object-cover"
            />
          ) : null}
          <AvatarFallback className="bg-primary/10 text-xs font-semibold">
            {brandInitial}
          </AvatarFallback>
        </Avatar>
        <Tooltip>
          <TooltipTrigger asChild>
            <p className="font-semibold text-sm max-w-[160px] truncate cursor-default">
              {brandName}
            </p>
          </TooltipTrigger>
          <TooltipContent>{selectedBrand?.name || "Brand"}</TooltipContent>
        </Tooltip>
      </div>

      <div className="flex items-center gap-1.5">
        {/* Desktop action buttons */}
        <div className={cn(
          "hidden items-center gap-1",
          !isMobileHeader && "md:flex",
        )}>
          {onRegenerate && (
            <>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    className={iconBtnClass}
                    onClick={() => setShowRegenerateConfirm(true)}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </TooltipTrigger>
                <TooltipContent className="px-2 py-1 text-xs">
                  Regenerate
                </TooltipContent>
              </Tooltip>
              <AlertDialog
                open={showRegenerateConfirm}
                onOpenChange={setShowRegenerateConfirm}
              >
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Regenerate content?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will generate new content and replace the current one.
                      Are you sure you want to continue?
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => {
                        onRegenerate();
                        setShowRegenerateConfirm(false);
                      }}
                    >
                      Regenerate
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </>
          )}
          <Tooltip>
            <TooltipTrigger asChild>
              <button className={iconBtnClass} onClick={onEditCaption}>
                <Pencil className="w-3.5 h-3.5" />
              </button>
            </TooltipTrigger>
            <TooltipContent className="px-2 py-1 text-xs">
              Edit Caption
            </TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <button className={iconBtnClass} onClick={onSchedule}>
                <Clock className="w-3.5 h-3.5" />
              </button>
            </TooltipTrigger>
            <TooltipContent className="px-2 py-1 text-xs">
              Schedule
            </TooltipContent>
          </Tooltip>
        </div>

        {!isPublished && (
          <button
            className="ml-1 px-4 py-1.5 text-white font-medium whitespace-nowrap transition-all duration-200 flex items-center gap-1.5 hover:opacity-90 cursor-pointer"
            style={{
              borderRadius: "6.1875rem",
              background: "linear-gradient(90deg, #FF9494 0%, #EF4444 70%)",
            }}
            onClick={onPublish}
          >
            <Send className="w-3.5 h-3.5" />
            <span className="text-xs sm:text-sm font-medium">Publish Now</span>
          </button>
        )}

        {/* Mobile: Dropdown menu */}
        <div className={cn(
          "flex",
          !isMobileHeader && "md:hidden"
        )}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                size="icon"
                variant="ghost"
                className="rounded-full shadow-none h-8 w-8 cursor-pointer"
                aria-label="Open menu"
              >
                <EllipsisVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {onRegenerate && (
                <DropdownMenuItem
                  onClick={() => setShowRegenerateConfirm(true)}
                >
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Regenerate
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onClick={onEditCaption}>
                <Pencil className="h-4 w-4 mr-2" />
                Edit Caption
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onSchedule}>
                <Clock className="h-4 w-4 mr-2" />
                Schedule
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  );
}
