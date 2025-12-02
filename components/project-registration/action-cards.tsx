"use client";

import React, { useState } from "react";
import {
  Expandable,
  ExpandableTrigger,
  ExpandableContent,
  useExpandable,
} from "@/components/ui/expandable";
import { Card } from "@/components/ui/card";
import { ChevronDown, LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ActionCardItem {
  id: string;
  icon: LucideIcon;
  title: string;
  description: string;
  expandedContent: React.ReactNode;
  defaultExpanded?: boolean;
  className?: string;
}

interface ActionCardsProps {
  items: ActionCardItem[];
  className?: string;
}

export function ActionCards({ items, className }: ActionCardsProps) {
  return (
    <div className={cn("flex flex-col gap-3", className)}>
      {items.map((item) => (
        <ActionCard key={item.id} item={item} />
      ))}
    </div>
  );
}

interface ActionCardProps {
  item: ActionCardItem;
}

function ChevronIcon() {
  const { isExpanded } = useExpandable();
  
  return (
    <ChevronDown
      className={cn(
        "h-5 w-5 text-muted-foreground flex-shrink-0 transition-transform duration-300",
        "ml-4",
        isExpanded && "rotate-180"
      )}
    />
  );
}

function ActionCard({ item }: ActionCardProps) {
  const {
    icon: Icon,
    title,
    description,
    expandedContent,
    defaultExpanded = false,
    className,
  } = item;

  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  return (
    <Expandable
      expanded={isExpanded}
      onToggle={() => setIsExpanded(!isExpanded)}
      transitionDuration={0.3}
      easeType="easeInOut"
    >
      <Card
        className={cn(
          "overflow-hidden border transition-all duration-300",
          "hover:shadow-md",
          className
        )}
      >
        <ExpandableTrigger className="w-full">
          <div className="flex items-center justify-between p-4 hover:bg-muted/50 transition-colors">
            <div className="flex items-center gap-4 flex-1 min-w-0">
              <div className="flex-shrink-0 p-2 rounded-lg bg-primary/10">
                <Icon className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-semibold text-foreground truncate">
                  {title}
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                  {description}
                </p>
              </div>
            </div>
            <ChevronIcon />
          </div>
        </ExpandableTrigger>

        <ExpandableContent
          preset="fade"
          className="border-t"
        >
          <div className="p-4 pt-4">
            {expandedContent}
          </div>
        </ExpandableContent>
      </Card>
    </Expandable>
  );
}

