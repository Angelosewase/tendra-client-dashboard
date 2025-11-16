import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Mail, Phone, MapPin, Globe, Copy } from "lucide-react";
import { toast } from "react-toastify";

export const ContactBlock = () => {
  const contacts = [
    { icon: Mail, label: "Email", value: "procurement@example.gov", copyable: true },
    { icon: Phone, label: "Phone", value: "+1 (555) 123-4567", copyable: true },
    { icon: MapPin, label: "Address", value: "123 Government Street, Building A, City", copyable: false },
    { icon: Globe, label: "Portal", value: "https://procurement.example.gov", copyable: true }
  ];

  const handleCopy = (value: string, label: string) => {
    navigator.clipboard.writeText(value);
    toast.success(`${label} copied to clipboard`);
  };

  return (
    <Card className="p-0  px-4 mt-8 border-none border-l-2 rounded-none bg-transparent shadow-none ">
      <h3 className="text-lg font-semibold text-foreground">Procurement Office Contacts</h3>
      <p className="text-sm text-muted-foreground mb-4">
        For clarifications or submission issues, contact the procurement office directly
      </p>

      <div className="space-y-3">
        {contacts.map((contact) => {
          const Icon = contact.icon;
          return (
            <div
              key={contact.label}
              className="flex items-start gap-3 p-3 bg-muted rounded-lg"
            >
              <Icon className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <p className="text-xs text-muted-foreground mb-0.5">{contact.label}</p>
                <p className="text-sm font-medium text-foreground break-all">
                  {contact.value}
                </p>
              </div>
              {contact.copyable && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleCopy(contact.value, contact.label)}
                  className="flex-shrink-0"
                >
                  <Copy className="w-4 h-4" />
                </Button>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-4 p-3 bg-primary/5 border border-primary/20 rounded-lg">
        <p className="text-xs text-foreground">
          <strong>Office Hours:</strong> Monday - Friday, 9:00 AM - 4:00 PM
        </p>
        <p className="text-xs text-muted-foreground mt-1">
          Contact within office hours for fastest response
        </p>
      </div>
    </Card>
  );
};
