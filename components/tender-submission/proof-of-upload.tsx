import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Upload, FileText, X } from "lucide-react";
import { useState } from "react";

interface ProofFile {
  id: string;
  name: string;
  size: number;
  uploadedAt: string;
}

interface ProofUploadProps {
  submissionMethod: string;
}

export const ProofUpload = ({ submissionMethod }: ProofUploadProps) => {
  const [proofFiles, setProofFiles] = useState<ProofFile[]>([]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newFiles: ProofFile[] = Array.from(files).map((file) => ({
      id: Math.random().toString(36).substr(2, 9),
      name: file.name,
      size: file.size,
      uploadedAt: new Date().toLocaleString()
    }));

    setProofFiles([...proofFiles, ...newFiles]);
  };

  const removeFile = (id: string) => {
    setProofFiles(proofFiles.filter(file => file.id !== id));
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const getProofGuidance = () => {
    switch (submissionMethod) {
      case "online":
        return "Upload screenshot of submission confirmation page, including reference number and timestamp";
      case "email":
        return "Upload screenshot of sent email with delivery confirmation and timestamp";
      case "physical":
        return "Upload photos of sealed package and stamped delivery receipt";
      default:
        return "Upload proof of submission";
    }
  };

  return (
    <Card className="p-0 mt-8 border-none bg-transparent  shadow-none">
      <h3 className="text-lg font-semibold text-foreground">Submission Proof Upload</h3>
      <p className="text-sm text-muted-foreground">{getProofGuidance()}</p>

      <div className="space-y-2 w-full flex items-center justify-center">
        <div className="border-2 border-dashed border-border rounded-lg p-6 text-center hover:border-primary/50 transition-colors w-full  flex flex-col items-center justify-center ">
          <Label htmlFor="proof-upload" className="cursor-pointer">
            <div className="flex flex-col items-center gap-2">
              <Upload className="w-8 h-8 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium text-foreground">Click to upload proof files</p>
                <p className="text-xs text-muted-foreground mt-1">
                  PNG, JPG, PDF up to 10MB each
                </p>
              </div>
            </div>
          </Label>
          <Input
            id="proof-upload"
            type="file"
            className="hidden"
            accept=".png,.jpg,.jpeg,.pdf"
            multiple
            onChange={handleFileSelect}
          />
        </div>

        {proofFiles.length > 0 && (
          <div className="space-y-2">
            <Label className="text-sm font-medium">Uploaded Files ({proofFiles.length})</Label>
            {proofFiles.map((file) => (
              <div
                key={file.id}
                className="flex items-center justify-between p-3 bg-muted rounded-lg"
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <FileText className="w-4 h-4 text-primary flex-shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-foreground truncate">{file.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatFileSize(file.size)} • {file.uploadedAt}
                    </p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeFile(file.id)}
                  className="flex-shrink-0"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
};
