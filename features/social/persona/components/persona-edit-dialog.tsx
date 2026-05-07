"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Form } from "@/components/ui/form";
import { Loader2 } from "lucide-react";
import type { UserAiPersonaProfile } from "@/features/social/persona/types/persona-profile-types";
import {
  userAiPersonaProfileSchema,
  type UserAiPersonaProfileFormData,
} from "@/features/social/persona/validation/schema";
import {
  PERSONA_TABS,
  FIELD_TO_TAB_MAP,
} from "@/features/social/persona/constants/persona-field-config";
import { PersonaFormField } from "./persona-edit-dialog/persona-form-field";

interface PersonaEditDialogProps {
  profile: UserAiPersonaProfile | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (data: UserAiPersonaProfileFormData) => Promise<void>;
  isPending: boolean;
}

// Tailwind JIT can't resolve dynamic class names like `grid-cols-${n}`,
// so we map column counts to static classes
const GRID_COLS: Record<number, string> = {
  1: "grid-cols-1",
  2: "grid-cols-2",
  4: "grid-cols-4",
};

const TAB_TRIGGER_CLASS =
  "rounded-full data-[state=active]:bg-white/55 dark:data-[state=active]:bg-white/10";

export function PersonaEditDialog({
  profile,
  open,
  onOpenChange,
  onSave,
  isPending,
}: PersonaEditDialogProps) {
  const [activeTab, setActiveTab] = useState("voice");

  const form = useForm<UserAiPersonaProfileFormData>({
    resolver: zodResolver(userAiPersonaProfileSchema),
    defaultValues: profile || undefined,
  });

  useEffect(() => {
    if (profile && open) {
      form.reset(profile);
      setActiveTab("voice");
    }
  }, [profile, open, form]);

  const handleFormSubmit = form.handleSubmit(
    
    async (data) => onSave(data),
    (errors) => {
      const firstErrorField = Object.keys(errors)[0];
      const errorTab = firstErrorField ? FIELD_TO_TAB_MAP[firstErrorField] : null;
      if (errorTab) setActiveTab(errorTab);
    },
  );

  if (!profile) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl h-[60vh] flex flex-col">
        <DialogHeader className="shrink-0">
          <DialogTitle>Edit Persona Profile</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={handleFormSubmit}
            className="flex-1 flex flex-col overflow-hidden"
          >
            <div className="flex-1 overflow-hidden">
              <Tabs
                value={activeTab}
                onValueChange={setActiveTab}
                className="h-full flex flex-col"
              >
                <TabsList className="w-full bg-[#B1BFDA33] dark:bg-white/5 rounded-full p-1">
                  {PERSONA_TABS.map((tab) => (
                    <TabsTrigger
                      key={tab.value}
                      value={tab.value}
                      className={TAB_TRIGGER_CLASS}
                    >
                      {tab.label}
                    </TabsTrigger>
                  ))}
                </TabsList>

                <div className="flex-1 overflow-hidden mt-4">
                  <ScrollArea className="h-full pr-4">
                    {PERSONA_TABS.map((tab) => (
                      <TabsContent
                        key={tab.value}
                        value={tab.value}
                        className="mt-0 space-y-4"
                      >
                        {tab.sections.map((section, i) => (
                          <div
                            key={i}
                            className={`grid ${GRID_COLS[section.columns] ?? "grid-cols-2"} gap-4`}
                          >
                            {section.fields.map((field) => (
                              <PersonaFormField
                                key={field.name}
                                {...field}
                                control={form.control}
                              />
                            ))}
                          </div>
                        ))}
                        {tab.value === "content" && (
                          <p className="text-xs text-muted-foreground">
                            Note: Content ratios must add up to 100%
                          </p>
                        )}
                      </TabsContent>
                    ))}
                  </ScrollArea>
                </div>
              </Tabs>
            </div>

            <DialogFooter className="shrink-0 mt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending && (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                )}
                Save Changes
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
