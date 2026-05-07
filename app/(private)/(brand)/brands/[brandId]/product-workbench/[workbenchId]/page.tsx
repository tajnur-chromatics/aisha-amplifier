"use client";

import { ArrowLeft, ArrowRight, Film, ImageIcon, Settings2, SlidersHorizontal } from "lucide-react";
import { motion } from "motion/react";
import Image, { StaticImageData } from "next/image";
import { useRouter } from "next/navigation";
import { use } from "react";
import { Button } from "@/components/ui/button";
import handheldUgcImg from "@/features/product-workbench/assets/feature-images/handheld_ugc.webp";
import lifestyleShotImg from "@/features/product-workbench/assets/feature-images/lifestyle_shot.webp";
import sceneFlowImg from "@/features/product-workbench/assets/feature-images/scene_flow.png";
import socialMediaPostImg from "@/features/product-workbench/assets/feature-images/social_media_post.png";
import productSwapImg from "@/features/product-workbench/assets/feature-images/swap.png";
import { useProductWorkbench } from "@/features/product-workbench/hooks/use-product-workbench";
import { cn } from "@/lib/utils";

type ModeCategory = "VIDEO" | "IMAGE";

interface GenerationMode {
  id: string;
  title: string;
  description: string;
  category: ModeCategory;
  stats: string[];
  image: StaticImageData;
  route: string;
  testId: string;
}

export default function WorkbenchHubPage({ params }: { params: Promise<{ brandId: string; workbenchId: string }> }) {
  const router = useRouter();
  const { brandId, workbenchId } = use(params);
  const { data: workbench } = useProductWorkbench(Number(workbenchId));

  const MODES: GenerationMode[] = [
    {
      id: "product-swap",
      title: "Product Swap",
      description:
        "Drop a video and the product you want in it. Aisha swaps the original product for yours. Lighting, shadows, reflections, and camera moves all stay intact.",
      category: "VIDEO",
      stats: ["SOURCE VIDEO", "PRODUCT IMAGES", "AUTO MATCH"],
      image: productSwapImg,
      route: `/brands/${brandId}/product-workbench/${workbenchId}/jobs/product-swap`,
      testId: "product-swap-mode-card",
    },
    {
      id: "scene-flow",
      title: "Scene Flow",
      description:
        "Stitch a few keyframes into a short cinematic video. Camera moves, depth, and pacing are yours to direct.",
      category: "VIDEO",
      stats: ["MULTI-SCENE", "REF IMAGES", "CAMERA CONTROL"],
      image: sceneFlowImg,
      route: `/brands/${brandId}/product-workbench/${workbenchId}/jobs/scene-flow`,
      testId: "scene-flow-mode-card",
    },
    {
      id: "lifestyle-shot",
      title: "Lifestyle Shot",
      description:
        "Drop your product and we place it into a real lifestyle scene. Cafe, home, gym, outdoors. Looks like it was photographed there.",
      category: "IMAGE",
      stats: ["SCENE LIBRARY", "NATURAL LIGHT", "EDITORIAL"],
      image: lifestyleShotImg,
      route: `/brands/${brandId}/product-workbench/${workbenchId}/jobs/lifestyle-shot`,
      testId: "lifestyle-shot-mode-card",
    },
    {
      id: "handheld-ugc",
      title: "Hand-Held UGC",
      description:
        "Drop your product. We generate an iPhone-style shot of a hand holding it. The kind of UGC creative that outperforms studio shots on Meta and TikTok.",
      category: "IMAGE",
      stats: ["UGC LOOK", "IN-USE SHOTS", "AD-READY"],
      image: handheldUgcImg,
      route: `/brands/${brandId}/product-workbench/${workbenchId}/jobs/handheld-ugc`,
      testId: "handheld-ugc-mode-card",
    },
    {
      id: "social-post",
      title: "Social Media Post",
      description:
        "Turn a plain product photo into a finished ad. Splashes, scene, hero lighting, the whole thing art-directed for you.",
      category: "IMAGE",
      stats: ["AD CREATIVE", "PLATFORM-AWARE", "AUTO STYLED"],
      image: socialMediaPostImg,
      route: `/brands/${brandId}/product-workbench/${workbenchId}/jobs/social-post`,
      testId: "social-post-mode-card",
    },
  ];

  const [featured, second, ...bottom] = MODES;

  const handleSelect = (mode: GenerationMode) => {
    router.push(mode.route);
  };

  const advancedRoute = `/brands/${brandId}/product-workbench/${workbenchId}/jobs/new`;
  const manageRoute = `/brands/${brandId}/product-workbench/${workbenchId}/manage`;

  return (
    <div className="px-4 sm:px-6 py-5 mx-auto max-w-7xl">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => router.push(`/brands/${brandId}/product-workbench`)}
        className="-ml-2 mb-4 w-fit text-muted-foreground hover:text-foreground transition-colors"
        data-testid="back-to-workbenches-btn"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </Button>

      <div className="mb-6 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-4">
        <div className="min-w-0">
          <h1
            className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground mb-1.5 truncate"
            data-testid="workbench-hub-title"
          >
            {workbench?.name || "Workbench"}
          </h1>
          <p className="text-sm text-muted-foreground max-w-lg leading-relaxed">
            Pick a mode and let Aisha do the heavy lifting. Each one is tuned for a single job. Need finer control?
            Switch to Advanced.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push(manageRoute)}
            data-testid="manage-workbench-btn"
            className="gap-2 w-fit"
          >
            <Settings2 className="h-3.5 w-3.5" />
            Manage Workbench
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push(advancedRoute)}
            data-testid="advanced-generation-btn"
            className="gap-2 w-fit"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Advanced Generation
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[3fr_2fr] gap-3 sm:gap-5 mb-3 sm:mb-5">
        <HeroCard mode={featured} onSelect={handleSelect} large />
        <HeroCard mode={second} onSelect={handleSelect} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
        {bottom.map((mode) => (
          <HeroCard key={mode.id} mode={mode} onSelect={handleSelect} compact />
        ))}
      </div>
    </div>
  );
}

