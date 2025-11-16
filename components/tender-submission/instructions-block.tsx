import { Card } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Info } from "lucide-react";
import type { SubmissionMethod } from "./submission-method-selector";

interface InstructionsBlockProps {
  method: SubmissionMethod;
}

export const InstructionsBlock = ({ method }: InstructionsBlockProps) => {
  const instructions = {
    online: {
      title: "Online Portal Submission Instructions",
      steps: [
        "Log in to the procurement portal using your registered credentials",
        "Navigate to 'Active Tenders' and select this tender",
        "Upload all required documents in the specified formats (PDF, DOCX)",
        "Verify all document checksums and file sizes",
        "Complete the online submission form with accurate company details",
        "Review the submission summary before final confirmation",
        "Take a screenshot of the submission confirmation page",
        "Save the submission reference number for your records"
      ],
      formats: "Accepted formats: PDF (max 10MB), DOCX (max 5MB)",
      deadline: "Submissions must be completed before the deadline. Late submissions will be automatically rejected."
    },
    email: {
      title: "Email Submission Instructions",
      steps: [
        "Compile all required documents in a single ZIP file",
        "Name the ZIP file: TENDER-[NUMBER]-[YOUR-COMPANY-NAME].zip",
        "Compose email with subject: 'Tender Submission - [Tender Number] - [Your Company]'",
        "Attach the ZIP file and all individual PDFs as backup",
        "Include your company registration details in the email body",
        "Send to the official procurement email address",
        "Request a read receipt and delivery confirmation",
        "Save the sent email confirmation and any auto-replies"
      ],
      formats: "Email to: procurement@example.gov | Max attachment: 25MB total",
      deadline: "Email must be received before the deadline timestamp. Server time applies."
    },
    physical: {
      title: "Physical Delivery Instructions",
      steps: [
        "Print all documents on A4 paper, single-sided recommended",
        "Organize documents in order: Cover letter, Technical docs, Financial docs",
        "Place in a sealed envelope with tender number clearly marked",
        "Label envelope: 'TENDER [NUMBER] - DO NOT OPEN BEFORE [DEADLINE]'",
        "Include a completed submission form on top of the envelope",
        "Deliver to the reception desk during office hours (9 AM - 4 PM)",
        "Obtain a stamped receipt with date, time, and receiver's signature",
        "Keep a copy of the receipt and take a photo of the sealed package"
      ],
      formats: "Address: Procurement Office, Building A, 123 Government Street",
      deadline: "Must be received at the office before the deadline. Courier timestamp not valid."
    }
  };

  const content = instructions[method];

  return (
    <Card className="p-0 mt-8 border-none bg-transparent shadow-none">
      <h3 className="text-lg font-semibold mb-0 text-foreground">{content.title}</h3>
      
      <Alert className="mb-4 border-primary/20 bg-primary/5">
        <Info className="h-4 w-4 text-primary" />
        <AlertDescription className="text-foreground">
          Follow these instructions carefully to ensure your submission is valid and complete.
        </AlertDescription>
      </Alert>

      <div className="space-y-4">
        <div>
          <h4 className="font-medium mb-2 text-foreground">Step-by-Step Process:</h4>
          <ol className="space-y-2">
            {content.steps.map((step, index) => (
              <li key={index} className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-medium">
                  {index + 1}
                </span>
                <span className="text-sm text-foreground pt-0.5">{step}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="pt-4 border-t border-border">
          <p className="text-sm font-medium text-foreground mb-1">Format Requirements:</p>
          <p className="text-sm text-muted-foreground">{content.formats}</p>
        </div>

        <Alert className="border-warning/20 bg-warning/5">
          <AlertDescription className="text-sm font-medium text-foreground">
            ⚠️ {content.deadline}
          </AlertDescription>
        </Alert>
      </div>
    </Card>
  );
};
