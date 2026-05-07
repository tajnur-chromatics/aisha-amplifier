import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Eye, Pencil, Trash2 } from "lucide-react";
import { StatusBadge } from "./status-badge";
import { parsePlatformJson } from "../services/custom-post-generator.service";
import type { CustomPostGenerator } from "../types";

interface CustomPostGeneratorCardProps {
  post: CustomPostGenerator;
  onView: (id: number) => void;
  onEdit: (id: number) => void;
  onDelete: (id: number) => void;
}

export function CustomPostGeneratorCard({
  post,
  onView,
  onEdit,
  onDelete,
}: CustomPostGeneratorCardProps) {
  const platforms = parsePlatformJson(post.platformJson);

  return (
    <Card className="hover:shadow-md transition-shadow flex flex-col h-full">
      <CardHeader className="pb-3">
        <div className="flex flex-col sm:flex-row items-start justify-between gap-3">
          <div className="flex-1 min-w-0 w-full">
            <CardTitle className="text-lg line-clamp-2 break-words">
              {post.topic}
            </CardTitle>
            <CardDescription className="line-clamp-2 mt-1.5 break-words">
              {post.additionalContext}
            </CardDescription>
          </div>
          <div className="shrink-0">
            <StatusBadge status={post.status} />
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4 flex-1 flex flex-col">
        {/* Platforms */}
        <div className="flex flex-wrap gap-2">
          {platforms.map((platform) => (
            <span
              key={platform}
              className="px-2.5 py-1 text-xs bg-secondary text-secondary-foreground rounded-md font-medium whitespace-nowrap"
            >
              {platform}
            </span>
          ))}
        </div>

        {/* Metadata */}
        <div className="grid grid-cols-2 gap-x-3 gap-y-2 text-sm text-muted-foreground">
          <div className="truncate">
            <span className="font-medium">Tone:</span>{" "}
            <span className="text-foreground">{post.tone}</span>
          </div>
          <div className="truncate">
            <span className="font-medium">Style:</span>{" "}
            <span className="text-foreground">{post.contentStyle}</span>
          </div>
          <div className="truncate">
            <span className="font-medium">Audience:</span>{" "}
            <span className="text-foreground">{post.ageGroup}</span>
          </div>
          <div className="truncate">
            <span className="font-medium">Words:</span>{" "}
            <span className="text-foreground">{post.wordCount}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-auto pt-4 border-t">
          <div
            className={`grid gap-2 ${
              String(post.status) === "Pending" ? "grid-cols-3" : "grid-cols-2"
            }`}
          >
            <Button
              variant="outline"
              size="sm"
              onClick={() => onView(post.customPostGeneratorId)}
              className="w-full"
            >
              <Eye className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">View</span>
            </Button>

            {String(post.status) === "Pending" && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onEdit(post.customPostGeneratorId)}
                className="w-full"
              >
                <Pencil className="h-4 w-4 sm:mr-2" />
                <span className="hidden sm:inline">Edit</span>
              </Button>
            )}

            <Button
              variant="destructive"
              size="sm"
              onClick={() => onDelete(post.customPostGeneratorId)}
              className="w-full"
            >
              <Trash2 className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">Delete</span>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
