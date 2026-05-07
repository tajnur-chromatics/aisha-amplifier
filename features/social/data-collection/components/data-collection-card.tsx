"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Facebook, Instagram } from "lucide-react";
import { useCollectFacebookData } from "../hooks/use-collect-facebook-data";
import { useCollectInstagramData } from "../hooks/use-collect-instagram-data";
import DataCollectionModal from "./data-collection-modal";
import { DataCollectionPlatform } from "../types";

export default function DataCollectionCard() {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState<DataCollectionPlatform>("facebook");

  const collectFacebookData = useCollectFacebookData();
  const collectInstagramData = useCollectInstagramData();

  const openModal = (platform: DataCollectionPlatform) => {
    setSelectedPlatform(platform);
    setModalOpen(true);
  };

  const handleConfirm = (limit: number) => {
    if (selectedPlatform === "facebook") {
      collectFacebookData.mutate({
        Limit: limit,
      }, {
        onSuccess: () => {
          setModalOpen(false);
        },
        onError: () => {
          // Keep modal open on error so user can retry
        }
      });
    } else {
      collectInstagramData.mutate({
        Limit: limit,
      }, {
        onSuccess: () => {
          setModalOpen(false);
        },
        onError: () => {
          // Keep modal open on error so user can retry
        }
      });
    }
  };

  const isLoading = collectFacebookData.isPending || collectInstagramData.isPending;

  return (
    <>
      <div className="bg-white dark:bg-gray-800 border-0 shadow-sm rounded-xl p-6">
        <div className="mb-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Collect Post Data</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Import your latest posts to personalize content that matches your style.
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3">
          <Button
            onClick={() => openModal("facebook")}
            disabled={isLoading}
            className="bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center gap-2"
          >
            <Facebook className="h-4 w-4" />
            Collect FB Data
          </Button>
          
          <Button
            onClick={() => openModal("instagram")}
            disabled={isLoading}
            className="bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700 text-white flex items-center justify-center gap-2"
          >
            <Instagram className="h-4 w-4" />
            Collect IG Data
          </Button>
        </div>
      </div>

      <DataCollectionModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        platform={selectedPlatform}
        onConfirm={handleConfirm}
        isLoading={isLoading}
      />
    </>
  );
}