function CategoryBadge({ category, compact = false }: { category: ModeCategory; compact?: boolean }) {
  const Icon = category === "VIDEO" ? Film : ImageIcon;
  return (
    <span
      className={cn(
        "absolute top-3 left-3 z-10 inline-flex items-center gap-1.5 rounded-full bg-black/55 backdrop-blur-md border border-white/15 text-white font-bold tracking-widest uppercase shadow-sm",
        compact ? "text-[9px] px-2 py-0.5" : "text-[10px] px-2.5 py-1",
      )}
    >
      <Icon className={cn(compact ? "h-2.5 w-2.5" : "h-3 w-3")} />
      {category}
    </span>
  );
}

function HeroCard({
  mode,
  onSelect,
  large = false,
  compact = false,
}: {
  mode: GenerationMode;
  onSelect: (mode: GenerationMode) => void;
  large?: boolean;
  compact?: boolean;
}) {
  const heroH = large ? "h-56" : compact ? "h-36" : "h-56";
  const titleSize = large ? "text-xl" : compact ? "text-sm font-semibold" : "text-lg";
  const descSize = compact ? "text-xs" : "text-sm";
  const padContent = large ? "p-5" : compact ? "p-3.5" : "p-5";
  const tagPad = compact ? "px-1.5 py-0.5" : "px-2 py-0.5";

  return (
    <motion.div
      whileHover={{ scale: 1.018, y: -3 }}
      transition={{ type: "spring", stiffness: 350, damping: 30 }}
      data-testid={mode.testId}
      role="button"
      tabIndex={0}
      onClick={() => onSelect(mode)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(mode);
        }
      }}
      className={cn(
        "group flex flex-col h-full rounded-2xl overflow-hidden cursor-pointer",
        "border border-gray-200 dark:border-white/[0.08]",
        "hover:border-gray-300 dark:hover:border-white/[0.15]",
        "hover:shadow-xl dark:hover:shadow-2xl",
        "bg-white dark:bg-card",
        "transition-all duration-300",
      )}
    >
      <div className={cn("relative overflow-hidden", heroH)}>
        <CategoryBadge category={mode.category} compact={compact} />
        <Image
          src={mode.image}
          alt={mode.title}
          fill
          className={cn(
            "object-cover transition-transform duration-300 group-hover:scale-105",
            mode.id === "product-swap" ? "object-bottom" : "object-center",
          )}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
      </div>

      <div className={cn(padContent, "flex-1 flex flex-col justify-between gap-2")}>
        <div>
          <h3 className={cn("text-foreground tracking-tight", titleSize)}>{mode.title}</h3>
          <p className={cn(descSize, "text-muted-foreground mt-1 leading-relaxed line-clamp-2")}>{mode.description}</p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {mode.stats.map((s) => (
            <span
              key={s}
              className={cn(
                "inline-flex items-center rounded-md border bg-gray-50 dark:bg-white/[0.03]",
                "border-gray-200 dark:border-white/[0.06]",
                tagPad,
                "text-[9px] font-semibold text-muted-foreground/60 dark:text-muted-foreground/60 tracking-wider",
              )}
            >
              {s}
            </span>
          ))}
        </div>

        <div className="flex items-center gap-1.5 text-xs font-bold group-hover:gap-2.5 transition-all duration-200 pt-1 text-primary">
          Start creating <ArrowRight className="h-3.5 w-3.5" />
        </div>
      </div>
    </motion.div>
  );
}
