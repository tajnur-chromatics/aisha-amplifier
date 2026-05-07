import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { WhyPlanDialog } from "./why-plan-dialog";

const VALID_BREAKDOWN = JSON.stringify({
  StrategicTheme:
    "Integrate AI technology insights with spiritual narratives to engage and educate a diverse audience.",
  TargetAudience:
    "Tech-savvy individuals and spiritual seekers aged 18-35, interested in AI advancements and personal growth stories.",
  KeyPlatforms: [
    {
      PlatformName: "Facebook",
      Role: "Community engagement and detailed educational content",
      ContentFocus:
        "In-depth exploration of AI applications and spiritual transformation stories",
    },
    {
      PlatformName: "Instagram",
      Role: "Visual storytelling and quick engagement",
      ContentFocus:
        "Inspirational AI and spirituality content with interactive elements",
    },
  ],
  GoalsAndKPIs: [
    {
      Goal: "Increase audience engagement and knowledge sharing",
      KPIs: [
        "Achieve a 20% increase in post interactions (likes, comments, shares) within 3 months",
        "Reach 500 user-generated content submissions related to AI and spirituality",
      ],
    },
    {
      Goal: "Expand audience reach and community size",
      KPIs: [
        "Grow follower count by 15% across platforms within 6 months",
        "Increase post reach by 25% through strategic content sharing and collaborations",
      ],
    },
  ],
  TimelineAndMilestones: [
    {
      Phase: "Awareness",
      Focus: "Introduce AI and spirituality themes to the audience",
      TargetDate: "2026-03-31",
    },
    {
      Phase: "Engagement",
      Focus: "Deepen audience interaction and content contribution",
      TargetDate: "2026-06-30",
    },
  ],
  RiskFactors: [
    {
      Risk: "Potential audience confusion due to diverse content themes",
      MitigationStrategy:
        "Develop clear content categories and use consistent messaging to connect AI and spirituality",
    },
    {
      Risk: "Low initial engagement with AI-focused content",
      MitigationStrategy:
        "Incorporate interactive elements and user-generated content prompts to boost interest",
    },
  ],
});

const SINGLE_GOAL_BREAKDOWN = JSON.stringify({
  StrategicTheme:
    "Exploring AI's transformative impact across various sectors.",
  TargetAudience:
    "Tech-savvy individuals aged 18-35, interested in AI, technology, and innovation.",
  KeyPlatforms: [
    {
      PlatformName: "Facebook",
      Role: "Community engagement and discussion",
      ContentFocus: "Case studies on AI-generated music and creative applications",
    },
  ],
  GoalsAndKPIs: [
    {
      Goal: "Increase audience engagement and awareness of AI's role in different fields",
      KPIs: [
        "Achieve a 10% increase in post interactions within the first month",
      ],
    },
  ],
  TimelineAndMilestones: [
    {
      Phase: "Awareness",
      Focus: "Introduce AI's role in creative and industrial fields",
      TargetDate: "2026-03-15",
    },
  ],
  RiskFactors: [
    {
      Risk: "Potential audience fatigue from AI-related content",
      MitigationStrategy:
        "Diversify content themes and include interactive elements like polls and Q&A sessions",
    },
  ],
});

