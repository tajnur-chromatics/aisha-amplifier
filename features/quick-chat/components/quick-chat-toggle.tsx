"use client";

import { MessageCircleMore, X } from "lucide-react";
import { motion } from "motion/react";
import { useQuickChat } from "@/context/quick-chat-context";
import { cn } from "@/lib/utils";

export function QuickChatToggle() {
  const { isOpen, toggle } = useQuickChat();

  return (
    <motion.button
      type="button"
      data-testid="quick-chat-toggle"
      aria-label={isOpen ? "Close quick chat" : "Open quick chat"}
      className={cn(
        "relative h-12 w-12 flex justify-center items-center rounded-full cursor-pointer transition-colors duration-300",
        isOpen
          ? "bg-muted hover:bg-muted/80 dark:bg-white/10 dark:hover:bg-white/15"
          : "bg-white hover:bg-gray-50 dark:bg-[#2a2a2a] dark:hover:bg-[#333]",
        "shadow-[0_4px_20px_-4px_rgba(0,0,0,0.12)] dark:shadow-[0_4px_20px_-4px_rgba(0,0,0,0.4)]",
      )}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.93 }}
      onClick={toggle}
    >
      {/* Gradient ring */}
      {!isOpen && (
        <span
          className="absolute inset-0 rounded-full"
          style={{
            padding: "2px",
            background: "linear-gradient(135deg, #1877F2 0%, #FF004F 50%, #FF33D6 100%)",
            WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
            WebkitMaskComposite: "xor",
            maskComposite: "exclude",
          }}
        />
      )}

      {/* Pulse ring when closed */}
      {!isOpen && (
        <span className="absolute inset-0 rounded-full animate-ping opacity-[0.08] bg-primary pointer-events-none" />
      )}

      <motion.span
        key={isOpen ? "close" : "open"}
        initial={{ rotate: -90, opacity: 0 }}
        animate={{ rotate: 0, opacity: 1 }}
        exit={{ rotate: 90, opacity: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
      >
        {isOpen ? (
          <X className="h-5 w-5 text-muted-foreground" />
        ) : (
          <MessageCircleMore className="h-5 w-5 text-foreground" />
        )}
      </motion.span>
    </motion.button>
  );
}
