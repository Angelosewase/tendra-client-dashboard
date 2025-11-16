import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { FileText, CheckCircle2, Clock } from "lucide-react";

export interface Document {
  id: string;
  name: string;
  required: boolean;
  completed: boolean;
  lastUpdated?: string;
}

interface DocumentChecklistProps {
  documents: Document[];
  onToggle: (id: string) => void;
}

export const DocumentChecklist = ({ documents, onToggle }: DocumentChecklistProps) => {
  const completedCount = documents.filter(doc => doc.completed).length;
  const requiredCount = documents.filter(doc => doc.required).length;
  const requiredCompleted = documents.filter(doc => doc.required && doc.completed).length;

  return (
    <Card className="p-0 mt-8 border-none bg-transparent shadow-none">
      <div className="flex items-center justify-between ">
        <h3 className="text-lg font-semibold text-foreground">Required Documents</h3>
        <Badge variant={requiredCompleted === requiredCount ? "default" : "secondary"} className="bg-success text-success-foreground">
          {requiredCompleted} / {requiredCount} Required
        </Badge>
      </div>

      <div className="mb-4 p-3 bg-muted rounded-lg">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Overall Progress</span>
          <span className="font-medium text-foreground">{completedCount} / {documents.length} Complete</span>
        </div>
        <div className="mt-2 h-2 bg-background rounded-full overflow-hidden">
          <div 
            className="h-full bg-success transition-all duration-300"
            style={{ width: `${(completedCount / documents.length) * 100}%` }}
          />
        </div>
      </div>

      <div className="space-y-3">
        {documents.map((doc) => (
          <div
            key={doc.id}
            className={`flex items-start gap-3 p-3 rounded-lg border-2 transition-all ${
              doc.completed 
                ? "border-success/30 bg-success/5" 
                : doc.required 
                ? "border-border bg-card" 
                : "border-border/50 bg-muted/30"
            }`}
          >
            <Checkbox
              id={doc.id}
              checked={doc.completed}
              onCheckedChange={() => onToggle(doc.id)}
              className="mt-0.5"
            />
            <div className="flex-1">
              <label htmlFor={doc.id} className="cursor-pointer block">
                <div className="flex items-center gap-2 mb-1">
                  <FileText className="w-4 h-4 text-primary" />
                  <span className={`font-medium ${doc.completed ? "text-muted-foreground line-through" : "text-foreground"}`}>
                    {doc.name}
                  </span>
                  {doc.required && (
                    <Badge variant="outline" className="text-xs border-primary/30 text-primary">
                      Required
                    </Badge>
                  )}
                </div>
                {doc.lastUpdated && (
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Clock className="w-3 h-3" />
                    Last updated: {doc.lastUpdated}
                  </div>
                )}
              </label>
            </div>
            {doc.completed && (
              <CheckCircle2 className="w-5 h-5 text-success flex-shrink-0" />
            )}
          </div>
        ))}
      </div>
    </Card>
  );
};
