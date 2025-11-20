"use client";

import * as React from "react";
import { Bar, BarChart, CartesianGrid, LabelList, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, CheckCircle2, Clock } from "lucide-react";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Button } from "@/components/ui/button";

const missingDocsChartConfig = {
  count: {
    label: "Count",
    color: "hsl(var(--chart-4))",
  },
  label: {
    color: "var(--background)",
  },
} satisfies ChartConfig;

const errorProneChartConfig = {
  errors: {
    label: "Errors",
    color: "hsl(var(--chart-2))",
  },
  label: {
    color: "var(--background)",
  },
} satisfies ChartConfig;

type MissingDocDataPoint = {
  name: string;
  count: number;
};

type ErrorProneDocDataPoint = {
  name: string;
  errors: number;
  resubmissions: number;
};

export function DocumentCompliance() {
  // Mock data - in real app, this would come from API
  const documentTimeliness = 92; // percentage
  const complianceScore = 88;
  const resubmissionFrequency = 8; // percentage

  return (
    <Card className="w-full shadow-none border-none h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          Document & Compliance
        </CardTitle>
        <CardDescription>
          Document quality, timeliness, and compliance metrics
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Key Metrics */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <div className="text-sm text-muted-foreground">Submission Timeliness</div>
            <div className="text-2xl font-bold text-green-600">{documentTimeliness}%</div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="h-3 w-3" />
              <span>On-time submissions</span>
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-sm text-muted-foreground">Compliance Score</div>
            <div className="text-2xl font-bold text-green-600">{complianceScore}%</div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <CheckCircle2 className="h-3 w-3 text-green-600" />
              <span>Completeness & accuracy</span>
            </div>
          </div>
        </div>

        <div className="space-y-1">
          <div className="text-sm text-muted-foreground">Re-submission Frequency</div>
          <div className="text-2xl font-bold text-yellow-600">{resubmissionFrequency}%</div>
          <p className="text-xs text-muted-foreground">Docs requiring correction</p>
        </div>
      </CardContent>
    </Card>
  );
}

