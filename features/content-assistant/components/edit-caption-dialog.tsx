"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, AlertCircle } from "lucide-react";
import { AishaConversationAPI } from "@/services/aisha-conversation-api";
import {
  useUpdateCustomPostCaption,
  useUpdateCustomImageCaption,
  useUpdateCustomReelCaption,
} from "@/features/scheduling/hooks/use-scheduling";

interface EditCaptionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentCaption: string;
  bentoMessageId?: number;
  customPostGeneratorId?: number;
  customImageGeneratorId?: number;
  customReelGeneratorId?: number;
  onSave?: (newCaption: string) => void;
}

export function EditCaptionDialog({
  open,
  onOpenChange,
  currentCaption,
  bentoMessageId,
  customPostGeneratorId,
  customImageGeneratorId,
  customReelGeneratorId,
  onSave,
}: EditCaptionDialogProps) {
  const [caption, setCaption] = useState(currentCaption);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Custom generator caption update hooks
  const updatePostCaption = useUpdateCustomPostCaption();
  const updateImageCaption = useUpdateCustomImageCaption();
  const updateReelCaption = useUpdateCustomReelCaption();

  // Update caption when currentCaption prop changes
  useEffect(() => {
    setCaption(currentCaption);
  }, [currentCaption]);

  // Reset error when dialog opens
  useEffect(() => {
    if (open) {
      setError(null);
    }
  }, [open]);

  const handleSave = async () => {
    setIsSaving(true);
    setError(null);

    try {
      // Handle Aisha message caption update (existing functionality)
      if (bentoMessageId) {
        await AishaConversationAPI.updateMessageCaption(bentoMessageId, caption);
      }
      // Handle Custom Post Generator caption update
      else if (customPostGeneratorId) {
        await updatePostCaption.mutateAsync({
          customPostGeneratorId,
          generatedContent: caption,
        });
      }
      // Handle Custom Image Generator caption update
      else if (customImageGeneratorId) {
        await updateImageCaption.mutateAsync({
          customImageGeneratorId,
          caption: caption,
        });
      }
      // Handle Custom Reel Generator caption update
      else if (customReelGeneratorId) {
        await updateReelCaption.mutateAsync({
          customReelGeneratorId,
          caption: caption,
        });
      }
      // No ID provided
      else {
        setError("Unable to update caption. No identifier provided.");
        setIsSaving(false);
        return;
      }

      // Success - notify parent and close dialog
      onSave?.(caption);
      onOpenChange(false);
    } catch (err) {
      // Handle error response
      const errorMessage =
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (err as any)?.response?.data?.message ||
        "Failed to update caption. Please try again.";
      setError(errorMessage);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setCaption(currentCaption); // Reset to original
    setError(null);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Edit Caption</DialogTitle>
          <DialogDescription>
            Make changes to your Instagram post caption.
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          {/* Error Alert */}
          {error && (
            <Alert variant="destructive" className="mb-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <label htmlFor="caption" className="text-sm font-medium">
              Caption
            </label>
            <Textarea
              id="caption"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Write your caption..."
              className="min-h-[200px] resize-none"
              disabled={isSaving}
            />
            <p className="text-xs text-muted-foreground">
              {caption.length} characters
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleCancel} disabled={isSaving}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              "Save Changes"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
