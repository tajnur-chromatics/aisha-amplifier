"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2 } from "lucide-react";
import type { TargetAudience } from "../types";

interface TargetAudienceCardProps {
  audience: TargetAudience;
  onEdit: () => void;
  onDelete: () => void;
}

export default function TargetAudienceCard({
  audience,
  onEdit,
  onDelete,
}: TargetAudienceCardProps) {
  // Generate clean title from core demographics
  const generateTitle = (): string => {
    const parts: string[] = [];

    if (audience.gender) {
      parts.push(audience.gender === "All" ? "All genders" : audience.gender);
    }

    if (audience.ageRange) {
      parts.push(`aged ${audience.ageRange}`);
    }

    if (audience.location) {
      parts.push(`in ${audience.location}`);
    }

    return parts.length > 0 ? parts.join(" ") : "Unnamed Audience";
  };

  const title = generateTitle();

  return (
    <div className="flex flex-col h-full rounded-[20px] bg-[#FFFFFF66] dark:bg-[#FFFFFF1A] p-5 hover:shadow-lg transition-all duration-200">
      {/* Header */}
      <div className="space-y-4 pb-4">
        {/* Title */}
        <h3 className="text-base font-semibold text-foreground leading-snug">
          {title}
        </h3>

        {/* Core Demographics Badges */}
        <div className="flex flex-wrap gap-2">
          {audience.ageRange && (
            <Badge className="text-xs font-normal">
              {audience.ageRange}
            </Badge>
          )}
          {audience.gender && (
            <Badge className="text-xs font-normal">
              {audience.gender}
            </Badge>
          )}
          {audience.location && (
            <Badge className="text-xs font-normal">
              {audience.location}
            </Badge>
          )}
        </div>
      </div>

      {/* Persona Summary */}
      <div className="flex-1 pb-4">
        <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">
          {audience.personaSummary || "No description available"}
        </p>
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-2 pt-4 border-t border-[#FFFFFF40] dark:border-[#FFFFFF20]">
        <Button
          size="sm"
          variant="ghost"
          onClick={onEdit}
        >
          <Pencil className="h-4 w-4 mr-1.5" />
          Edit
        </Button>
        <Button
          size="sm"
          variant="ghost"
          className="text-destructive hover:text-destructive hover:bg-destructive/10"
          onClick={onDelete}
        >
          <Trash2 className="h-4 w-4 mr-1.5" />
          Delete
        </Button>
      </div>
    </div>
  );
}