describe("WhyPlanDialog", () => {
  it("renders all 5 sections when given valid JSON", () => {
    render(
      <WhyPlanDialog
        open={true}
        onOpenChange={() => {}}
        goalBreakdown={VALID_BREAKDOWN}
      />,
    );

    expect(
      screen.getByTestId("why-plan-strategic-direction"),
    ).toBeInTheDocument();
    expect(screen.getByTestId("why-plan-key-platforms")).toBeInTheDocument();
    expect(screen.getByTestId("why-plan-goals")).toBeInTheDocument();
    expect(screen.getByTestId("why-plan-timeline")).toBeInTheDocument();
    expect(screen.getByTestId("why-plan-risk-factors")).toBeInTheDocument();
  });

  it("renders strategic theme and target audience", () => {
    render(
      <WhyPlanDialog
        open={true}
        onOpenChange={() => {}}
        goalBreakdown={VALID_BREAKDOWN}
      />,
    );

    expect(screen.getByText(/Integrate AI technology insights/)).toBeInTheDocument();
    expect(screen.getByText(/Tech-savvy individuals and spiritual seekers/)).toBeInTheDocument();
  });

  it("renders all platform cards", () => {
    render(
      <WhyPlanDialog
        open={true}
        onOpenChange={() => {}}
        goalBreakdown={VALID_BREAKDOWN}
      />,
    );

    expect(screen.getByTestId("why-plan-platform-facebook")).toBeInTheDocument();
    expect(screen.getByTestId("why-plan-platform-instagram")).toBeInTheDocument();
    expect(screen.getByText("Community engagement and detailed educational content")).toBeInTheDocument();
  });

  it("renders goals with KPI bullet points", () => {
    render(
      <WhyPlanDialog
        open={true}
        onOpenChange={() => {}}
        goalBreakdown={VALID_BREAKDOWN}
      />,
    );

    expect(screen.getByText("Increase audience engagement and knowledge sharing")).toBeInTheDocument();
    expect(screen.getByText("Expand audience reach and community size")).toBeInTheDocument();
    expect(screen.getByText(/Achieve a 20% increase in post interactions/)).toBeInTheDocument();
    expect(screen.getByText(/Grow follower count by 15%/)).toBeInTheDocument();
  });

  it("renders timeline milestones with formatted dates", () => {
    render(
      <WhyPlanDialog
        open={true}
        onOpenChange={() => {}}
        goalBreakdown={VALID_BREAKDOWN}
      />,
    );

    expect(screen.getByTestId("why-plan-milestone-0")).toBeInTheDocument();
    expect(screen.getByTestId("why-plan-milestone-1")).toBeInTheDocument();
    expect(screen.getByText("Awareness")).toBeInTheDocument();
    expect(screen.getByText("Engagement")).toBeInTheDocument();
    expect(screen.getByText("Mar 31, 2026")).toBeInTheDocument();
    expect(screen.getByText("Jun 30, 2026")).toBeInTheDocument();
  });

  it("renders risk factors with mitigation strategies", () => {
    render(
      <WhyPlanDialog
        open={true}
        onOpenChange={() => {}}
        goalBreakdown={VALID_BREAKDOWN}
      />,
    );

    expect(screen.getByTestId("why-plan-risk-0")).toBeInTheDocument();
    expect(screen.getByTestId("why-plan-risk-1")).toBeInTheDocument();
    expect(screen.getByText(/Potential audience confusion/)).toBeInTheDocument();
    expect(screen.getByText(/Develop clear content categories/)).toBeInTheDocument();
  });

  it("handles single goal and single platform", () => {
    render(
      <WhyPlanDialog
        open={true}
        onOpenChange={() => {}}
        goalBreakdown={SINGLE_GOAL_BREAKDOWN}
      />,
    );

    expect(screen.getByTestId("why-plan-platform-facebook")).toBeInTheDocument();
    expect(screen.queryByTestId("why-plan-platform-instagram")).not.toBeInTheDocument();
    expect(screen.getByText(/Increase audience engagement and awareness/)).toBeInTheDocument();
    expect(screen.getByText("Mar 15, 2026")).toBeInTheDocument();
  });

  it("renders fallback for malformed JSON", () => {
    const malformed = "this is not json {broken";
    render(
      <WhyPlanDialog
        open={true}
        onOpenChange={() => {}}
        goalBreakdown={malformed}
      />,
    );

    expect(screen.getByTestId("why-plan-fallback")).toBeInTheDocument();
    expect(screen.getByText(malformed)).toBeInTheDocument();
    expect(screen.queryByTestId("why-plan-strategic-direction")).not.toBeInTheDocument();
  });

  it("renders fallback for valid JSON with wrong shape", () => {
    const wrongShape = JSON.stringify({ name: "test", value: 123 });
    render(
      <WhyPlanDialog
        open={true}
        onOpenChange={() => {}}
        goalBreakdown={wrongShape}
      />,
    );

    expect(screen.getByTestId("why-plan-fallback")).toBeInTheDocument();
    expect(screen.queryByTestId("why-plan-strategic-direction")).not.toBeInTheDocument();
  });

  it("renders nothing in the body when goalBreakdown is undefined", () => {
    render(
      <WhyPlanDialog
        open={true}
        onOpenChange={() => {}}
        goalBreakdown={undefined}
      />,
    );

    expect(screen.queryByTestId("why-plan-strategic-direction")).not.toBeInTheDocument();
    expect(screen.queryByTestId("why-plan-goals")).not.toBeInTheDocument();
  });

  it("handles unicode escape sequences correctly", () => {
    const withUnicode = JSON.stringify({
      StrategicTheme: "Exploring AI\u0027s transformative impact.",
      TargetAudience: "Tech-savvy individuals.",
      KeyPlatforms: [
        {
          PlatformName: "Facebook",
          Role: "Engagement",
          ContentFocus: "Q\u0026A sessions",
        },
      ],
      GoalsAndKPIs: [
        {
          Goal: "Increase AI\u0027s awareness",
          KPIs: ["Host Q\u0026A sessions monthly"],
        },
      ],
      TimelineAndMilestones: [
        {
          Phase: "Awareness",
          Focus: "Introduce AI\u0027s role",
          TargetDate: "2026-03-15",
        },
      ],
      RiskFactors: [
        {
          Risk: "Audience fatigue",
          MitigationStrategy: "Include polls and Q\u0026A sessions",
        },
      ],
    });

    render(
      <WhyPlanDialog
        open={true}
        onOpenChange={() => {}}
        goalBreakdown={withUnicode}
      />,
    );

    expect(screen.getByText(/Exploring AI's transformative impact/)).toBeInTheDocument();
    expect(screen.getAllByText(/Q&A sessions/).length).toBeGreaterThanOrEqual(1);
  });
});
