"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface ExternalLinkDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  url: string;
}

export default function ExternalLinkDialog({ open, onOpenChange, url }: ExternalLinkDialogProps) {
  const handleOpenLink = () => {
    window.open(url, "_blank"); // open externally in a new tab
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Open External Link</DialogTitle>
          <DialogDescription>This link will open outside of this application. Continue?</DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <Button variant="secondary" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleOpenLink}>Yes, Continue</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
