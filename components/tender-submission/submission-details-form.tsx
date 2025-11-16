"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Plus } from "lucide-react";

interface SubmissionDetailsFormProps {
  submissionMethod: string;
}

export const SubmissionDetailsForm = ({ submissionMethod }: SubmissionDetailsFormProps) => {
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <Card className="p-0 mt-8 border-none bg-transparent shadow-none">
      <div className=" flex flex-col items-center justify-center text-center space-y-4 ">
        <div className="space-y-2">
          <h3 className="text-lg font-semibold text-foreground">Submission Details</h3>
          <p className="text-sm text-muted-foreground">
            Record additional information about your submission
          </p>
        </div>
        
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              Record Additional Information
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Submission Details</DialogTitle>
              <DialogDescription>
                Enter the details of your submission for record keeping
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="submission-date">Submission Date *</Label>
                  <Input 
                    id="submission-date" 
                    type="date" 
                    required
                    className="bg-background"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="submission-time">Submission Time *</Label>
                  <Input 
                    id="submission-time" 
                    type="time" 
                    required
                    className="bg-background"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="reference-number">
                  Reference Number
                  {submissionMethod === "online" && " *"}
                </Label>
                <Input 
                  id="reference-number" 
                  placeholder={
                    submissionMethod === "online" 
                      ? "Portal confirmation number"
                      : submissionMethod === "email"
                      ? "Email tracking ID (if available)"
                      : "Receipt number from delivery"
                  }
                  required={submissionMethod === "online"}
                  className="bg-background"
                />
              </div>

              {submissionMethod === "email" && (
                <div className="space-y-2">
                  <Label htmlFor="recipient-email">Recipient Email Address *</Label>
                  <Input 
                    id="recipient-email" 
                    type="email"
                    placeholder="procurement@example.gov"
                    required
                    className="bg-background"
                  />
                </div>
              )}

              {submissionMethod === "physical" && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="receiver-name">Receiver Name *</Label>
                    <Input 
                      id="receiver-name" 
                      placeholder="Name of person who received the package"
                      required
                      className="bg-background"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="delivery-method">Delivery Method *</Label>
                    <Input 
                      id="delivery-method" 
                      placeholder="e.g., Hand delivered, Courier service name"
                      required
                      className="bg-background"
                    />
                  </div>
                </>
              )}

              <div className="space-y-2">
                <Label htmlFor="contact-person">Contact Person Used *</Label>
                <Input 
                  id="contact-person" 
                  placeholder="Your name or representative's name"
                  required
                  className="bg-background"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="contact-info">Contact Information *</Label>
                <Input 
                  id="contact-info" 
                  placeholder="Email or phone used for submission"
                  required
                  className="bg-background"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="additional-notes">Additional Notes</Label>
                <Textarea 
                  id="additional-notes" 
                  placeholder="Any additional details about the submission (optional)"
                  rows={3}
                  className="bg-background resize-none"
                />
              </div>
            </div>

            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button onClick={() => setDialogOpen(false)}>
                Save Details
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </Card>
  );
};
