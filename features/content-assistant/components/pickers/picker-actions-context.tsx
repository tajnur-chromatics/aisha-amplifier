"use client";

import { createContext, type ReactNode, useContext } from "react";
import type { ChatMention } from "@/types/reel-wizard";

export interface PickerActions {
  onSelect: (mention: ChatMention) => void;
  onSkip: (skipText: string) => void;
  onSendText: (text: string) => void;
}

const PickerActionsContext = createContext<PickerActions | null>(null);

export function PickerActionsProvider({ value, children }: { value: PickerActions; children: ReactNode }) {
  return <PickerActionsContext.Provider value={value}>{children}</PickerActionsContext.Provider>;
}

export function usePickerActions(): PickerActions | null {
  return useContext(PickerActionsContext);
}
