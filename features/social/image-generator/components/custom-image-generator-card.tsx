import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Eye, Pencil, Trash2, Image } from "lucide-react";
import { StatusBadge } from "./status-badge";
import type { CustomImageGenerator } from "../types";

interface CustomImageGeneratorCardProps {
  imageConfig: CustomImageGenerator;
  onView: (id: number) => void;
  onEdit: (id: number) => void;
  onDelete: (id: number) => void;
}

export function CustomImageGeneratorCard({
  imageConfig,
  onView,
  onEdit,
  onDelete,
}: CustomImageGeneratorCardProps) {
  return (
    <Card className="flex flex-col h-full hover:shadow-lg transition-shadow">
      <CardContent className="flex-1 pt-6">
        <div className="space-y-4">
          {/* Status Badge */}
          <div className="flex items-center justify-between">
            
            {imageConfig.isFavorite && (
              <span className="text-yellow-500">★</span>
            )}
          </div>

          {/* Main Subject & Platform */}
          <div>
            <h3 className="font-semibold text-lg line-clamp-2 mb-2">
              {imageConfig.mainSubject}
            </h3>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span className="px-2 py-1 bg-secondary rounded-md">
                {imageConfig.platform}
              </span>
              <span className="px-2 py-1 bg-secondary rounded-md">
                {imageConfig.postType}
              </span>
            </div>
          </div>

          {/* Metadata */}
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2">
              <Image className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">
                {imageConfig.count} image{imageConfig.count > 1 ? "s" : ""} •{" "}
                {imageConfig.quality} • {imageConfig.aspectRatio}
              </span> <StatusBadge status={imageConfig.status} />
            </div>
            <div className="flex flex-wrap gap-1">
              <span className="text-xs px-2 py-1 bg-primary/10 rounded">
                {imageConfig.artStyle}
              </span>
              <span className="text-xs px-2 py-1 bg-primary/10 rounded">
                {imageConfig.mood}
              </span>
            </div>
          </div>

          {/* Prompt Preview */}
          <p className="text-sm text-muted-foreground line-clamp-2">
            {imageConfig.prompt}
          </p>
        </div>
      </CardContent>

      <CardFooter
        className="grid gap-2 pt-4 border-t"
        style={{
          gridTemplateColumns: `repeat(${
            String(imageConfig.status) === "Pending" ? 3 : 2
          }, 1fr)`,
        }}
      >
        <Button
          variant="outline"
          size="sm"
          onClick={() => onView(imageConfig.customImageGeneratorId)}
          className="w-full"
        >
          <Eye className="mr-2 h-4 w-4" />
          View
        </Button>

        {String(imageConfig.status) === "Pending" && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => onEdit(imageConfig.customImageGeneratorId)}
            className="w-full"
          >
            <Pencil className="h-4 w-4" />
            Edit
          </Button>
        )}

        <Button
          variant="destructive"
          size="sm"
          onClick={() => onDelete(imageConfig.customImageGeneratorId)}
          className="w-full"
        >
          <Trash2 className="h-4 w-4" />
          Delete
        </Button>
      </CardFooter>
    </Card>
  );
}
