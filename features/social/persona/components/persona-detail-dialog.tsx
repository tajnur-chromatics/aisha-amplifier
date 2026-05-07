"use client";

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
import { UserAiPersonaProfile } from "@/features/social/persona/types/persona-profile-types";
import { User, Pencil, Trash2 } from "lucide-react";

interface PersonaDetailDialogProps {
  profile: UserAiPersonaProfile | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit: () => void;
  onDelete: () => void;
}

function DetailItem({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-sm font-medium">{value || "N/A"}</p>
    </div>
  );
}

export function PersonaDetailDialog({
  profile,
  open,
  onOpenChange,
  onEdit,
  onDelete,
}: PersonaDetailDialogProps) {
  if (!profile) return null;

  const tabTriggerClass =
    "rounded-full data-[state=active]:bg-white/55 dark:data-[state=active]:bg-white/10";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl h-[50vh] flex flex-col">
        <DialogHeader className="shrink-0">
          <DialogTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            {profile.persona}
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-hidden">
          <Tabs defaultValue="voice" className="h-full flex flex-col">
            <TabsList className="w-full bg-[#B1BFDA33] dark:bg-white/5 rounded-full p-1">
              <TabsTrigger value="voice" className={tabTriggerClass}>
                Voice & Tone
              </TabsTrigger>
              <TabsTrigger value="content" className={tabTriggerClass}>
                Content
              </TabsTrigger>
              <TabsTrigger value="style" className={tabTriggerClass}>
                Style
              </TabsTrigger>
              <TabsTrigger value="brand" className={tabTriggerClass}>
                Brand
              </TabsTrigger>
            </TabsList>

            <div className="flex-1 overflow-hidden mt-4">
              <ScrollArea className="h-full pr-4">
                <TabsContent value="voice" className="mt-0 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <DetailItem label="Tone" value={profile.tone} />
                    <DetailItem
                      label="Emotion Intensity"
                      value={profile.emotionIntensity}
                    />
                    <DetailItem
                      label="Voice Style"
                      value={profile.voiceStyle}
                    />
                    <DetailItem label="Sentiment" value={profile.sentiment} />
                    <DetailItem label="POV" value={profile.pov} />
                    <DetailItem label="Persona" value={profile.persona} />
                  </div>
                </TabsContent>

                <TabsContent value="content" className="mt-0 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <DetailItem label="Topics" value={profile.topics} />
                    <DetailItem label="Keywords" value={profile.keywords} />
                    <DetailItem
                      label="Core Messages"
                      value={profile.coreMessages}
                    />
                    <DetailItem
                      label="Signature Phrases"
                      value={profile.signaturePhrases}
                    />
                    <DetailItem
                      label="Hook Types"
                      value={profile.commonHookTypes}
                    />
                    <DetailItem label="Hook Tone" value={profile.hookTone} />
                  </div>
                  <div className="grid grid-cols-4 gap-4 pt-2">
                    <DetailItem
                      label="Personal Story %"
                      value={`${profile.ratioPersonalStory}%`}
                    />
                    <DetailItem
                      label="Teaching %"
                      value={`${profile.ratioTeaching}%`}
                    />
                    <DetailItem
                      label="Opinion %"
                      value={`${profile.ratioOpinion}%`}
                    />
                    <DetailItem label="CTA %" value={`${profile.ratioCTA}%`} />
                  </div>
                </TabsContent>

                <TabsContent value="style" className="mt-0 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <DetailItem
                      label="Sentence Length"
                      value={profile.sentenceLength}
                    />
                    <DetailItem
                      label="Paragraph Style"
                      value={profile.paragraphStyle}
                    />
                    <DetailItem
                      label="Preferred Length"
                      value={profile.preferredLength}
                    />
                    <DetailItem
                      label="Word Count"
                      value={profile.wordCountRange}
                    />
                    <DetailItem
                      label="Emoji Frequency"
                      value={profile.emojiFrequency}
                    />
                    <DetailItem
                      label="Emoji Types"
                      value={profile.emojiTypes}
                    />
                    <DetailItem
                      label="Emoji Placement"
                      value={profile.emojiPlacement}
                    />
                    <DetailItem
                      label="Hashtag Usage"
                      value={profile.hashtagUsage}
                    />
                    <DetailItem
                      label="Capitalization"
                      value={profile.capitalization}
                    />
                    <DetailItem
                      label="Punctuation"
                      value={profile.punctuationPatterns}
                    />
                  </div>
                </TabsContent>

                <TabsContent value="brand" className="mt-0 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <DetailItem
                      label="Identity Type"
                      value={profile.identityType}
                    />
                    <DetailItem
                      label="Narrative Archetype"
                      value={profile.narrativeArchetype}
                    />
                    <DetailItem
                      label="Brand Types"
                      value={profile.brandTypes || "N/A"}
                    />
                    <DetailItem
                      label="Brand Attitude"
                      value={profile.brandAttitude || "N/A"}
                    />
                    <DetailItem label="CTA Type" value={profile.ctaType} />
                    <DetailItem
                      label="CTA Placement"
                      value={profile.ctaPlacement}
                    />
                    <DetailItem label="CTA Tone" value={profile.ctaTone} />
                    <DetailItem label="Platform" value={profile.platform} />
                  </div>
                </TabsContent>
              </ScrollArea>
            </div>
          </Tabs>
        </div>

        <DialogFooter className="shrink-0 gap-2">
          <Button onClick={onEdit}>
            <Pencil className="h-4 w-4 mr-2" />
            Edit
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
