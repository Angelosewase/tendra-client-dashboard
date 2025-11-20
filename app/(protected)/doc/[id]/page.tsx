"use client";

import React from "react";
import { useParams, useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default function DocResultsPage() {
  const params = useParams();
  const router = useRouter();
  const docId = params.id as string;

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="mb-6">
        <Button
          variant="ghost"
          onClick={() => router.back()}
          className="mb-4"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </Button>
        <Card>
          <CardHeader>
            <CardTitle>AI Analysis Results</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Document ID: {docId}
            </p>
            <p className="mt-4 text-sm">
              Your analysis results will be displayed here. This page is ready
              to receive and display the results from the AI assistant.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

