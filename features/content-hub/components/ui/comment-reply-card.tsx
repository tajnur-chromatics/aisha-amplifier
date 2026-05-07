import { Button } from "@/components/ui/button";
import { Send, Wand2 } from "lucide-react";

import { Textarea } from "@/components/ui/textarea";
import CornerUpLeft from "@/assets/icons/content-hub-icons/corner-up-left";

export function CommentReplyCard() {
  return (
    <div className="rounded-2xl p-5 bg-white/30 dark:bg-white/8 border border-white/30 dark:border-white/7">
      <div className="mb-3">
         <h1 className="text-lg flex items-center gap-3"><CornerUpLeft/>Reply to Comment</h1>
      </div>
      <div className="mt-5 rounded-2xl bg-[#B1BFDA33] dark:bg-white/10">
        <Textarea rows={10} placeholder="write your reply"  className="rounded-2xl p-5 resize-none bg-[#B1BFDA33] dark:bg-white/10" />
      </div>
      <div className="flex items-center gap-3 mt-5">
        <Button className="bg-primary">
          <Wand2 className="text-info dark:text-black" /> AI Reply
        </Button>
        <Button className="bg-white/55 text-black dark:bg-white/10 border border-white/80 dark:border-white/5 dark:text-white hover:bg-white/70 hover:text-black">
          <Send /> Send Reply
        </Button>
      </div>
    </div>
  );
}
