import { Hash, Lightbulb, NotebookPen } from "lucide-react";

const iconClassName = "w-4 h-4 text-primary group-hover:text-primary transition-colors";

export const QUICK_INSTRUCTIONS = [
  {
    icon: <NotebookPen className={iconClassName} />,
    label: "Write a Caption",
    description: "Engaging copy for any platform",
    prompt: "Write a catchy Instagram caption for a new product launch.",
  },
  {
    icon: <Hash className={iconClassName} />,
    label: "Hashtag Suggestions",
    description: "Trending tags to boost reach",
    prompt: "Suggest trending hashtags for my brand to increase reach.",
  },
  {
    icon: <Lightbulb className={iconClassName} />,
    label: "Post Ideas",
    description: "Creative inspiration for your feed",
    prompt: "Give me 5 creative post ideas for my Facebook page.",
  },
];
