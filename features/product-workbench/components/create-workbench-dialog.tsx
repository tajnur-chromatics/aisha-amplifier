"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useCreateProductWorkbench } from "@/features/product-workbench/hooks/use-product-workbench";

const createWorkbenchSchema = z.object({
  name: z.string().min(1, "Name is required").max(100, "Name must be less than 100 characters"),
  description: z.string().max(500, "Description must be less than 500 characters").optional(),
});

type CreateWorkbenchFormValues = z.infer<typeof createWorkbenchSchema>;

interface CreateWorkbenchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  brandId: number;
}

export function CreateWorkbenchDialog({ open, onOpenChange, brandId }: CreateWorkbenchDialogProps) {
  const createWorkbench = useCreateProductWorkbench();

  const form = useForm<CreateWorkbenchFormValues>({
    resolver: zodResolver(createWorkbenchSchema),
    defaultValues: {
      name: "",
      description: "",
    },
  });

  // Reset form when dialog closes
  useEffect(() => {
    if (!open) {
      form.reset();
    }
  }, [open, form]);

  const onSubmit = async (data: CreateWorkbenchFormValues) => {
    await createWorkbench.mutateAsync(
      {
        name: data.name,
        description: data.description || undefined,
        brandId,
      },
      {
        onSuccess: () => {
          onOpenChange(false);
        },
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent data-testid="create-workbench-dialog">
        <DialogHeader>
          <DialogTitle>Create Workbench</DialogTitle>
          <DialogDescription>
            Create a new workspace to organize your product content and AI-generated assets.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter workbench name" {...field} data-testid="workbench-name-input" />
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
                  <FormLabel>Description (optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Describe the purpose of this workbench"
                      {...field}
                      data-testid="workbench-description-input"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={createWorkbench.isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={createWorkbench.isPending} data-testid="create-workbench-submit">
                {createWorkbench.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                {createWorkbench.isPending ? "Creating..." : "Create Workbench"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
