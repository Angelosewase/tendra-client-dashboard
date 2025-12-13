"use client"

import { TableRow, TableCell } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Clock, MoreVertical, Eye, Edit, CheckCircle, Trash2, RotateCcw } from "lucide-react"
import { Tender } from "./tender-card"

interface TenderTableRowProps {
  tender: Tender
  isSelected: boolean
  onSelect: (id: string, selected: boolean) => void
  statusColors: Record<string, string>
  onView: (id: string) => void
  onEdit: (id: string) => void
  onComplete: (id: string) => void
  onDelete: (id: string) => void
  onRestore?: (id: string) => void
}

export function TenderTableRow({
  tender,
  isSelected,
  onSelect,
  statusColors,
  onView,
  onEdit,
  onComplete,
  onDelete,
  onRestore,
}: TenderTableRowProps) {
  return (
    <TableRow className={isSelected ? "bg-muted/50" : ""}>
      <TableCell className="w-12">
        <Checkbox
          checked={isSelected}
          onCheckedChange={(checked) => onSelect(tender.id, checked as boolean)}
        />
      </TableCell>
      <TableCell>
        <div>
          <p className="font-medium">{tender.title}</p>
          <p className="text-xs text-muted-foreground font-mono">
            {tender.referenceCode}
          </p>
        </div>
      </TableCell>
      <TableCell>
        <div className="flex items-center gap-1.5 flex-wrap">
          <Badge
            className={
              statusColors[tender.status as keyof typeof statusColors]
            }
          >
            {tender.status}
          </Badge>
          {/* Action Indicators */}
          {tender.daysLeft < 0 && tender.status !== "Awarded" && tender.status !== "Lost" && tender.status !== "Archived" && tender.status !== "Trashed" && (
            <Badge variant="destructive" className="text-xs">
              Overdue
            </Badge>
          )}
          {tender.daysLeft >= 0 && tender.daysLeft <= 7 && tender.status !== "Awarded" && tender.status !== "Lost" && tender.status !== "Archived" && tender.status !== "Trashed" && (
            <Badge variant="destructive" className="text-xs">
              Urgent
            </Badge>
          )}
          {tender.documentsCount < tender.requiredDocuments.length && tender.status !== "Awarded" && tender.status !== "Lost" && tender.status !== "Archived" && tender.status !== "Trashed" && (
            <Badge variant="outline" className="text-xs border-amber-500 text-amber-700 dark:text-amber-400">
              Action Needed
            </Badge>
          )}
        </div>
      </TableCell>
      <TableCell>
        <div>
          <p className="text-sm">{tender.procuringEntity}</p>
          <p className="text-xs text-muted-foreground">{tender.sector}</p>
        </div>
      </TableCell>
      <TableCell>
        <div>
          <p className="text-sm">
            {new Date(tender.submissionDeadline).toLocaleDateString()}
          </p>
          <p className="text-xs text-primary flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {tender.daysLeft} days
          </p>
        </div>
      </TableCell>
      <TableCell>
        <p className="font-medium">
          {tender.estimatedValue.toLocaleString()} {tender.currency}
        </p>
      </TableCell>
      <TableCell>
        <Badge variant="outline">—</Badge>
      </TableCell>
      <TableCell>
        <p className="text-sm">
          {tender.documentsCount} / {tender.requiredDocuments.length}
        </p>
      </TableCell>
      <TableCell>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onView(tender.id)}>
              <Eye className="h-4 w-4 mr-2" />
              View
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onEdit(tender.id)}>
              <Edit className="h-4 w-4 mr-2" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => onComplete(tender.id)}>
              <CheckCircle className="h-4 w-4 mr-2" />
              Complete
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            {tender.status === "Trashed" && onRestore ? (
              <DropdownMenuItem onClick={() => onRestore(tender.id)}>
                <RotateCcw className="h-4 w-4 mr-2" />
                Restore
              </DropdownMenuItem>
            ) : (
              <DropdownMenuItem
                onClick={() => onDelete(tender.id)}
                className="text-destructive"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
    </TableRow>
  )
}

