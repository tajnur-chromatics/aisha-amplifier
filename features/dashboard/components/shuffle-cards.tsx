"use client";

import { Loader2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import rehypeSanitize from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import NewAiIcon from "@/assets/icons/icons-v2/new-ai-icon";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { BRAND } from "@/constants/brand";
import { markdownComponents } from "@/features/content-assistant/utils/constants";

/* ─── Types ─── */
export interface ShuffleCardContent {
  id: number;
  badge: string;
  heading: string;
  description: string;
  stats: string;
  primaryAction?: {
    label: string;
    onClick: () => void;
    icon?: React.ReactNode;
    isLoading?: boolean;
    loadingLabel?: string;
    disabled?: boolean;
  };
  secondaryAction?: {
    label: string;
    onClick: () => void;
    disabled?: boolean;
  };
}

interface ShuffleCardsProps {
  cards?: ShuffleCardContent[];
}

/* ─── Default Data ─── */
const defaultCardsData: ShuffleCardContent[] = [
  {
    id: 1,
    badge: "Aisha Operations Active",
    heading: `${BRAND.aiName} is actively running your brands today.`,
    description: `${BRAND.aiName} continuously analyzes all brands to surface risks, priorities, and opportunities.`,
    stats: "3 brands running automation · 10 posts scheduled · 1 brand needs attention",
    primaryAction: { label: "Pause all Automation", onClick: () => {} },
    secondaryAction: { label: "View affected brands", onClick: () => {} },
  },
  {
    id: 2,
    badge: "Content Queue Ready",
    heading: "Your content pipeline is loaded.",
    description: "AI-generated posts are queued and ready for review across all connected brands.",
    stats: "12 posts queued · 4 brands covered · 2 awaiting approval",
    primaryAction: { label: "Review Queue", onClick: () => {} },
    secondaryAction: { label: "Auto-approve all", onClick: () => {} },
  },
  {
    id: 3,
    badge: "Performance Alert",
    heading: "One brand is underperforming this week.",
    description: "Engagement dropped 18% on @flavor_house. Aisha suggests a content refresh.",
    stats: "1 alert · 2 suggestions ready · next review in 3h",
    primaryAction: { label: "View Suggestions", onClick: () => {} },
    secondaryAction: { label: "Dismiss alert", onClick: () => {} },
  },
];

/* ─── Compact prose reset for card descriptions ─── */
const cardProseClasses =
  "prose prose-sm dark:prose-invert max-w-none " +
  // Reset all spacing so markdown doesn't blow out the card layout
  "[&_p]:my-0 [&_ul]:my-0 [&_ol]:my-0 [&_li]:my-0 [&_h1]:my-0 [&_h2]:my-0 [&_h3]:my-0 [&_h4]:my-0 [&_blockquote]:my-0 [&_pre]:my-0 " +
  // Inherit the card's text color instead of prose defaults
  "[&_p]:text-inherit [&_li]:text-inherit [&_strong]:text-inherit [&_h1]:text-inherit [&_h2]:text-inherit [&_h3]:text-inherit [&_h4]:text-inherit " +
  // Keep font-size consistent with the card
  "[&_p]:text-[inherit] [&_li]:text-[inherit] [&_h1]:text-base [&_h2]:text-sm [&_h3]:text-sm [&_h4]:text-sm [&_h1]:font-semibold [&_h2]:font-semibold " +
  // Tight list styling
  "[&_ul]:pl-4 [&_ol]:pl-4 [&_li]:pl-0";

/* ─── Clamped Description with "Show More" Popover ─── */
function ClampedDescription({ text }: { text: string }) {
  const textRef = useRef<HTMLDivElement>(null);
  const [isClamped, setIsClamped] = useState(false);

  useEffect(() => {
    const el = textRef.current;
    if (el) {
      setIsClamped(el.scrollHeight > el.clientHeight);
    }
  }, [text]);

  const [open, setOpen] = useState(false);

  const renderedMarkdown = (
    <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeSanitize]} components={markdownComponents}>
      {text}
    </ReactMarkdown>
  );

  if (!isClamped) {
    return (
      <div
        ref={textRef}
        className={`text-sm sm:text-base text-gray-500 dark:text-gray-400 mt-1 line-clamp-3 xl:line-clamp-2 ${cardProseClasses}`}
      >
        {renderedMarkdown}
      </div>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <div
          ref={textRef}
          className={`text-sm sm:text-base text-gray-500 dark:text-gray-400 mt-1 line-clamp-3 xl:line-clamp-2 cursor-pointer ${cardProseClasses}`}
          onClick={(e) => e.stopPropagation()}
          onMouseEnter={() => setOpen(true)}
          onMouseLeave={() => setOpen(false)}
        >
          {renderedMarkdown}
        </div>
      </PopoverTrigger>
      <PopoverContent
        side="bottom"
        align="start"
        sideOffset={8}
        className="w-auto max-w-2xl rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-4 shadow-lg"
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
      >
        <div className={`text-sm text-gray-600 dark:text-gray-300 leading-relaxed ${cardProseClasses}`}>
          {renderedMarkdown}
        </div>
      </PopoverContent>
    </Popover>
  );
}

