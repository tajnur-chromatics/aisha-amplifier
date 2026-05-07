"use client";

import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ActivityCardProps {
  title: string;
  icon: React.ReactNode;
  count: number;
  description: string;
  buttonText: string;
  buttonAction: () => void;
}

export default function ActivityCard({
  title,
  icon,
  count,
  description,
  buttonText,
  buttonAction,
}: ActivityCardProps) {
  return (
    <div className="bg-white/50 dark:bg-white/10 dark:backdrop-blur-sm rounded-xl p-3">
      <div className="flex items-center justify-between">
        <p className="dark:text-white/90">{title}</p>
        <div className="rounded-full bg-white dark:bg-white/10 w-8 h-8 flex items-center justify-center">
          {icon}
        </div>
      </div>
      <h1 className="text-3xl font-semibold mt-7 dark:text-white">{count}</h1>
      <p className="mt-2 text-xs dark:text-gray-300 min-h-8 line-clamp-2">{description}</p>
      <Button
        variant={"ghost"}
        className="text-primary flex items-center justify-between rounded-lg bg-white dark:bg-black/20 dark:hover:bg-white/15 mt-2 w-full"
        onClick={buttonAction}
      >
        {buttonText} <ArrowRight />
      </Button>
    </div>
  );
}
