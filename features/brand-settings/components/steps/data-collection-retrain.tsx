"use client";

import { Database } from "lucide-react";

export default function DataCollectionRetrain() {
  return (
    <div className="bg-white/20 dark:bg-white/5 rounded-3xl p-6 sm:p-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
          <Database className="w-6 h-6 text-primary" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-foreground">
            Data Collection & Retrain
          </h2>
          <p className="text-sm text-muted-foreground">
            Manage data collection and AI retraining
          </p>
        </div>
      </div>

      <div className="space-y-6">
        <div className="p-8 border border-dashed border-muted-foreground/30 rounded-2xl text-center">
          <p className="text-muted-foreground">
            Data collection and retrain settings will be added here
          </p>
        </div>
      </div>
    </div>
  );
}
