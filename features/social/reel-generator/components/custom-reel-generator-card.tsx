import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Eye, Pencil, Trash2, Clock, Film } from "lucide-react";
import type { CustomReelGenerator } from "../types";
import { StatusBadge } from "./status-badge";
import { parsePlatforms } from "../services/custom-reel-generator.service";

interface CustomReelGeneratorCardProps {
  reel: CustomReelGenerator;
  onView: (id: number) => void;
  onEdit: (id: number) => void;
  onDelete: (id: number) => void;
}

export function CustomReelGeneratorCard({
  reel,
  onView,
  onEdit,
  onDelete,
}: CustomReelGeneratorCardProps) {
  const platforms = parsePlatforms(reel.platformJson);

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader className="space-y-2">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="font-semibold text-lg line-clamp-1">{reel.topic}</h3>
            <p className="text-sm text-muted-foreground mt-1 flex items-center gap-1">
              <Film className="h-3 w-3" />
              {reel.reelType} • {reel.visualStyle}
            </p>
          </div>
          <StatusBadge status={reel.status} />
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        <div>
          <p className="text-sm text-muted-foreground line-clamp-2">
            {reel.scriptOrNarration}
          </p>
        </div>

        <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {reel.durationSeconds}s
          </span>
          <span>•</span>
          <span>{reel.aspectRatio}</span>
          <span>•</span>
          <span>{platforms.join(", ")}</span>
        </div>

        {reel.generatedVideoUrl && (
          <div className="pt-2 border-t">
            <p className="text-xs text-green-600 font-medium">
              ✓ Video Generated
            </p>
          </div>
        )}
      </CardContent>

      <CardFooter
        className={`grid gap-2 pt-4 border-t ${
          String(reel.status) === "Pending" ? "grid-cols-3" : "grid-cols-2"
        }`}
      >
        <Button
          variant="outline"
          size="sm"
          onClick={() => onView(reel.customReelGeneratorId)}
          className="w-full"
        >
          <Eye className="h-4 w-4 mr-1" />
          View
        </Button>

        {String(reel.status) === "Pending" && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => onEdit(reel.customReelGeneratorId)}
            className="w-full"
          >
            <Pencil className="h-4 w-4 mr-1" />
            Edit
          </Button>
        )}

        <Button
          variant="destructive"
          size="sm"
          onClick={() => onDelete(reel.customReelGeneratorId)}
          className="w-full"
        >
          <Trash2 className="h-4 w-4" />
          Delete
        </Button>
      </CardFooter>
    </Card>
  );
}
