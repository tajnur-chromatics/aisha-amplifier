import type { UserAiPersonaProfileFormData } from "@/features/social/persona/validation/schema";

type FieldType = "text" | "textarea" | "number";

export interface PersonaFieldConfig {
  name: keyof UserAiPersonaProfileFormData;
  label: string;
  type: FieldType;
  rows?: number;
}

export interface TabSection {
  fields: PersonaFieldConfig[];
  columns: number;
}

export interface TabConfig {
  value: string;
  label: string;
  sections: TabSection[];
}

export const PERSONA_TABS: TabConfig[] = [
  {
    value: "voice",
    label: "Voice & Tone",
    sections: [
      {
        columns: 2,
        fields: [
          { name: "tone", label: "Tone", type: "text" },
          { name: "emotionIntensity", label: "Emotion Intensity", type: "text" },
          { name: "voiceStyle", label: "Voice Style", type: "text" },
          { name: "sentiment", label: "Sentiment", type: "text" },
          { name: "pov", label: "POV", type: "text" },
          { name: "persona", label: "Persona", type: "text" },
        ],
      },
    ],
  },
  {
    value: "content",
    label: "Content",
    sections: [
      {
        columns: 2,
        fields: [
          { name: "topics", label: "Topics", type: "text" },
          { name: "keywords", label: "Keywords", type: "text" },
        ],
      },
      {
        columns: 1,
        fields: [
          { name: "coreMessages", label: "Core Messages", type: "textarea", rows: 2 },
          { name: "signaturePhrases", label: "Signature Phrases", type: "textarea", rows: 2 },
        ],
      },
      {
        columns: 2,
        fields: [
          { name: "commonHookTypes", label: "Hook Types", type: "text" },
          { name: "hookTone", label: "Hook Tone", type: "text" },
        ],
      },
      {
        columns: 4,
        fields: [
          { name: "ratioPersonalStory", label: "Personal Story %", type: "number" },
          { name: "ratioTeaching", label: "Teaching %", type: "number" },
          { name: "ratioOpinion", label: "Opinion %", type: "number" },
          { name: "ratioCTA", label: "CTA %", type: "number" },
        ],
      },
    ],
  },
  {
    value: "style",
    label: "Style",
    sections: [
      {
        columns: 2,
        fields: [
          { name: "sentenceLength", label: "Sentence Length", type: "text" },
          { name: "paragraphStyle", label: "Paragraph Style", type: "text" },
          { name: "preferredLength", label: "Preferred Length", type: "text" },
          { name: "wordCountRange", label: "Word Count Range", type: "text" },
          { name: "emojiFrequency", label: "Emoji Frequency", type: "text" },
          { name: "emojiTypes", label: "Emoji Types", type: "text" },
          { name: "emojiPlacement", label: "Emoji Placement", type: "text" },
          { name: "hashtagUsage", label: "Hashtag Usage", type: "text" },
          { name: "capitalization", label: "Capitalization", type: "text" },
          { name: "punctuationPatterns", label: "Punctuation Patterns", type: "text" },
        ],
      },
    ],
  },
  {
    value: "brand",
    label: "Brand",
    sections: [
      {
        columns: 2,
        fields: [
          { name: "identityType", label: "Identity Type", type: "text" },
          { name: "narrativeArchetype", label: "Narrative Archetype", type: "text" },
          { name: "brandTypes", label: "Brand Types", type: "text" },
          { name: "brandAttitude", label: "Brand Attitude", type: "text" },
          { name: "ctaType", label: "CTA Type", type: "text" },
          { name: "ctaPlacement", label: "CTA Placement", type: "text" },
          { name: "ctaTone", label: "CTA Tone", type: "text" },
          { name: "platform", label: "Platform", type: "text" },
        ],
      },
    ],
  },
];

/** Derived from PERSONA_TABS — no need to maintain a separate hardcoded map */
export const FIELD_TO_TAB_MAP: Record<string, string> = Object.fromEntries(
  PERSONA_TABS.flatMap((tab) =>
    tab.sections.flatMap((section) =>
      section.fields.map((field) => [field.name, tab.value]),
    ),
  ),
);
