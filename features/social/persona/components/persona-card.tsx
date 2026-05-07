"use client";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { UserAiPersonaProfile } from "@/features/social/persona/types/persona-profile-types";
import { User, MessageSquare, Sparkles, Target } from "lucide-react";

interface PersonaCardProps {
  profile: UserAiPersonaProfile;
  onClick: (profile: UserAiPersonaProfile) => void;
}

const getPlatformColor = (platform: string) => {
  switch (platform.toLowerCase()) {
    case "facebook":
      return "bg-blue-100 text-blue-700";
    case "instagram":
      return "bg-pink-100 text-pink-700";
    case "tiktok":
      return "bg-slate-100 text-slate-700";
    case "twitter":
      return "bg-sky-100 text-sky-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
};

export function PersonaCard({ profile, onClick }: PersonaCardProps) {
  return (
    <Card
      className="p-4 cursor-pointer hover:shadow-md transition-shadow border"
      onClick={() => onClick(profile)}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
            <User className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="font-medium text-sm">{profile.persona}</p>
            <p className="text-xs text-muted-foreground">{profile.identityType}</p>
          </div>
        </div>
        <Badge className={getPlatformColor(profile.platform)}>
          {profile.platform}
        </Badge>
      </div>

      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <MessageSquare className="h-3 w-3" />
          <span>Tone: {profile.tone}</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Sparkles className="h-3 w-3" />
          <span>Voice: {profile.voiceStyle}</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Target className="h-3 w-3" />
          <span>Length: {profile.preferredLength}</span>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-1">
        {profile.topics.split(",").slice(0, 3).map((topic, idx) => (
          <Badge key={idx} variant="secondary" className="text-xs">
            {topic.trim()}
          </Badge>
        ))}
      </div>
    </Card>
  );
}