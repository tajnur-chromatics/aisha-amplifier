"use client";

import { AlertCircle, CheckCircle2, Facebook, Instagram, Loader2 } from "lucide-react";
import React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useConnectPage } from "../hooks/use-connect-page";
import { useConnectPageToBrand } from "../hooks/use-connect-page-to-brand";
import { useFacebookPages } from "../hooks/use-facebook-pages";

interface FacebookPagesModalProps {
  isOpen: boolean;
  onClose: () => void;
  brandId?: number;
  onPageConnected?: (params: { brandId: number; pageId: string; pageName: string }) => void;
}

export const FacebookPagesModal: React.FC<FacebookPagesModalProps> = ({
  isOpen,
  onClose,
  brandId,
  onPageConnected,
}) => {
  const { data: pages, isLoading, error, refetch } = useFacebookPages();
  const connectPage = useConnectPage();
  const connectPageToBrand = useConnectPageToBrand();

  const handleConnectPage = (pageId: string, userSocialTokenId: number, pageName: string) => {
    const onSuccess = (data: { pageId: string; pageName: string }) => {
      if (brandId && onPageConnected) {
        onPageConnected({
          brandId,
          pageId: data.pageId || pageId,
          pageName: data.pageName || pageName,
        });
      }
      setTimeout(() => {
        onClose();
      }, 1500);
    };

    if (brandId) {
      connectPageToBrand.mutate({ pageId, userSocialTokenId, brandId }, { onSuccess });
    } else {
      connectPage.mutate({ pageId, userSocialTokenId }, { onSuccess });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader className="text-center">
          <div className="flex justify-center items-center gap-3 mb-2">
            <div className="flex items-center justify-center w-10 h-10 bg-blue-50 dark:bg-blue-950 rounded-full">
              <Facebook className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
          <DialogTitle className="text-xl">Select Facebook Page to Connect</DialogTitle>
          <DialogDescription className="text-base">
            Choose which Facebook Page you'd like to connect. Pages with linked Instagram accounts will also connect
            your Instagram.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Loading State */}
          {isLoading && (
            <div className="flex flex-col items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-blue-500 mb-4" />
              <p className="text-muted-foreground">Loading your Facebook pages...</p>
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="flex flex-col items-center justify-center py-8">
              <AlertCircle className="h-8 w-8 text-red-500 mb-4" />
              <p className="text-muted-foreground mb-4">Failed to load your Facebook pages</p>
              <Button onClick={() => refetch()} variant="outline">
                Try Again
              </Button>
            </div>
          )}

          {/* Pages List */}
          {pages && pages.length > 0 && (
            <div className="space-y-3">
              {pages.map((page) => (
                <Card key={page.id} className="relative">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex items-center justify-center w-12 h-12 bg-blue-50 dark:bg-blue-950 rounded-full">
                          <Facebook className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                        </div>
                        <div>
                          <CardTitle className="text-lg">{page.name}</CardTitle>
                          <p className="text-sm text-muted-foreground">Page ID: {page.id}</p>
                        </div>
                      </div>
                      {page.instagram_business_account && (
                        <Badge variant="secondary" className="flex items-center gap-1">
                          <Instagram className="h-3 w-3" />
                          Instagram Connected
                        </Badge>
                      )}
                    </div>
                  </CardHeader>

                  <CardContent>
                    {/* Instagram Account Info */}
                    {page.instagram_business_account && (
                      <div className="mb-4 p-3 bg-pink-50 dark:bg-pink-950/30 rounded-lg">
                        <div className="flex items-center gap-2 mb-1">
                          <Instagram className="h-4 w-4 text-pink-600 dark:text-pink-400" />
                          <span className="font-medium text-pink-800 dark:text-pink-200">
                            Instagram Business Account
                          </span>
                        </div>
                        <p className="text-sm text-pink-700 dark:text-pink-300">
                          @{page.instagram_business_account.username}
                        </p>
                        <p className="text-xs text-pink-600 dark:text-pink-400 mt-1">
                          ID: {page.instagram_business_account.id}
                        </p>
                      </div>
                    )}

                    {/* Connect Button */}
                    <div className="flex justify-end">
                      <Button
                        onClick={() => handleConnectPage(page.id, page.userSocialTokenId, page.name)}
                        disabled={
                          connectPage.isPending || (brandId ? connectPageToBrand.isPending : connectPage.isPending)
                        }
                        size="sm"
                        className="min-w-[120px]"
                      >
                        {(brandId ? connectPageToBrand.isPending : connectPage.isPending) &&
                        (brandId ? connectPageToBrand.variables?.pageId : connectPage.variables?.pageId) === page.id ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Connecting...
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-4 h-4 mr-2" />
                            Connect This Page
                          </>
                        )}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* No Pages State */}
          {pages && pages.length === 0 && (
            <div className="flex flex-col items-center justify-center py-8">
              <AlertCircle className="h-8 w-8 text-yellow-500 mb-4" />
              <p className="text-muted-foreground mb-2">No Facebook pages found</p>
              <p className="text-sm text-muted-foreground text-center">
                Make sure you have Facebook pages associated with your account and that you've granted the necessary
                permissions.
              </p>
            </div>
          )}
        </div>

        {/* Close Button */}
        <div className="flex justify-center pt-4">
          <Button onClick={onClose} variant="outline">
            Cancel
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
