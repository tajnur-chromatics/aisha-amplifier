"use client";

import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AishaContentType } from "@/features/aisha-scheduler/types";
import { EditPostModal } from "./edit-post-modal";

const mockMutate = vi.fn();
let mockIsSaving = false;
let mockIsRegenerating = false;

vi.mock("@/features/aisha-scheduler/hooks", () => ({
  useImproveContent: () => ({
    isLoading: false,
    mutate: vi.fn(),
  }),
  useUpdateAishaAIContent: () => ({
    isLoading: mockIsSaving,
    mutate: mockMutate,
  }),
}));

vi.mock("@/features/aisha-ai-content/hooks", () => ({
  useRegenerateImage: () => ({
    isLoading: mockIsRegenerating,
    mutate: vi.fn(),
  }),
}));

describe("EditPostModal", () => {
  beforeEach(() => {
    mockIsSaving = false;
    mockIsRegenerating = false;
    mockMutate.mockReset();
  });

  it("disables close actions while a save request is in flight", () => {
    mockIsSaving = true;

    render(
      <EditPostModal
        open={true}
        onOpenChange={vi.fn()}
        bentoAIContentId={123}
        caption="Draft caption"
        contentType={AishaContentType.Text}
      />,
    );

    expect(screen.getByTestId("edit-post-close-button")).toBeDisabled();
    expect(screen.getByRole("button", { name: "Cancel" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
  });

  it("disables close actions while image regeneration is in flight", () => {
    mockIsRegenerating = true;

    render(
      <EditPostModal
        open={true}
        onOpenChange={vi.fn()}
        bentoAIContentId={123}
        caption="Draft caption"
        mediaUrl="https://example.com/image.jpg"
        contentType={AishaContentType.Image}
      />,
    );

    expect(screen.getByTestId("edit-post-close-button")).toBeDisabled();
    expect(screen.getByRole("button", { name: "Cancel" })).toBeDisabled();
  });
});
