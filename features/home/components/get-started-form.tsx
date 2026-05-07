"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSubmitContact } from "@/features/contact/hooks/use-submit-contact";
import { checkEmailSubmission, recordEmailSubmission } from "@/features/contact/utils/email-submission-tracker";

const formSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
});

type FormValues = z.infer<typeof formSchema>;

interface GetStartedFormProps {
  className?: string;
}

export default function GetStartedForm({ className }: GetStartedFormProps) {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
    },
  });

  const { mutate: submitContact, isPending } = useSubmitContact();

  const onSubmit = (data: FormValues) => {
    // Check for duplicate submission
    const { isDuplicate, hoursRemaining } = checkEmailSubmission(data.email);

    if (isDuplicate) {
      toast.info(
        `This email was already submitted. You can submit again in ${hoursRemaining} hour${hoursRemaining === 1 ? "" : "s"}.`,
      );
      return;
    }

    submitContact(
      {
        name: "guest",
        email: data.email,
        subject: "general",
        phone: "",
        message: "Getting started request",
      },
      {
        onSuccess: () => {
          recordEmailSubmission(data.email);
          form.reset();
        },
      },
    );
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className={className}>
      <div className="rounded-full border border-black/20 relative w-full min-w-[400px] max-w-[465px] h-[60px] flex items-center bg-white">
        <Input
          placeholder="Enter your email..."
          {...form.register("email")}
          className="py-3 px-2 pl-5 bg-transparent border-0 shadow-none text-[#5B5A64] text-[16px] focus-visible:ring-0 focus-visible:ring-offset-0"
          data-testid="get-started-email-input"
        />
        <Button
          type="submit"
          variant="ghost"
          disabled={isPending}
          className="rounded-full bg-[#F9432B] hover:bg-[#e03d27]! text-white hover:text-white! py-3 px-2 absolute right-[3px] top-[3px] w-[180px] h-[52px] text-[16px] transition-all duration-300 ease-in-out hover:tracking-wider hover:scale-[1.002] disabled:bg-[#F9432B]/80 disabled:hover:bg-[#F9432B]/80 disabled:text-white/80"
          data-testid="get-started-submit-button"
        >
          {isPending ? "Submitting..." : "Get started for free"}
        </Button>
      </div>
      {form.formState.errors.email && (
        <p className="text-red-500 text-sm mt-2 text-center">{form.formState.errors.email.message}</p>
      )}
    </form>
  );
}
