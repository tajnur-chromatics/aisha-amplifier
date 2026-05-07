"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Slider } from "@/components/ui/slider";
import { Facebook, Instagram, Loader2 } from "lucide-react";
import { DataCollectionPlatform } from "../types";
import TiktokColorfulIcon from "@/assets/logos/tiktok-colorful";

interface DataCollectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  platform: DataCollectionPlatform;
  onConfirm: (limit: number) => void;
  isLoading?: boolean;
}

export default function DataCollectionModal({
  isOpen,
  onClose,
  platform,
  onConfirm,
  isLoading = false,
}: DataCollectionModalProps) {
  const [limit, setLimit] = useState([25]);

  const handleConfirm = () => {
    onConfirm(limit[0]);
  };

  const handleClose = () => {
    if (!isLoading) {
      onClose();
    }
  };

  const getPlatformConfig = () => {
    switch (platform) {
      case "facebook":
        return {
          name: "Facebook",
          icon: Facebook,
          color: "text-blue-600",
          bgColor: "bg-blue-50 dark:bg-blue-950/20",
          buttonColor: "bg-blue-600 hover:bg-blue-700",
          itemName: "posts",
          maxLimit: 25,
        };
      case "instagram":
        return {
          name: "Instagram",
          icon: Instagram,
          color: "text-pink-600",
          bgColor:
            "bg-gradient-to-r from-pink-50 to-purple-50 dark:from-pink-950/20 dark:to-purple-950/20",
          buttonColor:
            "bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700",
          itemName: "posts",
          maxLimit: 25,
        };
      case "tiktok":
        return {
          name: "TikTok",
          icon: TiktokColorfulIcon,
          color: "text-black dark:text-white",
          bgColor: "bg-gray-50 dark:bg-gray-950/20",
          buttonColor: "bg-black hover:bg-gray-800 dark:bg-white dark:text-black dark:hover:bg-gray-200",
          itemName: "videos",
          maxLimit: 20,
        };
    }
  };

  const config = getPlatformConfig();

  // Reset limit when platform changes to respect maxLimit
  useEffect(() => {
    setLimit([config.maxLimit]);
  }, [platform, config.maxLimit]);

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <config.icon className={`h-5 w-5 ${config.color}`} />
            Collect {config.name} Posts
          </DialogTitle>
          <DialogDescription>
            Select how many of your recent {config.name} {config.itemName} you
            want to import for archiving and engagement insights.
          </DialogDescription>
        </DialogHeader>

        <div className={`p-6 rounded-lg ${config.bgColor}`}>
          <div className="space-y-6">
            <div className="text-center">
              <div className="text-3xl font-bold mb-2">{limit[0]}</div>
              <div className="text-sm text-muted-foreground">
                {limit[0] === 1
                  ? config.itemName.slice(0, -1)
                  : config.itemName}{" "}
                to collect
              </div>
            </div>

            <div className="space-y-4">
              <Slider
                value={limit}
                onValueChange={setLimit}
                max={config.maxLimit}
                min={1}
                step={1}
                className="w-full"
                disabled={isLoading}
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>1</span>
                <span>{config.maxLimit} (max)</span>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={handleClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={isLoading}
            className={`${config.buttonColor} text-white`}
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Collecting...
              </>
            ) : (
              `Collect ${limit[0]} ${
                limit[0] === 1
                  ? config.itemName.charAt(0).toUpperCase() +
                    config.itemName.slice(1, -1)
                  : config.itemName.charAt(0).toUpperCase() +
                    config.itemName.slice(1)
              }`
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
