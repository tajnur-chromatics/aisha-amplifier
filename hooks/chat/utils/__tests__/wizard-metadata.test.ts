import type { WizardStepMetadata } from "@/types/aisha-chat";
import { wizardStepToAgentSteps } from "../wizard-metadata";

describe("wizardStepToAgentSteps", () => {
  it("returns empty array when ui_action missing", () => {
    const meta: WizardStepMetadata = { type: "wizard_step" };
    expect(wizardStepToAgentSteps(meta)).toEqual([]);
  });

  it("builds one stale AgentProgressStep from ui_action + first picker_data entry", () => {
    const meta: WizardStepMetadata = {
      type: "wizard_step",
      reasoning: "Pick a product to start.",
      completed_tools: ["list_brand_assets"],
      ui_action: { type: "asset_picker", entity_id: null, picker_type: "product" },
      picker_data: [
        {
          tool: "list_brand_assets",
          data: { assets: [{ id: 11195, label: "Earbuds" }], total_count: 1, asset_type: "Product" },
        },
      ],
    };

    const steps = wizardStepToAgentSteps(meta);

    expect(steps).toHaveLength(1);
    expect(steps[0]).toMatchObject({
      stepIndex: 0,
      step: "list_brand_assets",
      detail: "Pick a product to start.",
      uiAction: { type: "asset_picker", picker_type: "product" },
      isStale: true,
    });
    expect(steps[0].data).toEqual({
      assets: [{ id: 11195, label: "Earbuds" }],
      total_count: 1,
      asset_type: "Product",
    });
  });

  it("falls back to completed_tools[0] when picker_data is missing", () => {
    const meta: WizardStepMetadata = {
      type: "wizard_step",
      completed_tools: ["suggest_hooks"],
      ui_action: { type: "hook_picker", entity_id: null, picker_type: "hook" },
    };

    const steps = wizardStepToAgentSteps(meta);
    expect(steps[0].step).toBe("suggest_hooks");
    expect(steps[0].data).toBeNull();
  });

  it("uses 'wizard_step' as final fallback when no tool name available", () => {
    const meta: WizardStepMetadata = {
      type: "wizard_step",
      ui_action: { type: "asset_picker", entity_id: null, picker_type: "audio" },
    };

    expect(wizardStepToAgentSteps(meta)[0].step).toBe("wizard_step");
  });
});
