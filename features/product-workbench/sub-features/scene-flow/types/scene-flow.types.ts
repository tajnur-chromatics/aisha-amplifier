import type { SlotAsset } from "../../shared/types/workbench-slot.types";

export const SCENE_FLOW_MIN_IMAGES = 2;
export const SCENE_FLOW_MAX_IMAGES = 6;
export const SCENE_FLOW_MIN_DURATION = 6;
export const SCENE_FLOW_MAX_DURATION = 15;
export const SCENE_FLOW_SECONDS_PER_KEYFRAME = 3;

export interface SceneFlowState {
  keyframes: (SlotAsset | null)[];
  direction: string;
  duration: number;
}
