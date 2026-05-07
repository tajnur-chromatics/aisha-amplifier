"use client";

import { CheckCircle2, ExternalLink } from "lucide-react";
import React from "react";
import InstagramLogo from "@/assets/logos/instagram";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface InstagramPrerequisitesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onProceed: () => void;
}

export const InstagramPrerequisitesModal: React.FC<InstagramPrerequisitesModalProps> = ({
  isOpen,
  onClose,
  onProceed,
}) => {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="relative">
              <div className="absolute inset-0 bg-pink-500/10 blur-2xl rounded-full" />
              <div className="relative flex items-center justify-center">
                <div className="bg-white/40 dark:bg-black/20 p-3 rounded-full! shadow-lg border border-gray-100 dark:border-gray-700">
                  <InstagramLogo className="w-10 h-10" data-testid="instagram-icon" />
                </div>
              </div>
            </div>
          </div>
          <DialogTitle className="text-xl">Before Connecting Instagram</DialogTitle>
          <DialogDescription className="text-base">
            Please ensure you meet these requirements before connecting your Instagram account. This will ensure a
            smooth connection process.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <Accordion type="single" collapsible className="w-full">
            {/* Requirement 1: Convert to Professional Account */}
            <AccordionItem value="professional-account">
              <AccordionTrigger className="text-left">
                <div className="flex items-center gap-3">
                  <Badge variant="outline" className="text-xs">
                    1
                  </Badge>
                  <span className="font-medium">Convert to Professional Account</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="space-y-3 pl-8">
                <p className="text-muted-foreground">
                  To connect Instagram to our platform, you need a Professional account (Business or Creator). Personal
                  Instagram accounts cannot be used for publishing through third-party tools.
                </p>
                <div className="bg-muted/30 p-4 rounded-lg space-y-2">
                  <h4 className="font-medium flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    How to convert to a Professional account:
                  </h4>
                  <ol className="text-sm space-y-1 ml-6 list-decimal">
                    <li>Open the Instagram app on your phone and go to your profile</li>
                    <li>Tap the menu (≡) in the top right corner</li>
                    <li>Tap "Settings and privacy"</li>
                    <li>Scroll down and tap "Account type and tools"</li>
                    <li>Tap "Switch to professional account"</li>
                    <li>Tap "Continue" through the setup screens</li>
                    <li>Select a category that best describes your business and tap "Done"</li>
                    <li>Choose "Business" or "Creator" based on your needs</li>
                    <li>Add contact details (optional) or tap "Don't use my contact info"</li>
                    <li>Complete the setup process</li>
                  </ol>
                </div>
                <a
                  href="https://help.instagram.com/502981923235522"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm text-pink-600 dark:text-pink-400 hover:underline"
                >
                  <ExternalLink className="h-3 w-3" />
                  Instagram Professional Account Setup (Official Guide)
                </a>
              </AccordionContent>
            </AccordionItem>
          </Accordion>

          <div className="bg-pink-50 dark:bg-pink-950/30 p-4 rounded-lg">
            <p className="text-sm text-pink-800 dark:text-pink-200">
              <strong>Important:</strong> Once you've converted to a Professional account, you can proceed with
              connecting your Instagram account. The connection process will ask for permissions to manage your
              Instagram account and publish content on your behalf.
            </p>
          </div>
        </div>

        <DialogFooter className="flex flex-col gap-3 sm:flex-col">
          <Button onClick={onProceed} size="lg" className="w-full">
            I've converted my account - Connect Instagram
          </Button>
          <Button onClick={onClose} variant="outline" size="lg" className="w-full">
            Cancel - I'll do this later
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
