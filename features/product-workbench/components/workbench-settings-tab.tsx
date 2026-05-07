"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertTriangle, Calendar, Loader2, Package, Trash2 } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  useDeleteProductWorkbench,
  useUpdateProductWorkbench,
} from "@/features/product-workbench/hooks/use-product-workbench";
import type { ProductWorkbench } from "@/features/product-workbench/types";
import { cn } from "@/lib/utils";

const updateSchema = z.object({
  name: z.string().min(1, "Name is required").max(100, "Name must be less than 100 characters"),
  description: z.string().max(500, "Description must be less than 500 characters").optional(),
});

type UpdateFormValues = z.infer<typeof updateSchema>;

export function WorkbenchSettingsTab({ workbench }: { workbench: ProductWorkbench }) {
  const { brandId } = useParams();
  const router = useRouter();
  const updateWorkbench = useUpdateProductWorkbench();
  const deleteWorkbench = useDeleteProductWorkbench();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [descriptionLength, setDescriptionLength] = useState(workbench.description?.length || 0);

  const form = useForm<UpdateFormValues>({
    resolver: zodResolver(updateSchema),
    defaultValues: {
      name: workbench.name || "",
      description: workbench.description || "",
    },
  });

  const onSubmit = async (data: UpdateFormValues) => {
    await updateWorkbench.mutateAsync(
      {
        productWorkbenchId: workbench.productWorkbenchId,
        name: data.name,
        description: data.description,
      },
      {
        onSuccess: () => {
          toast.success("Workbench updated successfully");
        },
        onError: () => {
          toast.error("Failed to update workbench");
        },
      },
    );
  };

  const handleDelete = async () => {
    setDeleteError(null);
    try {
      await deleteWorkbench.mutateAsync(workbench.productWorkbenchId);
      setDeleteDialogOpen(false);
      router.push(`/brands/${brandId}/product-workbench`);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to delete workbench";
      setDeleteError(errorMessage);
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const isExpired = workbench.expiresAt ? new Date(workbench.expiresAt) < new Date() : false;

  return (
    <div className="space-y-6 px-2 sm:px-0" data-testid="workbench-details-tab">
      <div className="flex flex-col justify-center items-center gap-6">
        {/* Edit Form Card */}
        <Card className="w-full max-w-3xl">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-2">
              <Package className="h-5 w-5 text-muted-foreground" />
              <CardTitle className="text-lg">Edit Details</CardTitle>
            </div>
            <p className="text-sm text-muted-foreground">Update the name and description for this workbench</p>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Name</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder="Enter workbench name"
                          data-testid="workbench-name-input"
                          className="max-w-xl"
                        />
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
                      <div className="flex items-center justify-between">
                        <FormLabel>Description</FormLabel>
                        <span className={cn("text-xs", descriptionLength >= 450 && "text-amber-500")}>
                          {descriptionLength}/500
                        </span>
                      </div>
                      <FormControl>
                        <Textarea
                          {...field}
                          placeholder="Describe the purpose of this workbench (optional)"
                          data-testid="workbench-description-input"
                          className="max-w-2xl resize-none"
                          rows={4}
                          onChange={(e) => {
                            field.onChange(e);
                            setDescriptionLength(e.target.value.length);
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button type="submit" disabled={updateWorkbench.isPending} data-testid="save-changes-button">
                  {updateWorkbench.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                  {updateWorkbench.isPending ? "Saving..." : "Save Changes"}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        {/* Metadata Card */}
        <Card className="w-full max-w-3xl">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid max-w-xl">
              {/* Expires At */}
              {workbench.expiresAt && (
                <div className="flex items-start justify-between pb-2 border-b border-border/50">
                  <div>
                    <p className="text-sm font-medium">Expires</p>
                    <p className="text-xs text-muted-foreground">Workbench expiration date</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className={cn("text-sm", isExpired && "text-destructive")}>
                      {formatDate(workbench.expiresAt)}
                    </span>
                    {isExpired && <span className="text-xs text-destructive font-medium">(Expired)</span>}
                  </div>
                </div>
              )}

              {!workbench.expiresAt && (
                <div className="flex items-start justify-between py-2 border-b border-border/50">
                  <div>
                    <p className="text-sm font-medium">Expires</p>
                    <p className="text-xs text-muted-foreground">Workbench expiration date</p>
                  </div>
                  <span className="text-sm text-muted-foreground">No expiry</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Danger Zone Card */}
        <Card className="border-destructive/20 w-full max-w-3xl">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              <CardTitle className="text-lg text-destructive">Danger Zone</CardTitle>
            </div>
            <p className="text-sm text-muted-foreground">Irreversible and destructive actions</p>
          </CardHeader>
          <CardContent>
            <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-4">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="font-medium">Delete Workbench</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    This will permanently delete this workbench and all its assets
                  </p>
                </div>
                <Button
                  variant="destructive"
                  onClick={() => setDeleteDialogOpen(true)}
                  disabled={deleteWorkbench.isPending}
                  data-testid="delete-workbench-button"
                  className="ml-4"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={deleteDialogOpen}
        onOpenChange={(open) => {
          if (!deleteWorkbench.isPending) {
            setDeleteDialogOpen(open);
            if (!open) setDeleteError(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Workbench</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this workbench? This action cannot be undone and will remove all
              associated assets and generation jobs.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {deleteError && (
            <Alert variant="destructive">
              <AlertDescription>{deleteError}</AlertDescription>
            </Alert>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteWorkbench.isPending}>Cancel</AlertDialogCancel>
            <Button
              onClick={handleDelete}
              disabled={deleteWorkbench.isPending}
              variant="destructive"
              data-testid="confirm-delete-button"
            >
              {deleteWorkbench.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              {deleteWorkbench.isPending ? "Deleting..." : "Delete"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
