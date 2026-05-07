"use client";

import { PhoneInput } from "@/components/common/phone-input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useSubmitContact } from "../hooks/use-submit-contact";

// Define the form schema with Zod
const formSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  phone: z.string().optional(),
  subject: z.string().min(1, "Please select a subject"),
  message: z.string().min(10, "Message must be at least 10 characters"),
});

// TypeScript type for the form values
type FormValues = z.infer<typeof formSchema>;

export default function ContactForm() {
  // Initialize form with react-hook-form and zod validation
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      subject: "",
      message: "",
    },
  });

  // Initialize the contact mutation hook
  const { mutate: submitContact, isPending } = useSubmitContact();

  // Handle form submission
  const onSubmit = (data: FormValues) => {
    submitContact(data, {
      onSuccess: () => {
        form.reset();
      },
    });
  };

  const inputClassName = "border-[#ffcab3] bg-white text-[#252528] placeholder:text-[#4E566D]/50";

  return (
    <Card className="shadow-sm bg-[#fff5f1] border border-[#ffcab3] h-full">
      <CardContent className="p-8 h-full">
        <div className="space-y-8">
          <div className="border-b border-[#ffcab3] pb-6">
            <h2 className="text-xl font-semibold text-[#252528] mb-3">
              Send us a Message
            </h2>
            <p className="text-[#4E566D] leading-relaxed">
              Fill out the form below and we'll get back to you as soon as
              possible.
            </p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[#252528] font-semibold">
                      Name
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Your name"
                        className={inputClassName}
                        {...field}
                        data-testid="contact-name-input"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[#252528] font-semibold">
                      Email
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="your.email@example.com"
                        className={inputClassName}
                        {...field}
                        data-testid="contact-email-input"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[#252528] font-semibold">
                      Phone (optional)
                    </FormLabel>
                    <FormControl>
                      <PhoneInput
                        placeholder="Enter phone number"
                        inputClassName={inputClassName}
                        buttonClassName="bg-white"
                        value={field.value}
                        onChange={field.onChange}
                        data-testid="contact-phone-input"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="subject"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[#252528] font-semibold">
                      Subject
                    </FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl className="w-full">
                        <SelectTrigger
                          className={inputClassName}
                          data-testid="contact-subject-select"
                        >
                          <SelectValue placeholder="Select a subject" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="general">General Inquiry</SelectItem>
                        <SelectItem value="support">
                          Technical Support
                        </SelectItem>
                        <SelectItem value="feedback">Feedback</SelectItem>
                        <SelectItem value="partnership">Partnership</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="message"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[#252528] font-semibold">
                      Message
                    </FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="How can we help you?"
                        className={inputClassName}
                        {...field}
                        rows={5}
                        data-testid="contact-message-textarea"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                className="w-full bg-[#fd715e] hover:bg-[#F9432B] text-white"
                disabled={isPending}
                data-testid="contact-submit-button"
              >
                {isPending ? "Sending..." : "Send Message"}
              </Button>
            </form>
          </Form>
        </div>
      </CardContent>
    </Card>
  );
}