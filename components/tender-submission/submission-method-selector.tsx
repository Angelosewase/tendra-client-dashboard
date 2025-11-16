import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Monitor, Mail, Package } from "lucide-react";

export type SubmissionMethod = "online" | "email" | "physical";

interface SubmissionMethodSelectorProps {
  value: SubmissionMethod;
  onChange: (value: SubmissionMethod) => void;
}

export const SubmissionMethodSelector = ({ value, onChange }: SubmissionMethodSelectorProps) => {
  const methods = [
    {
      value: "online" as SubmissionMethod,
      label: "Online Portal",
      icon: Monitor,
      description: "Submit directly through the procurement portal"
    },
    {
      value: "email" as SubmissionMethod,
      label: "Email Submission",
      icon: Mail,
      description: "Send documents via email to procurement office"
    },
    {
      value: "physical" as SubmissionMethod,
      label: "Physical Delivery",
      icon: Package,
      description: "Hand deliver or courier documents"
    }
  ];

  return (
    <Card className="p-0 mt-8 border-none bg-transparent shadow-none">
      <h3 className="text-lg font-semibold text-foreground">Select Submission Method</h3>
      <RadioGroup value={value} onValueChange={onChange}>
        <div className="grid gap-2 ">
          {methods.map((method) => {
            const Icon = method.icon;
            return (
              <Label
                key={method.value}
                htmlFor={method.value}
                className={`flex items-start gap-4 p-4 border-2 rounded-lg cursor-pointer transition-all ${
                  value === method.value
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/50"
                }`}
              >
                <RadioGroupItem value={method.value} id={method.value} className="mt-1" />
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Icon className="w-5 h-5 text-primary" />
                    <span className="font-medium text-foreground">{method.label}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">{method.description}</p>
                </div>
              </Label>
            );
          })}
        </div>
      </RadioGroup>
    </Card>
  );
};
