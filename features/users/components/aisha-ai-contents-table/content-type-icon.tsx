import { FileText, Image, Video } from "lucide-react";

import { AishaContentType } from "@/features/users/types/aisha-ai-contents.types";

export const ContentTypeIcon = ({ contentType }: { contentType: number }) => {
  switch (contentType) {
    case AishaContentType.Text:
      return <FileText className="w-4 h-4 text-blue-500" />;
    case AishaContentType.Image:
      // eslint-disable-next-line jsx-a11y/alt-text
      return <Image className="w-4 h-4 text-purple-500" aria-hidden="true" />;
    case AishaContentType.Video:
      return <Video className="w-4 h-4 text-red-500" />;
    default:
      return <FileText className="w-4 h-4 text-muted-foreground" />;
  }
};
