"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useCreateTicket } from "../hooks/use-create-ticket";
import { useUpdateTicket } from "../hooks/use-update-ticket";
import { getTicketCategoryLabel, getTicketPriorityLabel, Ticket, TicketCategory, TicketPriority } from "../types";
import { type TicketFormValues, ticketFormSchema } from "./ticket-form-schema";

interface TicketFormModalProps {
  ticket?: Ticket | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export default function TicketFormModal({ ticket, open, onOpenChange, onSuccess }: TicketFormModalProps) {
  const isEditing = !!ticket;

  const createMutation = useCreateTicket();
  const updateMutation = useUpdateTicket();
  const isPending = createMutation.isPending || updateMutation.isPending;

  const form = useForm<TicketFormValues>({
    resolver: zodResolver(ticketFormSchema),
    defaultValues: {
      title: "",
      description: "",
      priority: TicketPriority.Medium,
      category: TicketCategory.GeneralInquiry,
    },
  });

  // Reset form when modal opens or ticket changes
  useEffect(() => {
    if (open) {
      if (ticket) {
        form.reset({
          title: ticket.title,
          description: ticket.description,
          priority: ticket.priority,
          category: ticket.category,
        });
      } else {
        form.reset({
          title: "",
          description: "",
          priority: TicketPriority.Medium,
          category: TicketCategory.GeneralInquiry,
        });
      }
    }
  }, [open, ticket, form]);

  const onSubmit = (values: TicketFormValues) => {
    if (isEditing && ticket) {
      updateMutation.mutate(
        {
          ticketId: ticket.ticketId,
          title: values.title,
          description: values.description,
          priority: values.priority,
          category: values.category,
        },
        {
          onSuccess: () => {
            onSuccess();
            onOpenChange(false);
          },
        },
      );
    } else {
      createMutation.mutate(
        {
          title: values.title,
          description: values.description,
          priority: values.priority,
          category: values.category,
        },
        {
          onSuccess: () => {
            onSuccess();
            onOpenChange(false);
          },
        },
      );
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Ticket" : "Create New Ticket"}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update the details of your support ticket."
              : "Fill in the details below to create a new support ticket."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 py-4">
          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title">
              Title <span className="text-destructive">*</span>
            </Label>
            <Input
              id="title"
              placeholder="Brief description of your issue"
              {...form.register("title")}
              disabled={isPending}
            />
            {form.formState.errors.title && (
              <p className="text-sm text-destructive">{form.formState.errors.title.message}</p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">
              Description <span className="text-destructive">*</span>
            </Label>
            <Textarea
              id="description"
              placeholder="Provide detailed information about your issue or request..."
              rows={5}
              {...form.register("description")}
              disabled={isPending}
            />
            {form.formState.errors.description && (
              <p className="text-sm text-destructive">{form.formState.errors.description.message}</p>
            )}
            <p className="text-xs text-muted-foreground">{form.watch("description").length}/2000 characters</p>
          </div>

          {/* Priority and Category */}
          <div className="grid grid-cols-2 gap-4">
            {/* Priority */}
            <div className="space-y-2">
              <Label htmlFor="priority">
                Priority <span className="text-destructive">*</span>
              </Label>
              <Select
                value={form.watch("priority").toString()}
                onValueChange={(value) => form.setValue("priority", Number(value) as TicketPriority)}
                disabled={isPending}
              >
                <SelectTrigger id="priority" className="w-full">
                  <SelectValue placeholder="Select priority" />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(TicketPriority)
                    .filter((v) => typeof v === "number")
                    .map((priority) => (
                      <SelectItem key={priority} value={priority.toString()}>
                        {getTicketPriorityLabel(priority as TicketPriority)}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              {form.formState.errors.priority && (
                <p className="text-sm text-destructive">{form.formState.errors.priority.message}</p>
              )}
            </div>

            {/* Category */}
            <div className="space-y-2">
              <Label htmlFor="category">
                Category <span className="text-destructive">*</span>
              </Label>
              <Select
                value={form.watch("category").toString()}
                onValueChange={(value) => form.setValue("category", Number(value) as TicketCategory)}
                disabled={isPending}
              >
                <SelectTrigger id="category" className="w-full">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(TicketCategory)
                    .filter((v) => typeof v === "number")
                    .map((category) => (
                      <SelectItem key={category} value={category.toString()}>
                        {getTicketCategoryLabel(category as TicketCategory)}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              {form.formState.errors.category && (
                <p className="text-sm text-destructive">{form.formState.errors.category.message}</p>
              )}
            </div>
          </div>

          {/* Footer */}
          <DialogFooter className="gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isPending}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {isEditing ? "Updating..." : "Creating..."}
                </>
              ) : (
                <>{isEditing ? "Update Ticket" : "Create Ticket"}</>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
