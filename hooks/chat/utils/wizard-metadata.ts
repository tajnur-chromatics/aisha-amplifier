import type { AgentProgressStep, WizardStepMetadata } from "@/types/aisha-chat";

/**
 * Convert a persisted wizard step (from AishaMessage.metadataJson) into the
 * AgentProgressStep shape that PickerHost / MessagePickers / ThinkingProcess
 * already render. One wizard_step → one AgentProgressStep (the picker is
 * driven by the single ui_action; picker_data[0] supplies the data the
 * picker components consume).
 *
 * Replayed steps are marked stale so picker components disable interaction.
 */
export function wizardStepToAgentSteps(meta: WizardStepMetadata): AgentProgressStep[] {
  if (!meta.ui_action) return [];

  const firstPicker = meta.picker_data?.[0];
  const tool = firstPicker?.tool ?? meta.completed_tools?.[0] ?? "wizard_step";

  return [
    {
      stepIndex: 0,
      step: tool,
      detail: meta.reasoning,
      uiAction: meta.ui_action,
      data: firstPicker?.data ?? null,
      isStale: true,
    },
  ];
}
