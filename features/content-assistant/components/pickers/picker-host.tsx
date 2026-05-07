"use client";

import type { AgentProgressStep } from "@/types/aisha-chat";
import type { AssetPickerData, ClipPickerData, HookPickerData } from "@/types/reel-wizard";
import { AssetPickerGrid } from "./asset-picker-grid";
import { AudioPickerList } from "./audio-picker-list";
import { ClipPickerGrid } from "./clip-picker-grid";
import { HookPicker } from "./hook-picker";
import { usePickerActions } from "./picker-actions-context";

interface PickerHostProps {
  step: AgentProgressStep;
}

export type ResolvedPickerType = "product" | "clip" | "avatar" | "audio" | "hook" | null;

/**
 * Resolve picker_type. The BE handoff promises `uiAction.picker_type` but staging
 * sometimes omits it. Fall back to `data.asset_type` (Product/Avatar/Audio) or to
 * data shape (clips array → clip, hooks array → hook).
 */
export function resolvePickerType(step: AgentProgressStep): ResolvedPickerType {
  const ui = step.uiAction;
  if (!ui) return null;
  // BE may serialize as snake_case or camelCase depending on JSON config.
  const explicit = ui.picker_type ?? (ui as { pickerType?: ResolvedPickerType }).pickerType;
  if (explicit) return explicit;

  if (ui.type === "hook_picker") return "hook";

  const data = step.data as Record<string, unknown> | null | undefined;
  if (!data || typeof data !== "object") return null;

  if (Array.isArray((data as { clips?: unknown[] }).clips)) return "clip";
  if (Array.isArray((data as { hooks?: unknown[] }).hooks)) return "hook";

  const assetType = (data as { asset_type?: unknown }).asset_type;
  if (typeof assetType === "string") {
    const lower = assetType.toLowerCase();
    if (lower === "product") return "product";
    if (lower === "avatar") return "avatar";
    if (lower === "audio") return "audio";
  }

  // Final fallback: if we have an `assets` array with no clue, treat as product.
  // Mirrors the testbed which defaults the image grid to "product".
  if (Array.isArray((data as { assets?: unknown[] }).assets)) return "product";
  return null;
}

export function PickerHost({ step }: PickerHostProps) {
  const actions = usePickerActions();
  const ui = step.uiAction;
  if (!actions || !ui || step.data == null) return null;

  const pickerType = resolvePickerType(step);
  const isStale = !!step.isStale;

  let body: React.ReactNode = null;

  if (pickerType === "hook" || ui.type === "hook_picker") {
    body = (
      <HookPicker
        data={step.data as HookPickerData}
        isStale={isStale}
        preselectedHook={step.preselected?.text ?? null}
        onSelect={(text) => actions.onSendText(text)}
        onSkip={() => actions.onSkip("skip")}
      />
    );
  } else if (pickerType === "clip") {
    body = (
      <ClipPickerGrid
        data={step.data as ClipPickerData}
        isStale={isStale}
        preselectedId={step.preselected?.id ?? null}
        onSelect={(m) => actions.onSelect(m)}
        onSkip={() => actions.onSkip("skip")}
      />
    );
  } else if (pickerType === "audio") {
    body = (
      <AudioPickerList
        data={step.data as AssetPickerData}
        isStale={isStale}
        preselectedId={step.preselected?.id ?? null}
        onSelect={(m) => actions.onSelect(m)}
        onSkip={() => actions.onSkip("no music")}
      />
    );
  } else if (pickerType === "product" || pickerType === "avatar") {
    body = (
      <AssetPickerGrid
        data={step.data as AssetPickerData}
        pickerType={pickerType}
        isStale={isStale}
        preselectedId={step.preselected?.id ?? null}
        onSelect={(m) => actions.onSelect(m)}
        onSkip={() => actions.onSkip("skip")}
      />
    );
  }

  if (!body) return null;

  return <div className="mt-2">{body}</div>;
}

export function isPickerStep(step: AgentProgressStep): boolean {
  const t = step.uiAction?.type;
  return (t === "asset_picker" || t === "hook_picker") && step.data != null;
}
