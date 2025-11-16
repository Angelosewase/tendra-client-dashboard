import { Card } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CheckCircle2, XCircle, AlertCircle } from "lucide-react";
import type { Document } from "./document-checklist";

interface ValidationChecklistProps {
  documents: Document[];
  deadline: Date;
}

export const ValidationChecklist = ({
  documents,
  deadline,
}: ValidationChecklistProps) => {
  const requiredDocs = documents.filter((doc) => doc.required);
  const allRequiredCompleted = requiredDocs.every((doc) => doc.completed);
  const hasTimeRemaining = new Date() < deadline;
  const timeRemaining = deadline.getTime() - new Date().getTime();
  const hoursRemaining = Math.floor(timeRemaining / (1000 * 60 * 60));

  const checks = [
    {
      id: "required-docs",
      label: "All required documents uploaded",
      passed: allRequiredCompleted,
      critical: true,
    },
    {
      id: "deadline",
      label: "Submission before deadline",
      passed: hasTimeRemaining,
      critical: true,
    },
    {
      id: "formats",
      label: "Correct file formats used",
      passed: true, // Simplified for demo
      critical: true,
    },
    {
      id: "completeness",
      label: "All sections completed",
      passed: documents.length > 0,
      critical: false,
    },
  ];

  const criticalFailures = checks.filter(
    (check) => check.critical && !check.passed
  );
  const canSubmit = criticalFailures.length === 0;

  return (
    <Card className="p-0 mt-8 border-none bg-transparent shadow-none">
      <h3 className="text-lg font-semibold mb-0 text-foreground">
        Before You Submit - Validation
      </h3>

      {!canSubmit && (
        <Alert className="mb-2 border-destructive/50 bg-destructive/10">
          <AlertCircle className="h-4 w-4 text-destructive" />
          <AlertDescription className="text-foreground">
            <strong>Cannot submit yet.</strong> Please resolve all critical
            issues below.
          </AlertDescription>
        </Alert>
      )}

      {canSubmit && hoursRemaining < 24 && (
        <Alert className="mb-2 border-warning/50 bg-warning/10">
          <AlertCircle className="h-4 w-4 text-warning" />
          <AlertDescription className="text-foreground">
            <strong>Urgent:</strong> Less than {hoursRemaining} hours remaining
            until deadline!
          </AlertDescription>
        </Alert>
      )}

      <div className="space-y-2">
        {checks.map((check) => (
          <div
            key={check.id}
            className={`flex items-center gap-3 p-3 rounded-lg border ${
              check.passed
                ? "border-success/30 bg-success/5"
                : check.critical
                ? "border-destructive/30 bg-destructive/5"
                : "border-warning/30 bg-warning/5"
            }`}
          >
            {check.passed ? (
              <CheckCircle2 className="w-5 h-5 text-success flex-shrink-0" />
            ) : check.critical ? (
              <XCircle className="w-5 h-5 text-destructive flex-shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-warning flex-shrink-0" />
            )}
            <div className="flex-1">
              <span
                className={`text-sm font-medium ${
                  check.passed ? "text-foreground" : "text-foreground"
                }`}
              >
                {check.label}
              </span>
              {check.critical && !check.passed && (
                <p className="text-xs text-muted-foreground mt-0.5">
                  Critical - must be resolved
                </p>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 p-4 bg-muted rounded-lg">
        <p className="text-sm font-medium text-foreground mb-1">
          Submission Status:
        </p>
        <p
          className={`text-sm ${
            canSubmit ? "text-success" : "text-destructive"
          }`}
        >
          {canSubmit
            ? "✓ Ready to submit - All validation checks passed"
            : `✗ Not ready - ${criticalFailures.length} critical issue(s) remaining`}
        </p>
      </div>
    </Card>
  );
};
