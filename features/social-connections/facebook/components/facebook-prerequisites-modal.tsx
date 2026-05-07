"use client";

import { CheckCircle2, ExternalLink } from "lucide-react";
import React from "react";
import FacebookLogo from "@/assets/logos/facebook";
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

interface FacebookPrerequisitesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onProceed: () => void;
}

export const FacebookPrerequisitesModal: React.FC<FacebookPrerequisitesModalProps> = ({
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
              <div className="absolute inset-0 bg-blue-500/10 blur-2xl rounded-full" />
              <div className="relative flex items-center">
                <div className="bg-white/40 dark:bg-black/20 p-3 rounded-full! shadow-lg border border-gray-100 dark:border-gray-700">
                  <FacebookLogo className="w-10 h-10" />
                </div>
                <div className="bg-white/40 dark:bg-black/20 p-3 rounded-full! shadow-lg border border-gray-100 dark:border-gray-700 -ml-3">
                  <InstagramLogo className="w-10 h-10" />
                </div>
              </div>
            </div>
          </div>
          <DialogTitle className="text-xl">Before Connecting Facebook & Instagram</DialogTitle>
          <DialogDescription className="text-base">
            Please ensure you meet these requirements before connecting your accounts. This will ensure a smooth
            connection process.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <Accordion type="single" collapsible className="w-full">
            {/* Requirement 1: Facebook Page */}
            <AccordionItem value="facebook-page">
              <AccordionTrigger className="text-left">
                <div className="flex items-center gap-3">
                  <Badge variant="outline" className="text-xs">
                    1
                  </Badge>
                  <span className="font-medium">You need a Facebook Page</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="space-y-3 pl-8">
                <p className="text-muted-foreground">
                  A Facebook Page is required to publish content through our platform. Personal Facebook profiles cannot
                  be used for business integrations.
                </p>
                <div className="bg-muted/30 p-4 rounded-lg space-y-2">
                  <h4 className="font-medium flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    How to create a Facebook Page:
                  </h4>
                  <ol className="text-sm space-y-1 ml-6 list-decimal">
                    <li>Go to facebook.com and log into your personal account</li>
                    <li>Click "Pages" in the left sidebar</li>
                    <li>Click "Create new Page"</li>
                    <li>Choose a Page name and category</li>
                    <li>Complete your Page setup with description and profile picture</li>
                  </ol>
                </div>
                <a
                  href="https://www.facebook.com/pages/create"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400 hover:underline"
                >
                  <ExternalLink className="h-3 w-3" />
                  Create Facebook Page (Official Meta Guide)
                </a>
              </AccordionContent>
            </AccordionItem>

            {/* Requirement 2: Instagram Business/Creator Account */}
            <AccordionItem value="instagram-business">
              <AccordionTrigger className="text-left">
                <div className="flex items-center gap-3">
                  <Badge variant="outline" className="text-xs">
                    2
                  </Badge>
                  <span className="font-medium">Instagram Business or Creator Account Required</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="space-y-3 pl-8">
                <p className="text-muted-foreground">
                  To connect Instagram to our platform, you need either a Business or Creator account. Personal
                  Instagram accounts cannot be used for publishing through third-party tools.
                </p>
                <div className="bg-muted/30 p-4 rounded-lg space-y-2">
                  <h4 className="font-medium flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    How to switch to Business/Creator account:
                  </h4>
                  <ol className="text-sm space-y-1 ml-6 list-decimal">
                    <li>Open the Instagram app on your phone</li>
                    <li>Go to your profile and tap the menu (≡) in the top right</li>
                    <li>Tap "Settings and privacy" → "Account type and tools"</li>
                    <li>Tap "Switch to professional account"</li>
                    <li>Choose "Business" or "Creator" based on your needs</li>
                    <li>Complete the setup process</li>
                  </ol>
                </div>
                <a
                  href="https://help.instagram.com/502981923235522"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400 hover:underline"
                >
                  <ExternalLink className="h-3 w-3" />
                  Instagram Business Account Setup (Official Meta Guide)
                </a>
              </AccordionContent>
            </AccordionItem>

            {/* Requirement 3: Link Instagram to Facebook Page */}
            <AccordionItem value="link-accounts">
              <AccordionTrigger className="text-left">
                <div className="flex items-center gap-3">
                  <Badge variant="outline" className="text-xs">
                    3
                  </Badge>
                  <span className="font-medium">Link Instagram to Your Facebook Page</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="space-y-3 pl-8">
                <p className="text-muted-foreground">
                  Your Instagram Business/Creator account must be connected to your Facebook Page. This allows our
                  platform to manage both accounts together.
                </p>
                <div className="bg-muted/30 p-4 rounded-lg space-y-2">
                  <h4 className="font-medium flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    How to link your accounts:
                  </h4>
                  <ol className="text-sm space-y-1 ml-6 list-decimal">
                    <li>Open Instagram app and go to your Business/Creator profile</li>
                    <li>Tap menu (≡) → "Settings and privacy" → "Account type and tools"</li>
                    <li>Tap "Pages" under "Business tools and controls"</li>
                    <li>Tap "Connect Page" or "Link Page"</li>
                    <li>Select your Facebook Page from the list</li>
                    <li>Confirm the connection</li>
                  </ol>
                </div>
                <a
                  href="https://help.instagram.com/570895513091465"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400 hover:underline"
                >
                  <ExternalLink className="h-3 w-3" />
                  Link Instagram to Facebook Page (Official Meta Guide)
                </a>
              </AccordionContent>
            </AccordionItem>
          </Accordion>

          <div className="bg-blue-50 dark:bg-blue-950/30 p-4 rounded-lg">
            <p className="text-sm text-blue-800 dark:text-blue-200">
              <strong>Important:</strong> Once you've completed all three steps above, you can proceed with connecting
              your accounts. The connection process will ask for permissions to manage your Facebook Page and Instagram
              account.
            </p>
          </div>
        </div>

        <DialogFooter className="flex flex-col gap-3 sm:flex-col">
          <Button onClick={onProceed} size="lg" className="w-full">
            I've completed these steps - Connect Facebook & Instagram
          </Button>
          <Button onClick={onClose} variant="outline" size="lg" className="w-full">
            Cancel - I'll do this later
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
