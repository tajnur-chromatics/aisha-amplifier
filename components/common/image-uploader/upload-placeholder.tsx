"use client";

import React from "react";
import { Upload } from "lucide-react";
import { Button } from "@/components/ui/button";

interface UploadPlaceholderProps {
  onUploadClick: () => void;
  label?: string;
}

export const UploadPlaceholder: React.FC<UploadPlaceholderProps> = ({
  onUploadClick,
  label = "Upload Image",
}) => {
  return (
    <div className="flex justify-center">
      <div className="w-64 h-64 flex items-center justify-center border-2 border-dashed border-gray-300 rounded-lg bg-card hover:bg-card/50 transition-colors">
        <Button
          type="button"
          variant="secondary"
          onClick={onUploadClick}
          className="flex items-center space-x-2 px-6 py-3"
        >
          <Upload className="h-4 w-4" />
          <span>{label}</span>
        </Button>
      </div>
    </div>
  );
};