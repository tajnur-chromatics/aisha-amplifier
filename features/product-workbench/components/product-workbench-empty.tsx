"use client";

import { Package } from "lucide-react";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";

interface ProductWorkbenchEmptyProps {
  onCreateClick: () => void;
}

export function ProductWorkbenchEmpty({ onCreateClick }: ProductWorkbenchEmptyProps) {
  return (
    <motion.div
      data-testid="product-workbench-empty"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1] }}
      className="flex flex-col items-center justify-center py-16 px-4"
    >
      <div className="rounded-full bg-muted p-6 mb-4">
        <Package className="h-12 w-12 text-muted-foreground" />
      </div>
      <h3 className="text-xl font-semibold mb-2">No workbenches yet</h3>
      <p className="text-sm text-muted-foreground text-center max-w-md mb-6">
        Create your first workbench to start generating product content with AI. Workbenches help you organize assets
        and manage content generation.
      </p>
      <Button onClick={onCreateClick}>Create Workbench</Button>
    </motion.div>
  );
}
