import React from "react";
import { Badge } from "@/components/ui/badge";
import { Target } from "lucide-react";
import { cn } from "@/lib/utils";
import { AIAction } from "./types";

interface ActionSelectionProps {
  actions: AIAction[];
  onActionSelect: (action: AIAction) => void;
}

export function ActionSelection({ actions, onActionSelect }: ActionSelectionProps) {
  return (
    <div className="h-[calc(100vh-8rem)] flex items-center justify-center p-6">
      <div className="w-full max-w-3xl">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-semibold mb-2">What would you like to do?</h2>
          <p className="text-muted-foreground">
            Choose an action based on where you are in your tender evaluation
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-5">
          {actions.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.id}
                onClick={() => onActionSelect(action)}
                className={cn(
                  "group text-left rounded-xl border border-border/60 bg-card p-6 transition-all duration-200",
                  "hover:border-foreground/20 hover:shadow-lg hover:-translate-y-0.5",
                  "focus:outline-none focus:ring-2 focus:ring-primary/20"
                )}
              >
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-muted/70 flex items-center justify-center group-hover:bg-foreground transition-colors flex-shrink-0">
                    <Icon className="h-6 w-6 text-foreground/70 group-hover:text-background transition-colors" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold mb-1">{action.name}</h3>
                    <Badge variant="secondary" className="text-xs">
                      {action.tagline}
                    </Badge>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  {action.description}
                </p>
                <p className="text-xs text-muted-foreground/70 flex items-center gap-1.5">
                  <Target className="h-3.5 w-3.5" />
                  {action.whenToUse}
                </p>
              </button>
            );
          })}
        </div>

        {/* User Journey Hint */}
        <div className="mt-8 p-4 rounded-xl bg-muted/30 border border-border/40">
          <p className="text-sm text-muted-foreground text-center">
            <span className="font-medium text-foreground">Typical journey:</span>{" "}
            Upload tender → <span className="text-foreground">Find Insights</span> (go/no-go) → 
            <span className="text-foreground"> Analyze Document</span> (deep dive)
          </p>
        </div>
      </div>
    </div>
  );
}

