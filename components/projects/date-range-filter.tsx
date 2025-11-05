"use client"

import * as React from "react"
import { format } from "date-fns"
import { Calendar as CalendarIcon, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"

interface DateRangeFilterProps {
  label: string
  startDate?: Date
  endDate?: Date
  onStartDateChange: (date: Date | undefined) => void
  onEndDateChange: (date: Date | undefined) => void
  onClear: () => void
}

export function DateRangeFilter({
  label,
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  onClear,
}: DateRangeFilterProps) {
  const hasDateFilter = startDate || endDate

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className={cn(
            "w-[300px] justify-start text-left font-normal ml-4",
            !hasDateFilter && "text-muted-foreground"
          )}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {startDate && endDate
            ? `${format(startDate, "MMM dd")} - ${format(endDate, "MMM dd")}`
            : startDate
            ? `From ${format(startDate, "MMM dd")}`
            : endDate
            ? `Until ${format(endDate, "MMM dd")}`
            : label}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <div className="p-4">
          <div className="flex gap-4 items-start justify-start">
            <div className="space-y-2 flex flex-col items-start justify-start">
              <label className="text-sm font-medium">Start Date</label>
              <Calendar
                mode="single"
                selected={startDate}
                onSelect={onStartDateChange}
                initialFocus
              />
            </div>
            <div className="space-y-2 flex flex-col items-start justify-start">
              <label className="text-sm font-medium">End Date</label>
              <Calendar
                mode="single"
                selected={endDate}
                onSelect={onEndDateChange}
                initialFocus
              />
            </div>
          </div>
          {hasDateFilter && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onClear}
              className="w-full mt-4"
            >
              <X className="h-4 w-4 mr-2" />
              Clear
            </Button>
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}