/* ─── Shared GlowCard ─── */
function GlowCard({ card, isActive }: { card: ShuffleCardContent; isActive: boolean }) {
  const wrapperClass = isActive ? "glow-card glow-card-animation" : "border-card";

  return (
    <div className={`w-full h-full rounded-3xl rounded-b-none ${wrapperClass} p-1.5 pb-0`}>
      <div className="w-full h-full rounded-[calc(1.5rem-2px)] rounded-b-none p-6 sm:p-8 md:p-10 xl:pt-5 bg-white dark:bg-gray-900">
        <div className={!isActive ? "invisible" : undefined}>
          {/* Badge */}
          <div className="flex items-center gap-2 text-xs text-gray-500 mb-2 animated-border-2 w-fit rounded-full p-2">
            <NewAiIcon className="text-[#EF4444] w-5 h-5" />
            <span className="truncate text-gray-700 dark:text-gray-300">{card.badge}</span>
          </div>

          {/* Heading — highlight "today" with animated gradient */}
          <h1 className="text-xl sm:text-2xl font-semibold">
            {card.heading.includes("today") ? (
              <>
                {card.heading.split("today")[0]}
                <motion.span
                  className="bg-gradient-to-r from-[#EF4444] via-[#A855F7] to-[#EF4444] bg-[length:200%_auto] bg-clip-text text-transparent font-bold"
                  animate={{ backgroundPosition: ["0% center", "200% center"] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                >
                  today
                </motion.span>
                {card.heading.split("today")[1]}
              </>
            ) : (
              card.heading
            )}
          </h1>

          {/* Description */}
          <ClampedDescription text={card.description} />

          {/* Stats */}
          <p className="text-sm font-medium mt-2">
            {card.stats}
            {card.stats && (
              <>
                {" · "}
                <motion.span
                  className="bg-gradient-to-r from-[#EF4444] via-[#A855F7] to-[#EF4444] bg-[length:200%_auto] bg-clip-text text-transparent font-bold"
                  animate={{ backgroundPosition: ["0% center", "200% center"] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                >
                  today
                </motion.span>
              </>
            )}
          </p>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-3 mt-5">
            {card.primaryAction && (
              <Button
                variant={"secondary"}
                className="rounded-lg"
                disabled={card.primaryAction.disabled || card.primaryAction.isLoading}
                onClick={(e) => {
                  e.stopPropagation();
                  card.primaryAction!.onClick();
                }}
              >
                {card.primaryAction.isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {card.primaryAction.loadingLabel ?? "Processing..."}
                  </>
                ) : (
                  <>
                    {card.primaryAction.icon}
                    {card.primaryAction.label}
                  </>
                )}
              </Button>
            )}
            {card.secondaryAction && (
              <Button
                variant={"ghost"}
                disabled={card.secondaryAction.disabled}
                onClick={(e) => {
                  e.stopPropagation();
                  card.secondaryAction!.onClick();
                }}
                className="px-5 py-2.5 w-full lg:w-fit rounded-xl border border-gray-300 dark:border-gray-600 text-sm font-medium flex items-center gap-2 disabled:opacity-50"
              >
                {card.secondaryAction.label} →
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Mobile: Horizontal Slider ─── */
function MobileSlider({ cards }: { cards: ShuffleCardContent[] }) {
  const activeIndex = 0;
  const direction = 1;

  /* ──────────────────────────────────────────────────────────
   * 🔒 DISABLED: Auto-swipe interval
   * To re-enable: Uncomment the useEffect below.
   * This will auto-advance cards every AUTO_SWIPE_INTERVAL ms.
   * ────────────────────────────────────────────────────────── */
  // useEffect(() => {
  //   if (isPaused) return;
  //   const interval = setInterval(goNext, AUTO_SWIPE_INTERVAL);
  //   return () => clearInterval(interval);
  // }, [isPaused, goNext]);

  /* ──────────────────────────────────────────────────────────
   * 🔒 DISABLED: Swipe/drag to change card
   * To re-enable: Uncomment the handleDragEnd function below,
   * and also uncomment the drag-related props on the motion.div.
   * ────────────────────────────────────────────────────────── */
  // const handleDragEnd = (_: unknown, info: PanInfo) => {
  //   if (Math.abs(info.offset.x) > SWIPE_THRESHOLD) {
  //     if (info.offset.x < 0) goNext();
  //     else goPrev();
  //   }
  // };

  const variants = {
    enter: (d: number) => ({ x: d > 0 ? "100%" : "-100%", opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (d: number) => ({ x: d > 0 ? "-100%" : "100%", opacity: 0 }),
  };

  return (
    <div>
      {/* Slider viewport */}
      <div className="relative w-full overflow-hidden rounded-3xl rounded-b-none">
        {/* Invisible spacer for natural height */}
        <div className="invisible">
          <GlowCard card={cards[activeIndex]} isActive={true} />
        </div>

        {/* Animated card layered on top */}
        <AnimatePresence initial={false} custom={direction} mode="popLayout">
          <motion.div
            key={cards[activeIndex].id + "-" + activeIndex}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            /* ──────────────────────────────────────────────────────
             * 🔒 DISABLED: Drag/swipe gesture props
             * To re-enable: Uncomment the 4 props below AND
             * the handleDragEnd function above.
             * ────────────────────────────────────────────────────── */
            // drag="x"
            // dragConstraints={{ left: 0, right: 0 }}
            // dragElastic={0.3}
            // onDragEnd={handleDragEnd}
            className="absolute inset-0 w-full h-full"
          >
            <GlowCard card={cards[activeIndex]} isActive={true} />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* ──────────────────────────────────────────────────────
       * 🔒 DISABLED: Indicator dots (hidden while shuffling is off)
       * To re-enable: Uncomment the entire dots block below.
       * Also uncomment the dot onClick if you want click-to-navigate.
       * ────────────────────────────────────────────────────────── */}
      {/* <div className="flex justify-center gap-2 py-3">
        {cards.map((_, i) => (
          <div
            key={i}
            // onClick={() => {
            //   setDirection(i > activeIndex ? 1 : -1);
            //   setActiveIndex(i);
            // }}
            className={`rounded-full transition-all duration-300 ${
              i === activeIndex
                ? "w-6 h-2 bg-purple-500"
                : "w-2 h-2 bg-gray-300 dark:bg-gray-600"
            }`}
          />
        ))}
      </div> */}
    </div>
  );
}

/* ─── Desktop: Tilted Card Stack ─── */
function DesktopStack({ cards: initialCards }: { cards: ShuffleCardContent[] }) {
  const [cards, setCards] = useState(initialCards);

  useEffect(() => {
    setCards(initialCards);
  }, [initialCards]);

  /* ──────────────────────────────────────────────────────────
   * 🔒 DISABLED: Auto-shuffle interval
   * To re-enable: Uncomment the useEffect below.
   * This will auto-shuffle the stack every AUTO_SWIPE_INTERVAL ms.
   * ────────────────────────────────────────────────────────── */
  // useEffect(() => {
  //   if (isPaused) return;
  //   const interval = setInterval(shuffle, AUTO_SWIPE_INTERVAL);
  //   return () => clearInterval(interval);
  // }, [isPaused, shuffle]);

  const getStyle = (index: number) => {
    const styles = [
      { rotate: 0, scale: 1, zIndex: 3, opacity: 1, y: 0 },
      { rotate: 4, scale: 0.8, zIndex: 2, opacity: 0.7, y: 25 },
      { rotate: 8, scale: 0.65, zIndex: 1, opacity: 0.7, y: 45 },
    ];
    return styles[index] || styles[2];
  };

  return (
    <div
      className="relative w-full max-w-[600px] 2xl:max-w-full h-[325px] mr-[60px]"
      style={{ clipPath: "inset(-2px -100px -2px -2px)" }}
      /* ──────────────────────────────────────────────────────
       * 🔒 DISABLED: Click to shuffle stack
       * To re-enable: Uncomment the onClick below.
       * ────────────────────────────────────────────────────── */
      // onClick={shuffle}
    >
      <AnimatePresence mode="popLayout">
        {[...cards]
          .map((card, i) => ({ card, index: i }))
          .reverse()
          .map(({ card, index }) => {
            const s = getStyle(index);

            return (
              <motion.div
                key={card.id}
                className="absolute bottom-0 left-0 w-full h-full"
                style={{
                  zIndex: s.zIndex,
                  transformOrigin: "bottom right",
                }}
                initial={{ rotate: 28, scale: 0.7, opacity: 0 }}
                animate={{
                  rotate: s.rotate,
                  scale: s.scale,
                  opacity: s.opacity,
                  y: s.y,
                }}
                exit={{
                  rotate: 28,
                  scale: 0.7,
                  opacity: 0,
                  transition: { duration: 0.35, ease: "easeIn" },
                }}
                transition={{
                  type: "spring",
                  stiffness: 300,
                  damping: 28,
                  mass: 0.8,
                }}
              >
                <GlowCard card={card} isActive={index === 0} />
              </motion.div>
            );
          })}
      </AnimatePresence>
    </div>
  );
}

/* ─── Main Export ─── */
export default function ShuffleCards({ cards = defaultCardsData }: ShuffleCardsProps) {
  return (
    <>
      {/* Mobile: horizontal slider */}
      <div className="block lg:hidden">
        <MobileSlider cards={cards} />
      </div>

      {/* Desktop: tilted card stack */}
      <div className="hidden lg:block">
        <DesktopStack cards={cards} />
      </div>
    </>
  );
}
