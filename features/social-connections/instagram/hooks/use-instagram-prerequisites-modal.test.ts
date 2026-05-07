"use client";

import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useInstagramPrerequisitesModal } from "./use-instagram-prerequisites-modal";

describe("useInstagramPrerequisitesModal", () => {
  it("should initialize with modal closed", () => {
    const { result } = renderHook(() => useInstagramPrerequisitesModal());
    expect(result.current.isModalOpen).toBe(false);
  });

  it("should open the modal when openModal is called", () => {
    const { result } = renderHook(() => useInstagramPrerequisitesModal());
    act(() => {
      result.current.openModal();
    });
    expect(result.current.isModalOpen).toBe(true);
  });

  it("should close the modal when closeModal is called", () => {
    const { result } = renderHook(() => useInstagramPrerequisitesModal());
    act(() => {
      result.current.openModal();
    });
    expect(result.current.isModalOpen).toBe(true);

    act(() => {
      result.current.closeModal();
    });
    expect(result.current.isModalOpen).toBe(false);
  });

  it("should close the modal and indicate proceeding when proceedWithAuth is called", () => {
    const { result } = renderHook(() => useInstagramPrerequisitesModal());
    act(() => {
      result.current.openModal();
    });
    expect(result.current.isModalOpen).toBe(true);

    act(() => {
      result.current.proceedWithAuth();
    });
    expect(result.current.isModalOpen).toBe(false);
  });

  it("should return all required methods", () => {
    const { result } = renderHook(() => useInstagramPrerequisitesModal());
    expect(result.current).toHaveProperty("isModalOpen");
    expect(result.current).toHaveProperty("openModal");
    expect(result.current).toHaveProperty("closeModal");
    expect(result.current).toHaveProperty("proceedWithAuth");
    expect(typeof result.current.openModal).toBe("function");
    expect(typeof result.current.closeModal).toBe("function");
    expect(typeof result.current.proceedWithAuth).toBe("function");
  });
});
