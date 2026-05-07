"use client";

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { InstagramPrerequisitesModal } from "./instagram-prerequisites-modal";

describe("InstagramPrerequisitesModal", () => {
  const mockOnClose = vi.fn();
  const mockOnProceed = vi.fn();

  const defaultProps = {
    isOpen: true,
    onClose: mockOnClose,
    onProceed: mockOnProceed,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders when isOpen is true", () => {
    render(<InstagramPrerequisitesModal {...defaultProps} />);
    expect(screen.getByText("Before Connecting Instagram")).toBeInTheDocument();
  });

  it("does not render when isOpen is false", () => {
    render(<InstagramPrerequisitesModal {...defaultProps} isOpen={false} />);
    expect(screen.queryByText("Before Connecting Instagram")).not.toBeInTheDocument();
  });

  it("displays the modal title and description", () => {
    render(<InstagramPrerequisitesModal {...defaultProps} />);
    expect(screen.getByText("Before Connecting Instagram")).toBeInTheDocument();
    expect(
      screen.getByText(/Please ensure you meet these requirements before connecting your Instagram account/i),
    ).toBeInTheDocument();
  });

  it("shows the professional account requirement", () => {
    render(<InstagramPrerequisitesModal {...defaultProps} />);
    expect(screen.getByText("Convert to Professional Account")).toBeInTheDocument();
  });

  it("calls onProceed when proceed button is clicked", () => {
    render(<InstagramPrerequisitesModal {...defaultProps} />);
    const proceedButton = screen.getByText("I've converted my account - Connect Instagram");
    fireEvent.click(proceedButton);
    expect(mockOnProceed).toHaveBeenCalledTimes(1);
  });

  it("calls onClose when cancel button is clicked", () => {
    render(<InstagramPrerequisitesModal {...defaultProps} />);
    const cancelButton = screen.getByText("Cancel - I'll do this later");
    fireEvent.click(cancelButton);
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it("calls onClose when Escape key is pressed", () => {
    render(<InstagramPrerequisitesModal {...defaultProps} />);
    // Simulate closing the dialog
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(mockOnClose).toHaveBeenCalled();
  });

  it("displays the Instagram icon", () => {
    render(<InstagramPrerequisitesModal {...defaultProps} />);
    const instagramIcon = screen.getByTestId("instagram-icon");
    expect(instagramIcon).toBeInTheDocument();
  });

  it("contains the official Instagram guide link", () => {
    render(<InstagramPrerequisitesModal {...defaultProps} />);
    const link = screen.getByRole("link", { name: /Instagram Professional Account Setup/i });
    expect(link).toHaveAttribute("href", "https://help.instagram.com/502981923235522");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });
});
