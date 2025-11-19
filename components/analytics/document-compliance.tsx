"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, AlertCircle, CheckCircle2, Clock, TrendingUp } from "lucide-react";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts";

export function DocumentCompliance() {
  // Mock data - in real app, this would come from API
  const documentTimeliness = 92; // percentage
  const complianceScore = 88;
  const resubmissionFrequency = 8; // percentage

  const frequentMissingDocs = [
    { name: "Tax Certificate", count: 5 },
    { name: "Insurance Certificate", count: 3 },
    { name: "Company Registration", count: 2 },
    { name: "Financial Statements", count: 2 },
  ];

  const errorProneDocuments = [
    { name: "Technical Proposal", errors: 12, resubmissions: 4 },
    { name: "Financial Proposal", errors: 8, resubmissions: 3 },
    { name: "Company Profile", errors: 5, resubmissions: 2 },
  ];

  const chartConfig = {
    count: {
      label: "Count",
      color: "hsl(var(--chart-4))",
    },
    errors: {
      label: "Errors",
      color: "hsl(var(--chart-2))",
    },
  };

  return (
    <Card>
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

        {/* Frequent Missing Documents */}
        <div className="space-y-4 pt-4 border-t">
          <h4 className="text-sm font-semibold">Frequent Missing Documents</h4>
          <ChartContainer config={chartConfig} className="h-[150px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={frequentMissingDocs}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={60} />
                <YAxis />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="count" fill="var(--color-chart-4)" />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </div>

        {/* Error-Prone Documents */}
        <div className="space-y-4 pt-4 border-t">
          <h4 className="text-sm font-semibold">Error-Prone Documents</h4>
          <div className="space-y-3">
            {errorProneDocuments.map((doc) => (
              <div key={doc.name} className="flex items-center justify-between p-2 border rounded-lg">
                <div className="flex-1">
                  <div className="font-medium text-sm">{doc.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {doc.errors} errors, {doc.resubmissions} resubmissions
                  </div>
                </div>
                <Badge variant={doc.errors > 10 ? "destructive" : "secondary"}>
                  {doc.errors > 10 ? "High" : "Medium"}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

