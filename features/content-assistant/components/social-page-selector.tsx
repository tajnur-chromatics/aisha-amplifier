"use client";

import { Check, ChevronDown, Loader2, X } from "lucide-react";
import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { ConnectedPage } from "@/features/social-connections/facebook/types";
import { getAccountAvatarUrl } from "@/utils/social";
import { usePageSelector } from "../context/page-selector-context";

interface PageItemProps {
  page: ConnectedPage;
  isSelected: boolean;
  onSelect: () => void;
}

function PageItem({ page, isSelected, onSelect }: PageItemProps) {
  const isIgDirect = page.loginMethod === "instagram";
  const hasInstagram = page.instagramUserId && page.instagramUsername;

  return (
    <DropdownMenuItem onClick={onSelect} className="flex items-center justify-between gap-3 py-3 px-4 cursor-pointer">
      <div className="flex items-center gap-3">
        <Avatar className="w-8 h-8">
          <AvatarImage src={getAccountAvatarUrl(page)} alt={page.pageName} />
          <AvatarFallback
            className={
              isIgDirect
                ? "bg-gradient-to-br from-purple-500 to-pink-500 text-white text-xs font-medium"
                : "text-xs font-medium"
            }
          >
            {page.pageName.replace("@", "").charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div className="flex flex-col">
          <span className="font-medium text-sm">{page.pageName}</span>
          {!isIgDirect && hasInstagram && (
            <span className="text-xs text-muted-foreground">@{page.instagramUsername}</span>
          )}
        </div>
      </div>
      {isSelected && <Check className="w-4 h-4 text-primary shrink-0" />}
    </DropdownMenuItem>
  );
}

export default function SocialPageSelector() {
  const { selectedPageTokenId, setSelectedPageTokenId, selectedPage, pages, isLoading } = usePageSelector();

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 text-muted-foreground">
        <Loader2 className="w-4 h-4 animate-spin" />
        <span className="text-sm">Loading...</span>
      </div>
    );
  }

  if (pages.length === 0) {
    return null;
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          className="h-auto px-3 py-1.5 gap-2 rounded-full hover:bg-muted/50 text-muted-foreground"
        >
          {selectedPage ? (
            <>
              <Avatar className="w-6 h-6">
                <AvatarImage src={getAccountAvatarUrl(selectedPage)} alt={selectedPage.pageName} />
                <AvatarFallback
                  className={
                    selectedPage.loginMethod === "instagram"
                      ? "bg-gradient-to-br from-purple-500 to-pink-500 text-white text-xs font-medium"
                      : "text-xs font-medium"
                  }
                >
                  {selectedPage.pageName.replace("@", "").charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <span className="text-sm font-medium text-foreground">{selectedPage.pageName}</span>
            </>
          ) : (
            <>
              <div className="flex items-center gap-1">
                <FacebookLogo className="w-4 h-4" />
                <InstagramLogo className="w-4 h-4" />
              </div>
              <span className="text-sm">Select page</span>
            </>
          )}
          <ChevronDown className="w-4 h-4 shrink-0" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-72">
        {selectedPageTokenId && (
          <>
            <DropdownMenuItem
              onClick={() => setSelectedPageTokenId(null)}
              className="flex items-center gap-2 py-2 px-4 cursor-pointer text-muted-foreground"
            >
              <X className="w-4 h-4" />
              <span className="text-sm">Clear selection</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
          </>
        )}
        {pages.map((page) => (
          <PageItem
            key={page.userPageTokenId}
            page={page}
            isSelected={selectedPageTokenId === page.userPageTokenId}
            onSelect={() => setSelectedPageTokenId(page.userPageTokenId)}
          />
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
