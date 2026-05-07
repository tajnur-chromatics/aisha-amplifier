"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { extractErrorData, getErrorMessage } from "@/utils/error";

import { useCreateCollection, useUpdateCollection } from "../hooks/use-asset-collections";
import type { AssetCollection } from "../types";

const schema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  description: z.string().max(500).optional().or(z.literal("")),
});

type FormValues = z.infer<typeof schema>;

interface CollectionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  brandId: number;
  collection?: AssetCollection | null;
}

export function CollectionDialog({ open, onOpenChange, brandId, collection }: CollectionDialogProps) {
  const isEditing = !!collection;
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", description: "" },
  });

  useEffect(() => {
    if (open) {
      form.reset({
        name: collection?.name ?? "",
        description: collection?.description ?? "",
      });
      setServerError(null);
    }
  }, [open, collection, form]);

  const createMutation = useCreateCollection();
  const updateMutation = useUpdateCollection(brandId);
  const isPending = createMutation.isPending || updateMutation.isPending;

  function handleMutationError(error: unknown) {
    const data = extractErrorData<{
      message?: string;
      errors?: Record<string, string[]>;
    }>(error);

    if (data && typeof data === "object" && !Array.isArray(data) && data.errors) {
      // Map known fields to form errors
      const fieldMap: Record<string, keyof FormValues> = {
        name: "name",
        Name: "name",
        description: "description",
        Description: "description",
      };

      const unmappedErrors: string[] = [];

      for (const [field, messages] of Object.entries(data.errors)) {
        const formField = fieldMap[field];
        if (formField && messages.length > 0) {
          form.setError(formField, { message: messages[0] });
        } else {
          unmappedErrors.push(...messages);
        }
      }

      if (unmappedErrors.length > 0) {
        setServerError(unmappedErrors.join(". "));
      } else if (Object.keys(data.errors).length === 0 && data.message) {
        setServerError(data.message);
      }
      return;
    }

    setServerError(getErrorMessage(error) || "Something went wrong");
  }

  function onSubmit(values: FormValues) {
    setServerError(null);

    if (collection) {
      updateMutation.mutate(
        {
          assetCollectionId: collection.assetCollectionId,
          name: values.name,
          description: values.description || null,
        },
        {
          onSuccess: () => onOpenChange(false),
          onError: handleMutationError,
        },
      );
    } else {
      createMutation.mutate(
        {
          name: values.name,
          description: values.description || null,
          brandId,
        },
        {
          onSuccess: () => onOpenChange(false),
          onError: handleMutationError,
        },
      );
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent data-testid="collection-dialog">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Collection" : "New Collection"}</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <AnimatePresence>
              {serverError && (
                <motion.div
                  initial={{ opacity: 0, height: 0, x: 0 }}
                  animate={{
                    opacity: 1,
                    height: "auto",
                    x: [0, -6, 6, -4, 4, -2, 2, 0],
                  }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{
                    opacity: { duration: 0.2 },
                    height: { duration: 0.25, ease: "easeOut" },
                    x: { duration: 0.5, ease: "easeOut" },
                  }}
                  className="overflow-hidden"
                >
                  <Alert variant="destructive" data-testid="collection-server-error">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{serverError}</AlertDescription>
                  </Alert>
                </motion.div>
              )}
            </AnimatePresence>

            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input data-testid="collection-name-input" placeholder="e.g. Summer 2026 Campaign" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      data-testid="collection-description-input"
                      placeholder="What is this collection for?"
                      rows={3}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" data-testid="collection-submit-button" disabled={isPending}>
                {isPending ? "Saving..." : isEditing ? "Save Changes" : "Create Collection"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
