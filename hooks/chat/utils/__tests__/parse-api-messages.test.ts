import { createAishaMessage, createUserMessage } from "@/testing";
import { parseApiMessages } from "../parse-api-messages";

describe("parseApiMessages", () => {
  it("returns empty array for empty input", () => {
    expect(parseApiMessages([])).toEqual([]);
  });

  it("parses a standard assistant text message", () => {
    const apiMsg = createAishaMessage({
      mustardMessageId: 10,
      message: "Here is your content!",
      role: "assistant",
      createdAt: "2026-03-17T10:30:00Z",
    });

    const result = parseApiMessages([apiMsg]);

    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({
      id: "api-10",
      role: "assistant",
      content: "Here is your content!",
      bentoMessageId: 10,
    });
  });

  it("parses a user message preserving original content", () => {
    const apiMsg = createUserMessage({
      mustardMessageId: 5,
      message: "Create a post about coffee",
      createdAt: "2026-03-17T10:00:00Z",
    });

    const result = parseApiMessages([apiMsg]);

    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({
      role: "user",
      content: "Create a post about coffee",
    });
  });

  it("parses assistant JSON content message with bentoAIContentId", () => {
    const jsonContent = JSON.stringify({
      bentoAIContentId: 4521,
      contentType: 1,
      textContent: "Check out our product!",
      mediaUrl: "https://example.com/image.png",
    });

    const apiMsg = createAishaMessage({
      message: jsonContent,
      role: "assistant",
    });

    const result = parseApiMessages([apiMsg]);

    expect(result[0]).toMatchObject({
      content: "Check out our product!",
      bentoAIContentId: 4521,
      linkedGenerationType: "Image",
      url: "https://example.com/image.png",
    });
  });

  it("uses textContent from JSON over raw message", () => {
    const jsonContent = JSON.stringify({
      textContent: "Parsed text",
      mediaUrl: "https://example.com/img.png",
    });

    const apiMsg = createAishaMessage({
      message: jsonContent,
      role: "assistant",
    });

    const result = parseApiMessages([apiMsg]);
    expect(result[0].content).toBe("Parsed text");
  });

  it("does not parse user messages as JSON", () => {
    const jsonContent = JSON.stringify({ bentoAIContentId: 123, textContent: "test" });
    const apiMsg = createUserMessage({ message: jsonContent });

    const result = parseApiMessages([apiMsg]);
    expect(result[0].content).toBe(jsonContent);
  });

  it("handles non-JSON assistant messages gracefully", () => {
    const apiMsg = createAishaMessage({
      message: "Just plain text, not JSON",
      role: "assistant",
    });

    const result = parseApiMessages([apiMsg]);
    expect(result[0].content).toBe("Just plain text, not JSON");
  });

  it("appends Z to createdAt if missing timezone", () => {
    const apiMsg = createAishaMessage({
      createdAt: "2026-03-17T10:30:00",
    });

    const result = parseApiMessages([apiMsg]);
    expect(result[0].timestamp).toEqual(new Date("2026-03-17T10:30:00Z"));
  });

  it("maps generationStatus InProgress to Processing", () => {
    const apiMsg = createAishaMessage({
      generationStatus: "InProgress",
    });

    const result = parseApiMessages([apiMsg]);
    expect(result[0].generationStatus).toBe("Processing");
    expect(result[0].isGenerating).toBe(true);
  });

  it("maps generationStatus Pending correctly", () => {
    const apiMsg = createAishaMessage({
      generationStatus: "Pending",
    });

    const result = parseApiMessages([apiMsg]);
    expect(result[0].generationStatus).toBe("Pending");
    expect(result[0].isGenerating).toBe(true);
  });

  it("maps generationStatus Completed correctly", () => {
    const apiMsg = createAishaMessage({
      generationStatus: "Completed",
    });

    const result = parseApiMessages([apiMsg]);
    expect(result[0].generationStatus).toBe("Completed");
    expect(result[0].isGenerating).toBe(false);
  });

  it("maps contentType numbers to string labels", () => {
    const cases = [
      { contentType: 0, expected: "Post" },
      { contentType: 1, expected: "Image" },
      { contentType: 2, expected: "Reel" },
    ];

    for (const { contentType, expected } of cases) {
      const apiMsg = createAishaMessage({
        message: JSON.stringify({ bentoAIContentId: 1, contentType }),
        role: "assistant",
      });
      const result = parseApiMessages([apiMsg]);
      expect(result[0].linkedGenerationType).toBe(expected);
    }
  });

  it("handles empty message string", () => {
    const apiMsg = createAishaMessage({ message: "", role: "assistant" });
    const result = parseApiMessages([apiMsg]);
    expect(result[0].content).toBe("");
  });

  it("handles null fields gracefully", () => {
    const apiMsg = createAishaMessage({
      linkedGenerationId: null,
      linkedGenerationType: null,
      generationStatus: null,
      generationError: null,
      actionTriggered: null,
      generatedContent: undefined,
    });
    const result = parseApiMessages([apiMsg]);
    expect(result[0].linkedGenerationId).toBeNull();
    expect(result[0].generationStatus).toBeNull();
    expect(result[0].generatedContent).toBeUndefined();
  });

  it("handles malformed JSON in assistant message (partial JSON)", () => {
    const apiMsg = createAishaMessage({
      message: '{"bentoAIContentId": 123, "broken',
      role: "assistant",
    });
    const result = parseApiMessages([apiMsg]);
    // Should use raw message since JSON.parse fails
    expect(result[0].content).toBe('{"bentoAIContentId": 123, "broken');
  });

  it("ignores JSON objects that lack content marker fields", () => {
    // Valid JSON but not a content message (no bentoAIContentId, mediaUrl, or textContent)
    const apiMsg = createAishaMessage({
      message: JSON.stringify({ foo: "bar", count: 42 }),
      role: "assistant",
    });
    const result = parseApiMessages([apiMsg]);
    // Should use raw JSON string since it doesn't match content structure
    expect(result[0].content).toBe(JSON.stringify({ foo: "bar", count: 42 }));
    expect(result[0].bentoAIContentId).toBeUndefined();
  });

  it("handles large batch of messages", () => {
    const messages = Array.from({ length: 500 }, (_, i) =>
      createAishaMessage({ mustardMessageId: i + 1, message: `Message ${i}` }),
    );
    const result = parseApiMessages(messages);
    expect(result).toHaveLength(500);
    expect(result[0].id).toBe("api-1");
    expect(result[499].id).toBe("api-500");
  });

  it("preserves generatedContent from API when no JSON content", () => {
    const apiMsg = createAishaMessage({
      message: "Here is your post",
      generatedContent: {
        generatedContent: "The actual generated text",
        topic: "Coffee",
        tone: "Casual",
        wordCount: 50,
      },
    });

    const result = parseApiMessages([apiMsg]);
    expect(result[0].generatedContent).toEqual({
      generatedContent: "The actual generated text",
      topic: "Coffee",
      tone: "Casual",
      wordCount: 50,
    });
  });

  describe("metadataJson (wizard replay)", () => {
    function assistantWizardStep(productId: number) {
      return createAishaMessage({
        role: "assistant",
        message: "Pick a product",
        metadataJson: JSON.stringify({
          type: "wizard_step",
          reasoning: "Need a product to start.",
          completed_tools: ["list_brand_assets"],
          ui_action: { type: "asset_picker", entity_id: null, picker_type: "product" },
          picker_data: [
            {
              tool: "list_brand_assets",
              data: { assets: [{ id: productId, label: "Earbuds" }], total_count: 1, asset_type: "Product" },
            },
          ],
        }),
      });
    }

    function assistantHookStep(hooks: string[]) {
      return createAishaMessage({
        role: "assistant",
        message: "Tap a hook",
        metadataJson: JSON.stringify({
          type: "wizard_step",
          completed_tools: ["suggest_hooks"],
          ui_action: { type: "hook_picker", entity_id: null, picker_type: "hook" },
          picker_data: [{ tool: "suggest_hooks", data: { hooks, intent: "unboxing" } }],
        }),
      });
    }

    it("parses wizard_step metadata into wizardMetadata + agentSteps (un-stale when no user reply follows)", () => {
      const apiMsg = assistantWizardStep(11195);
      const [result] = parseApiMessages([apiMsg]);

      expect(result.wizardMetadata?.type).toBe("wizard_step");
      expect(result.agentSteps).toHaveLength(1);
      // Last assistant w/ no user reply => still active, not stale
      expect(result.agentSteps?.[0]).toMatchObject({
        uiAction: { type: "asset_picker", picker_type: "product" },
        isStale: false,
      });
    });

    it("marks picker stale when followed by a user reply", () => {
      const [assistant] = parseApiMessages([assistantWizardStep(11195), createUserMessage({ message: "Earbuds" })]);
      expect(assistant.agentSteps?.[0].isStale).toBe(true);
    });

    it("parses wizard_input metadata on user messages", () => {
      const userMsg = createUserMessage({
        message: "Earbuds",
        metadataJson: JSON.stringify({
          type: "wizard_input",
          selections: [{ kind: "product", id: 11195, label: "Earbuds", source: "brand_asset" }],
        }),
      });
      const [result] = parseApiMessages([userMsg]);

      expect(result.wizardMetadata).toEqual({
        type: "wizard_input",
        selections: [{ kind: "product", id: 11195, label: "Earbuds", source: "brand_asset" }],
      });
      expect(result.agentSteps).toBeUndefined();
    });

    it("ignores invalid/non-wizard JSON in metadataJson", () => {
      const cases = [
        createAishaMessage({ metadataJson: null }),
        createAishaMessage({ metadataJson: "not json" }),
        createAishaMessage({ metadataJson: JSON.stringify({ type: "something_else" }) }),
      ];
      for (const apiMsg of cases) {
        const [result] = parseApiMessages([apiMsg]);
        expect(result.wizardMetadata).toBeUndefined();
        expect(result.agentSteps).toBeUndefined();
      }
    });

    it("propagates wizard_input.id onto previous assistant's preselected.id", () => {
      const apiMsgs = [
        assistantWizardStep(11195),
        createUserMessage({
          message: "Earbuds",
          metadataJson: JSON.stringify({
            type: "wizard_input",
            selections: [{ kind: "product", id: 11195, label: "Earbuds" }],
          }),
        }),
      ];
      const [assistant] = parseApiMessages(apiMsgs);

      expect(assistant.agentSteps?.[0].preselected).toEqual({ id: 11195 });
    });

    it("propagates wizard_input.label as preselected.text for hooks", () => {
      const apiMsgs = [
        assistantHookStep(["new earbuds, who dis?", "say hello to the future of sound!"]),
        createUserMessage({
          message: "say hello to the future of sound!",
          metadataJson: JSON.stringify({
            type: "wizard_input",
            selections: [{ kind: "hook", id: 0, label: "say hello to the future of sound!" }],
          }),
        }),
      ];
      const [assistant] = parseApiMessages(apiMsgs);

      expect(assistant.agentSteps?.[0].preselected).toEqual({ text: "say hello to the future of sound!" });
    });

    it("falls back to user message content for hook_picker without wizard_input metadata", () => {
      const apiMsgs = [assistantHookStep(["a", "b"]), createUserMessage({ message: "a custom hook I typed" })];
      const [assistant] = parseApiMessages(apiMsgs);

      expect(assistant.agentSteps?.[0].preselected).toEqual({ text: "a custom hook I typed" });
    });

    it("does NOT preselect when next user reply is missing or wrong role", () => {
      // Lone assistant message — no follow-up to derive selection from
      const [assistant] = parseApiMessages([assistantWizardStep(11195)]);
      expect(assistant.agentSteps?.[0].preselected).toBeUndefined();
    });

    it("does NOT preselect for non-hook picker when user reply lacks metadata", () => {
      // Asset picker w/o wizard_input metadata — we cannot guess the id from text
      const apiMsgs = [assistantWizardStep(11195), createUserMessage({ message: "Earbuds" })];
      const [assistant] = parseApiMessages(apiMsgs);
      expect(assistant.agentSteps?.[0].preselected).toBeUndefined();
    });

    it("walks past a text-only assistant message to find the user reply", () => {
      // [picker, assistant-no-picker, user]: picker should still be marked stale.
      const apiMsgs = [
        assistantWizardStep(11195),
        createAishaMessage({ role: "assistant", message: "Hmm, let me think..." }),
        createUserMessage({ message: "Earbuds" }),
      ];
      const [picker] = parseApiMessages(apiMsgs);
      expect(picker.agentSteps?.[0].isStale).toBe(true);
    });

    it("uses the FIRST user reply when multiple consecutive user messages follow", () => {
      // [picker, user1 'mello', user2 'hello']: preselect from user1, not user2.
      const apiMsgs = [
        assistantHookStep(["a", "b"]),
        createUserMessage({ message: "first reply wins" }),
        createUserMessage({ message: "second reply ignored" }),
      ];
      const [picker] = parseApiMessages(apiMsgs);
      expect(picker.agentSteps?.[0].preselected).toEqual({ text: "first reply wins" });
    });

    it("keeps an older picker stale when a newer picker follows before any user reply", () => {
      // [pickerA, pickerB]: A is superseded by B; both should remain stale, B
      // un-stales because no user reply follows B.
      const apiMsgs = [assistantWizardStep(11195), assistantWizardStep(11196)];
      const [pickerA, pickerB] = parseApiMessages(apiMsgs);
      expect(pickerA.agentSteps?.[0].isStale).toBe(true);
      expect(pickerB.agentSteps?.[0].isStale).toBe(false);
    });

    it("keeps picker stale while assistant message is still generating", () => {
      // Don't expose interactive controls on a half-rendered assistant message.
      const apiMsg = createAishaMessage({
        role: "assistant",
        message: "Pick a product",
        generationStatus: "InProgress",
        metadataJson: JSON.stringify({
          type: "wizard_step",
          completed_tools: ["list_brand_assets"],
          ui_action: { type: "asset_picker", entity_id: null, picker_type: "product" },
          picker_data: [
            {
              tool: "list_brand_assets",
              data: { assets: [{ id: 1, label: "X" }], total_count: 1, asset_type: "Product" },
            },
          ],
        }),
      });
      const [picker] = parseApiMessages([apiMsg]);
      expect(picker.agentSteps?.[0].isStale).toBe(true);
    });
  });
});
