"use client";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Type } from "lucide-react";
import { useState } from "react";
import { useTextFeature } from "@/features/image-editor/features/text/hooks/use-text-feature";

export function TextToolButton() {
  const [sheetOpen, setSheetOpen] = useState(false);
  const { addText } = useTextFeature();

  const handleAddText = (type: "header" | "subheader" | "body") => {
    addText(type);
    setSheetOpen(false);
  };

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        className="w-14 h-14 flex flex-col gap-1"
        onClick={() => setSheetOpen(true)}
      >
        <Type className="h-5 w-5" />
        <span className="text-xs">Text</span>
      </Button>

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent side="right" className="sm:max-w-lg overflow-y-auto p-6">
          <SheetHeader className="mb-6">
            <SheetTitle>Add Text</SheetTitle>
            <SheetDescription>
              Choose a text style to add to your canvas
            </SheetDescription>
          </SheetHeader>

          <div className="flex flex-col gap-2">
            <Button
              variant="outline"
              className="justify-start h-auto py-4"
              onClick={() => handleAddText("header")}
            >
              <div className="flex flex-col items-start">
                <span className="text-base font-semibold">Create header</span>
                <span className="text-xs text-muted-foreground">Large, bold text</span>
              </div>
            </Button>
            <Button
              variant="outline"
              className="justify-start h-auto py-4"
              onClick={() => handleAddText("subheader")}
            >
              <div className="flex flex-col items-start">
                <span className="text-sm font-medium">Create sub header</span>
                <span className="text-xs text-muted-foreground">Medium-sized text</span>
              </div>
            </Button>
            <Button
              variant="outline"
              className="justify-start h-auto py-4"
              onClick={() => handleAddText("body")}
            >
              <div className="flex flex-col items-start">
                <span className="text-xs">Create body text</span>
                <span className="text-xs text-muted-foreground">Regular paragraph text</span>
              </div>
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
