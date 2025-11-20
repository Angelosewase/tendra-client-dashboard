"use client";

import React from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  FilePlus,
  Upload,
  Milestone,
  DollarSign,
} from "lucide-react";

interface QuickAction {
  id: string;
  label: string;
  icon: React.ElementType;
  href?: string;
  onClick?: () => void;
}

const quickActions: QuickAction[] = [
  {
    id: "create-tender",
    label: "Create Tender",
    icon: FilePlus,
    href: "/projects/create",
  },
  {
    id: "upload-document",
    label: "Upload Document",
    icon: Upload,
    onClick: () => {
      // Open document upload dialog
      console.log("Upload document");
    },
  },
  {
    id: "add-milestone",
    label: "Add Milestone",
    icon: Milestone,
    onClick: () => {
      // Open milestone dialog
      console.log("Add milestone");
    },
  },
  {
    id: "record-expense",
    label: "Record Expense",
    icon: DollarSign,
    onClick: () => {
      // Open expense dialog
      console.log("Record expense");
    },
  },
];

export function QuickActions() {
  return (
    <Card className="p-0 border-none shadow-none ">
      <CardHeader className="p-0 -mb-4">
        <CardTitle className="text-xl font-semibold">Quick Actions</CardTitle>
      </CardHeader>
      <CardContent className="space-y-1 p-0">
        <div className="space-y-3">
          {quickActions.map((action, index) => {
            const Icon = action.icon;
            const buttonContent = (
              <div className="flex items-center gap-2 group-hover:gap-3 transition-all duration-200">
                <Icon className="h-5 w-5 transition-all duration-200 group-hover:scale-110 group-hover:rotate-3" />
                <span className="text-sm font-medium transition-colors duration-200 group-hover:text-primary">
                  {action.label}
                </span>
              </div>
            );

            const buttonClassName = "w-full h-auto flex flex-row items-center justify-start gap-3 p-4 hover:bg-accent hover:border-primary transition-all duration-300 ease-out hover:scale-[1.02] active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 animate-fade-in-up";

            if (action.href) {
              return (
                <Button
                  key={action.id}
                  variant="outline"
                  className={buttonClassName}
                  asChild
                  style={{
                    animationDelay: `${index * 50}ms`,
                  }}
                >
                  <Link href={action.href} className="group">
                    {buttonContent}
                  </Link>
                </Button>
              );
            }

            return (
              <Button
                key={action.id}
                variant="outline"
                className={buttonClassName}
                onClick={action.onClick}
                style={{
                  animationDelay: `${index * 50}ms`,
                }}
              >
                <div className="group w-full">
                  {buttonContent}
                </div>
              </Button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