export function FrequentMissingDocs() {
  const [timeRange, setTimeRange] = React.useState("6m");

  const allMissingDocs: Record<string, MissingDocDataPoint[]> = {
    "3m": [
      { name: "Tax Certificate", count: 3 },
      { name: "Insurance Certificate", count: 2 },
      { name: "Company Registration", count: 1 },
    ],
    "6m": [
      { name: "Tax Certificate", count: 5 },
      { name: "Insurance Certificate", count: 3 },
      { name: "Company Registration", count: 2 },
      { name: "Financial Statements", count: 2 },
    ],
    "12m": [
      { name: "Tax Certificate", count: 8 },
      { name: "Insurance Certificate", count: 5 },
      { name: "Company Registration", count: 4 },
      { name: "Financial Statements", count: 3 },
      { name: "Bank Statements", count: 2 },
    ],
  };

  const frequentMissingDocs = allMissingDocs[timeRange as keyof typeof allMissingDocs] || allMissingDocs["6m"];

  return (
    <Card className="w-full shadow-none border-none">
      <CardHeader className="pb-4">
        <div className="space-y-3">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <FileText className="h-4 w-4" />
              Missing Documents
            </CardTitle>
            <CardDescription className="text-xs">Frequently missing</CardDescription>
          </div>
          {/* Time range buttons */}
          <div className="flex items-center gap-1 bg-muted rounded-lg p-1 w-fit">
            <Button
              variant={timeRange === "3m" ? "default" : "ghost"}
              size="sm"
              onClick={() => setTimeRange("3m")}
              className="h-7 px-2 text-xs"
            >
              3M
            </Button>
            <Button
              variant={timeRange === "6m" ? "default" : "ghost"}
              size="sm"
              onClick={() => setTimeRange("6m")}
              className="h-7 px-2 text-xs"
            >
              6M
            </Button>
            <Button
              variant={timeRange === "12m" ? "default" : "ghost"}
              size="sm"
              onClick={() => setTimeRange("12m")}
              className="h-7 px-2 text-xs"
            >
              12M
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="overflow-hidden">
        <ChartContainer config={missingDocsChartConfig} className="h-[300px] w-full">
          <BarChart
            accessibilityLayer
            data={frequentMissingDocs}
            margin={{
              top: 20,
              right: 10,
              left: 10,
              bottom: 60,
            }}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="name"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
              angle={-45}
              textAnchor="end"
              height={60}
              interval={0}
              tick={{ fontSize: 11 }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              width={40}
            />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent indicator="line" />}
            />
            <Bar
              dataKey="count"
              fill="var(--color-count)"
              radius={4}
            >
              <LabelList
                dataKey="count"
                position="top"
                offset={8}
                className="fill-foreground"
                fontSize={11}
                formatter={(value: number) => `${value}x`}
              />
            </Bar>
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}

export function ErrorProneDocuments() {
  const [timeRange, setTimeRange] = React.useState("6m");

  const allErrorProneDocs: Record<string, ErrorProneDocDataPoint[]> = {
    "3m": [
      { name: "Technical Proposal", errors: 8, resubmissions: 3 },
      { name: "Financial Proposal", errors: 5, resubmissions: 2 },
      { name: "Company Profile", errors: 3, resubmissions: 1 },
    ],
    "6m": [
      { name: "Technical Proposal", errors: 12, resubmissions: 4 },
      { name: "Financial Proposal", errors: 8, resubmissions: 3 },
      { name: "Company Profile", errors: 5, resubmissions: 2 },
    ],
    "12m": [
      { name: "Technical Proposal", errors: 18, resubmissions: 6 },
      { name: "Financial Proposal", errors: 12, resubmissions: 5 },
      { name: "Company Profile", errors: 8, resubmissions: 3 },
      { name: "Project Timeline", errors: 4, resubmissions: 2 },
    ],
  };

  const errorProneDocuments = allErrorProneDocs[timeRange as keyof typeof allErrorProneDocs] || allErrorProneDocs["6m"];

  return (
    <Card className="w-full shadow-none border-none">
      <CardHeader className="pb-4">
        <div className="space-y-3">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <FileText className="h-4 w-4" />
              Error-Prone Docs
            </CardTitle>
            <CardDescription className="text-xs">Frequent errors</CardDescription>
          </div>
          {/* Time range buttons */}
          <div className="flex items-center gap-1 bg-muted rounded-lg p-1 w-fit">
            <Button
              variant={timeRange === "3m" ? "default" : "ghost"}
              size="sm"
              onClick={() => setTimeRange("3m")}
              className="h-7 px-2 text-xs"
            >
              3M
            </Button>
            <Button
              variant={timeRange === "6m" ? "default" : "ghost"}
              size="sm"
              onClick={() => setTimeRange("6m")}
              className="h-7 px-2 text-xs"
            >
              6M
            </Button>
            <Button
              variant={timeRange === "12m" ? "default" : "ghost"}
              size="sm"
              onClick={() => setTimeRange("12m")}
              className="h-7 px-2 text-xs"
            >
              12M
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="overflow-hidden">
        <ChartContainer config={errorProneChartConfig} className="h-[300px] w-full">
          <BarChart
            accessibilityLayer
            data={errorProneDocuments}
            margin={{
              top: 20,
              right: 10,
              left: 10,
              bottom: 60,
            }}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="name"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
              angle={-45}
              textAnchor="end"
              height={60}
              interval={0}
              tick={{ fontSize: 11 }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              width={40}
            />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent indicator="line" />}
            />
            <Bar
              dataKey="errors"
              fill="var(--color-errors)"
              radius={4}
            >
              <LabelList
                dataKey="errors"
                position="top"
                offset={8}
                className="fill-foreground"
                fontSize={11}
                formatter={(value: number) => `${value}`}
              />
            </Bar>
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}

