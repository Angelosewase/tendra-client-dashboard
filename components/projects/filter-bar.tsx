"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { X, Filter, Calendar, Tag } from "lucide-react";
import { DateRangeFilter } from "./date-range-filter";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

export type FilterStatus =
  | "all"
  | "Draft"
  | "Submitted"
  | "Awarded"
  | "Lost"
  | "Archived"
  | "Trashed";
export type FilterSector = "all" | string;

interface FilterBarProps {
  statusFilter: FilterStatus;
  onStatusChange: (status: FilterStatus) => void;
  sectorFilter: FilterSector;
  onSectorChange: (sector: FilterSector) => void;
  availableSectors: string[];
  publishedDateStart?: Date;
  publishedDateEnd?: Date;
  onPublishedDateStartChange: (date: Date | undefined) => void;
  onPublishedDateEndChange: (date: Date | undefined) => void;
  deadlineDateStart?: Date;
  deadlineDateEnd?: Date;
  onDeadlineDateStartChange: (date: Date | undefined) => void;
  onDeadlineDateEndChange: (date: Date | undefined) => void;
}

export function FilterBar({
  statusFilter,
  onStatusChange,
  sectorFilter,
  onSectorChange,
  availableSectors,
  publishedDateStart,
  publishedDateEnd,
  onPublishedDateStartChange,
  onPublishedDateEndChange,
  deadlineDateStart,
  deadlineDateEnd,
  onDeadlineDateStartChange,
  onDeadlineDateEndChange,
}: FilterBarProps) {
  const hasPublishedDateFilter = publishedDateStart || publishedDateEnd;
  const hasDeadlineDateFilter = deadlineDateStart || deadlineDateEnd;
  const hasDateFilters = hasPublishedDateFilter || hasDeadlineDateFilter;

  const hasActiveFilters =
    statusFilter !== "all" ||
    sectorFilter !== "all" ||
    hasDateFilters;

  const clearFilters = () => {
    onStatusChange("all");
    onSectorChange("all");
    onPublishedDateStartChange(undefined);
    onPublishedDateEndChange(undefined);
    onDeadlineDateStartChange(undefined);
    onDeadlineDateEndChange(undefined);
  };

  const getDateFilterLabel = () => {
    const parts = [];
    if (hasPublishedDateFilter) parts.push("Published");
    if (hasDeadlineDateFilter) parts.push("Deadline");
    return parts.join(" & ");
  };

  return (
    <div className="space-y-2.5">
      {/* Main Filter Row */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Status Filter */}
        <Select value={statusFilter} onValueChange={onStatusChange}>
          <SelectTrigger className="w-[140px] h-9">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="Draft">Draft</SelectItem>
            <SelectItem value="Submitted">Submitted</SelectItem>
            <SelectItem value="Awarded">Awarded</SelectItem>
            <SelectItem value="Lost">Lost</SelectItem>
            <SelectItem value="Archived">Archived</SelectItem>
            <SelectItem value="Trashed">Trashed</SelectItem>
          </SelectContent>
        </Select>

        {/* Sector Filter */}
        <Select value={sectorFilter} onValueChange={onSectorChange}>
          <SelectTrigger className="w-[160px] h-9">
            <SelectValue placeholder="Sector" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Sectors</SelectItem>
            {availableSectors.map((sector) => (
              <SelectItem key={sector} value={sector}>
                {sector}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Date Filters Popover */}
        <Popover>
          <PopoverTrigger asChild>
            <Button 
              variant={hasDateFilters ? "default" : "outline"} 
              size="sm" 
              className="h-9 gap-2"
            >
              <Calendar className="h-4 w-4" />
              {hasDateFilters ? getDateFilterLabel() : "Date Filters"}
              {hasDateFilters && (
                <Badge variant="secondary" className="ml-1 h-5 px-1.5 bg-white/20 text-white hover:bg-white/30">
                  {[hasPublishedDateFilter, hasDeadlineDateFilter].filter(Boolean).length}
                </Badge>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-[500px] p-4" align="start">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-semibold text-sm">Date Range Filters</h4>
                {hasDateFilters && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      onPublishedDateStartChange(undefined);
                      onPublishedDateEndChange(undefined);
                      onDeadlineDateStartChange(undefined);
                      onDeadlineDateEndChange(undefined);
                    }}
                    className="h-7 text-xs"
                  >
                    <X className="h-3 w-3 mr-1" />
                    Clear dates
                  </Button>
                )}
              </div>
              
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-muted-foreground">
                    Published Date
                  </label>
                  <DateRangeFilter
                    label="Published Date"
                    startDate={publishedDateStart}
                    endDate={publishedDateEnd}
                    onStartDateChange={onPublishedDateStartChange}
                    onEndDateChange={onPublishedDateEndChange}
                    onClear={() => {
                      onPublishedDateStartChange(undefined);
                      onPublishedDateEndChange(undefined);
                    }}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-muted-foreground">
                    Deadline Date
                  </label>
                  <DateRangeFilter
                    label="Deadline Date"
                    startDate={deadlineDateStart}
                    endDate={deadlineDateEnd}
                    onStartDateChange={onDeadlineDateStartChange}
                    onEndDateChange={onDeadlineDateEndChange}
                    onClear={() => {
                      onDeadlineDateStartChange(undefined);
                      onDeadlineDateEndChange(undefined);
                    }}
                  />
                </div>
              </div>
            </div>
          </PopoverContent>
        </Popover>

        {/* Clear All Button */}
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="h-9 text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4 mr-1.5" />
            Clear all
          </Button>
        )}
      </div>

      {/* Active Filters Pills */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-1.5">
          {statusFilter !== "all" && (
            <Badge 
              variant="secondary" 
              className="gap-1.5 pl-2 pr-1 py-1 text-xs font-normal"
            >
              <Tag className="h-3 w-3" />
              {statusFilter}
              <button
                onClick={() => onStatusChange("all")}
                className="hover:bg-background/80 rounded-full p-0.5 transition-colors ml-0.5"
                aria-label={`Remove ${statusFilter} filter`}
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          )}
          
          {sectorFilter !== "all" && (
            <Badge 
              variant="secondary" 
              className="gap-1.5 pl-2 pr-1 py-1 text-xs font-normal"
            >
              <Filter className="h-3 w-3" />
              {sectorFilter}
              <button
                onClick={() => onSectorChange("all")}
                className="hover:bg-background/80 rounded-full p-0.5 transition-colors ml-0.5"
                aria-label={`Remove ${sectorFilter} filter`}
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          )}
          
          {hasPublishedDateFilter && (
            <Badge 
              variant="secondary" 
              className="gap-1.5 pl-2 pr-1 py-1 text-xs font-normal"
            >
              <Calendar className="h-3 w-3" />
              Published: {publishedDateStart && publishedDateEnd
                ? `${publishedDateStart.toLocaleDateString()} - ${publishedDateEnd.toLocaleDateString()}`
                : publishedDateStart
                ? `From ${publishedDateStart.toLocaleDateString()}`
                : `Until ${publishedDateEnd?.toLocaleDateString()}`}
              <button
                onClick={() => {
                  onPublishedDateStartChange(undefined);
                  onPublishedDateEndChange(undefined);
                }}
                className="hover:bg-background/80 rounded-full p-0.5 transition-colors ml-0.5"
                aria-label="Remove published date filter"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          )}
          
          {hasDeadlineDateFilter && (
            <Badge 
              variant="secondary" 
              className="gap-1.5 pl-2 pr-1 py-1 text-xs font-normal"
            >
              <Calendar className="h-3 w-3" />
              Deadline: {deadlineDateStart && deadlineDateEnd
                ? `${deadlineDateStart.toLocaleDateString()} - ${deadlineDateEnd.toLocaleDateString()}`
                : deadlineDateStart
                ? `From ${deadlineDateStart.toLocaleDateString()}`
                : `Until ${deadlineDateEnd?.toLocaleDateString()}`}
              <button
                onClick={() => {
                  onDeadlineDateStartChange(undefined);
                  onDeadlineDateEndChange(undefined);
                }}
                className="hover:bg-background/80 rounded-full p-0.5 transition-colors ml-0.5"
                aria-label="Remove deadline date filter"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          )}
        </div>
      )}
    </div>
  );
}