"use client";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Square } from "lucide-react";
import { useState } from "react";
import { useShapeFeature } from "@/features/image-editor/features/shapes/hooks/use-shape-feature";
import type { ShapeType } from "@/features/image-editor/core/types";

export function ShapeToolButton() {
  const [sheetOpen, setSheetOpen] = useState(false);
  const { addShape } = useShapeFeature();

  const handleAddShape = (type: ShapeType) => {
    addShape(type);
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
        <Square className="h-5 w-5" />
        <span className="text-xs">Shape</span>
      </Button>

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent side="right" className="sm:max-w-lg overflow-y-auto p-6">
          <SheetHeader className="mb-6">
            <SheetTitle>Add Shape</SheetTitle>
            <SheetDescription>
              Choose a shape to add to your canvas
            </SheetDescription>
          </SheetHeader>

          <div className="grid grid-cols-4 gap-3">
            <Button
              variant="outline"
              className="h-20 w-full p-0 flex items-center justify-center"
              onClick={() => handleAddShape("rectangle")}
            >
              <div className="w-14 h-10 bg-muted-foreground/20 rounded-sm" />
            </Button>
            <Button
              variant="outline"
              className="h-20 w-full p-0 flex items-center justify-center"
              onClick={() => handleAddShape("circle")}
            >
              <div className="w-14 h-14 bg-muted-foreground/20 rounded-full" />
            </Button>
            <Button
              variant="outline"
              className="h-20 w-full p-0 flex items-center justify-center"
              onClick={() => handleAddShape("star")}
            >
              <div className="text-4xl">⭐</div>
            </Button>
            <Button
              variant="outline"
              className="h-20 w-full p-0 flex items-center justify-center"
              onClick={() => handleAddShape("triangle")}
            >
              <div className="w-0 h-0 border-l-[24px] border-r-[24px] border-b-[40px] border-transparent border-b-muted-foreground/20" />
            </Button>
            <Button
              variant="outline"
              className="h-20 w-full text-3xl"
              onClick={() => handleAddShape("arrow-right")}
            >
              →
            </Button>
            <Button
              variant="outline"
              className="h-20 w-full text-3xl"
              onClick={() => handleAddShape("arrow-left")}
            >
              ←
            </Button>
            <Button
              variant="outline"
              className="h-20 w-full text-3xl"
              onClick={() => handleAddShape("arrow-down")}
            >
              ↓
            </Button>
            <Button
              variant="outline"
              className="h-20 w-full text-3xl"
              onClick={() => handleAddShape("arrow-up")}
            >
              ↑
            </Button>
            <Button
              variant="outline"
              className="h-20 w-full p-0 flex items-center justify-center"
              onClick={() => handleAddShape("diamond")}
            >
              <div className="w-12 h-12 bg-muted-foreground/20 rotate-45" />
            </Button>
            <Button
              variant="outline"
              className="h-20 w-full text-4xl"
              onClick={() => handleAddShape("pentagon")}
            >
              ⬟
            </Button>
            <Button
              variant="outline"
              className="h-20 w-full text-4xl"
              onClick={() => handleAddShape("hexagon")}
            >
              ⬡
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
