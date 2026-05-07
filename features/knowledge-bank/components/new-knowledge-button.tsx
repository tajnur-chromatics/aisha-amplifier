"use client";

import { FileUp, Globe, Plus, Type } from "lucide-react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useBrandContext } from "@/context/brand-context";

const sourceOptions = [
  {
    type: "url",
    label: "From URL",
    description: "Import from any webpage",
    icon: Globe,
    iconColor: "text-blue-500 dark:text-blue-400",
    bgColor: "bg-blue-500/10 dark:bg-blue-500/15",
    disabled: false,
  },
  {
    type: "file",
    label: "Upload File",
    description: "PDF, Word, or text files",
    icon: FileUp,
    iconColor: "text-violet-500 dark:text-violet-400",
    bgColor: "bg-violet-500/10 dark:bg-violet-500/15",
    disabled: false,
  },
  {
    type: "text",
    label: "Write Text",
    description: "Type or paste directly",
    icon: Type,
    iconColor: "text-emerald-500 dark:text-emerald-400",
    bgColor: "bg-emerald-500/10 dark:bg-emerald-500/15",
    disabled: false,
  },
] as const;

export function NewKnowledgeButton() {
  const router = useRouter();
  const { brandIdFromUrl } = useBrandContext();

  function navigate(type: string) {
    router.push(`/brands/${brandIdFromUrl}/knowledge-bank/new?type=${type}`);
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button data-testid="new-knowledge-button">
          <Plus className="h-4 w-4" />
          New
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64 p-1.5">
        <DropdownMenuLabel className="text-xs font-normal text-muted-foreground px-2 pb-1.5">
          Add knowledge source
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {sourceOptions.map((option) => {
          const Icon = option.icon;
          return (
            <DropdownMenuItem
              key={option.type}
              data-testid={`new-from-${option.type}`}
              disabled={option.disabled}
              onClick={() => !option.disabled && navigate(option.type)}
              className="flex items-center gap-3 px-2 py-2.5 cursor-pointer rounded-lg"
            >
              <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${option.bgColor}`}>
                <Icon className={`h-4 w-4 ${option.iconColor}`} />
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-medium">{option.label}</span>
                <span className="text-[11px] text-muted-foreground leading-tight">{option.description}</span>
              </div>
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
