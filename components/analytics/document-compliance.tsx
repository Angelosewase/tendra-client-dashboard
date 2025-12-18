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
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart";
import { Button } from "@/components/ui/button";

const missingDocsChartConfig = {
  count: {
    label: "Count",
    color: "var(--chart-4)",
  },
  label: {
    color: "var(--background)",
  },
} satisfies ChartConfig;

const errorProneChartConfig = {
  errors: {
    label: "Errors",
    color: "var(--chart-2)",
  },
  label: {
    color: "var(--background)",
  },
} satisfies ChartConfig;

const mergedChartConfig = {
  missingCount: {
    label: "Missing Count",
    color: "var(--chart-4)",
  },
  errors: {
    label: "Errors",
    color: "var(--chart-2)",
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
    <Card className="w-full shadow-none border-none h-full ">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <FileText className="h-5 w-5 text-primary" />
          Document & Compliance
        </CardTitle>
        <CardDescription className="text-xs mt-1">
          Document quality, timeliness, and compliance metrics
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Key Metrics */}
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2 p-3 rounded-lg bg-green-500/5 border border-green-500/20">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-green-600" />
              <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Timeliness</div>
            </div>
            <div className="text-3xl font-bold tracking-tight text-green-600">{documentTimeliness}%</div>
            <p className="text-xs text-muted-foreground">On-time submissions</p>
          </div>
          <div className="space-y-2 p-3 rounded-lg bg-green-500/5 border border-green-500/20">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Compliance</div>
            </div>
            <div className="text-3xl font-bold tracking-tight text-green-600">{complianceScore}%</div>
            <p className="text-xs text-muted-foreground">Completeness & accuracy</p>
          </div>
        </div>

        <div className="space-y-2 p-4 rounded-lg bg-yellow-500/5 border border-yellow-500/20">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-yellow-600" />
            <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Re-submission Frequency</div>
          </div>
          <div className="text-3xl font-bold tracking-tight text-yellow-600">{resubmissionFrequency}%</div>
          <p className="text-xs text-muted-foreground">Documents requiring correction</p>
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
    <Card className="w-full shadow-none border-none rounded-none">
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
            layout="vertical"
            margin={{
              top: 10,
              right: 60,
              left: 10,
              bottom: 10,
            }}
          >
            <CartesianGrid horizontal={false} />
            <XAxis
              type="number"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tick={{ fontSize: 11 }}
            />
            <YAxis
              type="category"
              dataKey="name"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              width={0}
              tick={false}
            />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent indicator="line" />}
            />
            <Bar
              dataKey="count"
              fill="var(--color-count)"
              radius={[0, 4, 4, 0]}
            >
              <LabelList
                dataKey="name"
                position="insideLeft"
                offset={8}
                className="fill-white"
                fontSize={11}
                fontWeight={500}
              />
              <LabelList
                dataKey="count"
                position="right"
                offset={8}
                className="fill-foreground"
                fontSize={11}
                fontWeight={600}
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
    <Card className="w-full shadow-none border-none rounded-l-none">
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
            layout="vertical"
            margin={{
              top: 10,
              right: 60,
              left: 10,
              bottom: 10,
            }}
          >
            <CartesianGrid horizontal={false} />
            <XAxis
              type="number"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tick={{ fontSize: 11 }}
            />
            <YAxis
              type="category"
              dataKey="name"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              width={0}
              tick={false}
            />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent indicator="line" />}
            />
            <Bar
              dataKey="errors"
              fill="var(--color-errors)"
              radius={[0, 4, 4, 0]}
            >
              <LabelList
                dataKey="name"
                position="insideLeft"
                offset={8}
                className="fill-white"
                fontSize={11}
                fontWeight={500}
              />
              <LabelList
                dataKey="errors"
                position="right"
                offset={8}
                className="fill-foreground"
                fontSize={11}
                fontWeight={600}
                formatter={(value: number) => `${value}`}
              />
            </Bar>
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}

type MergedDocDataPoint = {
  name: string;
  missingCount: number;
  errors: number;
};

export function DocumentIssuesChart() {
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

  // Merge the data sources
  const mergeData = (): MergedDocDataPoint[] => {
    const missingDocs = allMissingDocs[timeRange as keyof typeof allMissingDocs] || allMissingDocs["6m"];
    const errorProneDocs = allErrorProneDocs[timeRange as keyof typeof allErrorProneDocs] || allErrorProneDocs["6m"];

    // Create a map of all unique document names
    const mergedMap = new Map<string, MergedDocDataPoint>();

    // Add missing docs
    missingDocs.forEach((doc) => {
      mergedMap.set(doc.name, {
        name: doc.name,
        missingCount: doc.count,
        errors: 0,
      });
    });

    // Add error-prone docs (merge if already exists)
    errorProneDocs.forEach((doc) => {
      const existing = mergedMap.get(doc.name);
      if (existing) {
        existing.errors = doc.errors;
      } else {
        mergedMap.set(doc.name, {
          name: doc.name,
          missingCount: 0,
          errors: doc.errors,
        });
      }
    });

    // Sort by total issues (missingCount + errors) descending
    return Array.from(mergedMap.values()).sort(
      (a, b) => (b.missingCount + b.errors) - (a.missingCount + a.errors)
    );
  };

  const mergedData = mergeData();

  return (
    <Card className="w-full shadow-none border-none">
      <CardHeader className="pb-4">
        <div className="space-y-3">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <FileText className="h-4 w-4" />
              Document Issues
            </CardTitle>
            <CardDescription className="text-xs">Missing documents and error-prone documents</CardDescription>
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
        <ChartContainer config={mergedChartConfig} className="h-[300px] w-full">
          <BarChart
            accessibilityLayer
            data={mergedData}
            margin={{
              top: 20,
              right: 10,
              left: 10,
              bottom: 40,
            }}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              type="category"
              dataKey="name"
              tickLine={false}
              axisLine={false}
              tick={false}
              hide
            />
            <YAxis
              type="number"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tick={{ fontSize: 11 }}
            />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent indicator="line" />}
            />
            <Bar
              dataKey="missingCount"
              fill="var(--color-missingCount)"
              radius={[4, 4, 0, 0]}
            >
              <LabelList
                dataKey="missingCount"
                position="top"
                offset={8}
                className="fill-foreground"
                fontSize={11}
                fontWeight={600}
                formatter={(value: number) => value > 0 ? `${value}x` : ""}
              />
            </Bar>
            <Bar
              dataKey="errors"
              fill="var(--color-errors)"
              radius={[4, 4, 0, 0]}
            >
              <LabelList
                dataKey="errors"
                position="top"
                offset={8}
                className="fill-foreground"
                fontSize={11}
                fontWeight={600}
                formatter={(value: number) => value > 0 ? `${value}` : ""}
              />
            </Bar>
            <ChartLegend
              content={<ChartLegendContent />}
              verticalAlign="bottom"
            />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}

