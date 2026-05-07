import React from "react";
import { AdminDashboardHeader } from "@/features/admin-dashboard-new/components/ui/admin-dashboard-header";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { SentimentCount } from "@/features/admin-dashboard-new/types/admin-dashboard-types";

// Presentation-specific interfaces
interface QualityMetrics {
  favoriteRate: number;
  contentWithNotes: number;
  regenerationRate: number;
  regeneratedCount: number;
  qualityScore: string;
}

interface SentimentData extends SentimentCount {
  fill: string;
}

export interface ContentQualityPresentationProps {
  // Loading state
  isLoading: boolean;

  // Metrics
  qualityMetrics: QualityMetrics;

  // Chart data
  sentimentData: SentimentData[];

  // Time selection
  selectedDays: number;
  onDaysChange: (days: number) => void;
  onRefresh: () => void;

  // Theme
  isDark: boolean;
}

export function ContentQualityPresentation({
  isLoading,
  qualityMetrics,
  sentimentData,
  selectedDays,
  onDaysChange,
  onRefresh,
  isDark,
}: ContentQualityPresentationProps) {
  return (
    <div className="container mx-auto px-2 sm:px-4 py-4 sm:py-6 space-y-6 sm:space-y-8 overflow-hidden">
      <AdminDashboardHeader
        title="Content Quality"
        selectedDays={selectedDays}
        onDaysChange={onDaysChange}
        onRefresh={onRefresh}
        showBadge={true}
        isLoading={isLoading}
      />

      {/* Quality Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-card rounded-xl">
          <CardHeader>
            <CardTitle className="text-sm font-medium">Favorite Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {qualityMetrics.favoriteRate}%
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card rounded-xl">
          <CardHeader>
            <CardTitle className="text-sm font-medium">
              Content with Notes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {qualityMetrics.contentWithNotes}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card rounded-xl">
          <CardHeader>
            <CardTitle className="text-sm font-medium">
              Regeneration Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">
              {qualityMetrics.regenerationRate}%
            </div>
            <p className="text-xs text-muted-foreground">
              {qualityMetrics.regeneratedCount} regenerations
            </p>
          </CardContent>
        </Card>

        <Card className="bg-card rounded-xl">
          <CardHeader>
            <CardTitle className="text-sm font-medium">Quality Score</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {qualityMetrics.qualityScore}%
            </div>
            <p className="text-xs text-muted-foreground">
              Based on regeneration rate
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Sentiment Distribution */}
      <Card className="bg-card rounded-xl">
        <CardHeader>
          <CardTitle>Sentiment Distribution</CardTitle>
          <CardDescription>User sentiment analysis</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              data={sentimentData}
              margin={{ top: 15, right: 10, left: -30, bottom: 20 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke={isDark ? "#374151" : "#e5e7eb"}
              />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip
                cursor={{ fill: "transparent" }}
                contentStyle={{
                  backgroundColor: isDark ? "#1f2937" : "#ffffff",
                  border: `1px solid ${isDark ? "#374151" : "#e5e7eb"}`,
                  borderRadius: "8px",
                  fontSize: "14px",
                }}
                labelStyle={{
                  color: isDark ? "whitesmoke" : "black",
                  fontWeight: 600,
                }}
              />
              <Bar dataKey="count" maxBarSize={60} fill="#8884d8" name="Count">
                {sentimentData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
