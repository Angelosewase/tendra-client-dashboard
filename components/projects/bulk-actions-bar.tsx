"use client"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import { CheckSquare, MoreVertical, Trash2, Archive, CheckCircle, RotateCcw } from "lucide-react"

interface BulkActionsBarProps {
  selectedCount: number
  onDelete: () => void
  onArchive: () => void
  onRestore?: () => void
  onComplete: () => void
  onClearSelection: () => void
  showRestore?: boolean
}

export function BulkActionsBar({
  selectedCount,
  onDelete,
  onArchive,
  onRestore,
  onComplete,
  onClearSelection,
  showRestore = false,
}: BulkActionsBarProps) {
  if (selectedCount === 0) return null

  return (
    <div className="flex items-center justify-between rounded-md border bg-muted/50 p-3">
      <div className="flex items-center gap-2">
        <CheckSquare className="h-4 w-4 text-primary" />
        <span className="text-sm font-medium">
          {selectedCount} {selectedCount === 1 ? "item" : "items"} selected
        </span>
        <Button
          variant="ghost"
          size="sm"
          onClick={onClearSelection}
          className="h-7 text-xs"
        >
          Clear
        </Button>
      </div>

      <div className="flex items-center gap-2">
        {showRestore && onRestore && (
          <Button
            variant="outline"
            size="sm"
            onClick={onRestore}
            className="h-8"
          >
            <RotateCcw className="h-4 w-4 mr-1" />
            Restore
          </Button>
        )}
        {!showRestore && (
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={onComplete}
              className="h-8"
            >
              <CheckCircle className="h-4 w-4 mr-1" />
              Complete
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={onArchive}
              className="h-8"
            >
              <Archive className="h-4 w-4 mr-1" />
              Archive
            </Button>
          </>
        )}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="h-8">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              onClick={onDelete}
              className="text-destructive"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}

