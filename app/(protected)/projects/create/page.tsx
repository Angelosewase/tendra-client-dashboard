"use client";

import { useState, useEffect, useRef } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { TenderRegistrationForm } from "@/components/project-registration/project-registration-form";
import { AIAnalysis } from "@/components/project-registration/ai-analysis";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Upload,
  FileText,
  Loader2,
  Sparkles,
  Settings,
  FileCheck,
  CheckCircle2,
  ArrowRight,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

type RegistrationMode = "select" | "upload" | "manual";

function RegistrationPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const modeParam = searchParams.get("mode") as RegistrationMode | null;
  const expandedCardParam = searchParams.get("expanded");
  
  // Initialize state from URL params
  const [mode, setMode] = useState<RegistrationMode>(() => {
    if (modeParam && ["select", "upload", "manual"].includes(modeParam)) {
      return modeParam;
    }
    return "select";
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [expandedCard, setExpandedCard] = useState<string | null>(() => {
    return expandedCardParam || "ai";
  });

  // Update URL when mode changes (but not on initial mount to avoid conflicts)
  const isInitialMount = useRef(true);
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }
    
    const params = new URLSearchParams();
    if (mode !== "select") {
      params.set("mode", mode);
    }
    const newUrl = params.toString() ? `${pathname}?${params.toString()}` : pathname;
    router.replace(newUrl, { scroll: false });
  }, [mode, router, pathname]);

  if (mode === "select") {
    return (
      <div className="min-h-screen">
        <div className="max-w-5xl mx-auto px-6 py-8">
          <div className="mb-6">
            <h1 className="text-xl font-semibold mb-2">Register New Project</h1>
            <p className="text-sm text-muted-foreground">
              Choose how you'd like to register your project
            </p>
          </div>

          <div className="space-y-8">
            {/* AI Upload Option */}
            <div
              className={cn(
                "w-full relative group rounded-xl border border-border/50 overflow-hidden transition-all duration-300 shadow",
                "hover:border-foreground/30 hover:shadow-md hover:shadow-black/5 bg-card cursor-pointer",
                expandedCard === "ai" && "border-foreground/30"
              )}
              onClick={() => setExpandedCard(expandedCard === "ai" ? null : "ai")}
            >
              <div className="p-4 space-y-3">
                <div className="flex items-start gap-3">
                  <div className={cn(
                    "flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center transition-all duration-300",
                    "bg-muted/50 group-hover:bg-muted"
                  )}>
                    <Sparkles className="h-5 w-5 text-foreground/70" />
                  </div>
                  <div className="flex-1 text-left min-w-0">
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="font-semibold text-sm text-foreground group-hover:text-foreground/90 transition-colors">
                        AI-Assisted Upload
                      </div>
                      <ChevronRight className={cn(
                        "h-4 w-4 text-muted-foreground transition-all duration-300 flex-shrink-0",
                        expandedCard === "ai" ? "rotate-90" : ""
                      )} />
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Upload a document and let AI extract all the
                      information automatically
                    </p>
                  </div>
                </div>
                
                {/* Expanded content */}
                <div className={cn(
                  "overflow-hidden transition-all duration-300 ease-in-out space-y-3",
                  expandedCard === "ai" ? "max-h-[600px] opacity-100" : "max-h-0 opacity-0"
                )}>
                  <div className="pt-2 border-t border-border/50">
                    <div className="flex items-center gap-2 mb-3">
                      <Badge
                        variant="secondary"
                        className="bg-primary/10 text-primary"
                      >
                        AI Active
                      </Badge>
                    </div>
                    
                    <ul className="space-y-2 text-sm text-muted-foreground mb-4">
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                        <span>Automatically extract tender details</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                        <span>Fill in all form fields from document</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                        <span>Review and edit before submission</span>
                      </li>
                    </ul>

                    <div className="pt-4 border-t space-y-4">
                      <div className="p-4 bg-primary/5 rounded-lg border border-primary/20">
                        <div className="flex items-center gap-2 mb-2">
                          <Sparkles className="h-5 w-5 text-primary" />
                          <p className="text-sm font-medium text-foreground">
                            AI Component Rendered
                          </p>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          The AI analysis component has been successfully
                          loaded and is ready to process your document.
                        </p>
                      </div>
                      <Button
                        onClick={(e) => {
                          e.stopPropagation();
                          setMode("upload");
                        }}
                        className="w-full"
                      >
                        Continue to Upload
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute inset-0 bg-gradient-to-r from-foreground/0 via-foreground/0 to-foreground/3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            </div>

            {/* Manual Entry Option */}
            <div
              className={cn(
                "w-full relative group rounded-xl border border-border/50 overflow-hidden transition-all duration-300 shadow",
                "hover:border-foreground/30 hover:shadow-md hover:shadow-black/5 bg-card cursor-pointer",
                expandedCard === "manual" && "border-foreground/30"
              )}
              onClick={() => setExpandedCard(expandedCard === "manual" ? null : "manual")}
            >
              <div className="p-4 space-y-3">
                <div className="flex items-start gap-3">
                  <div className={cn(
                    "flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center transition-all duration-300",
                    "bg-muted/50 group-hover:bg-muted"
                  )}>
                    <FileText className="h-5 w-5 text-foreground/70" />
                  </div>
                  <div className="flex-1 text-left min-w-0">
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="font-semibold text-sm text-foreground group-hover:text-foreground/90 transition-colors">
                        Manual Entry
                      </div>
                      <ChevronRight className={cn(
                        "h-4 w-4 text-muted-foreground transition-all duration-300 flex-shrink-0",
                        expandedCard === "manual" ? "rotate-90" : ""
                      )} />
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Fill out the registration form step by step
                      manually
                    </p>
                  </div>
                </div>
                
                {/* Expanded content */}
                <div className={cn(
                  "overflow-hidden transition-all duration-300 ease-in-out space-y-3",
                  expandedCard === "manual" ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0"
                )}>
                  <div className="pt-2 border-t border-border/50">
                    <div className="flex items-center gap-2 mb-3">
                      <Badge variant="secondary">Manual Mode</Badge>
                    </div>
                    
                    <ul className="space-y-2 text-sm text-muted-foreground mb-4">
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                        <span>Complete multi-step form</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                        <span>Full control over all fields</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                        <span>Save as draft anytime</span>
                      </li>
                    </ul>

                    <div className="pt-4 border-t space-y-4">
                      <div className="p-4 bg-muted rounded-lg">
                        <p className="text-sm font-medium text-foreground mb-2">
                          Multi-step Registration Form
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Navigate through 6 comprehensive steps to
                          register your project with full control over
                          each field.
                        </p>
                      </div>
                      <Button
                        onClick={(e) => {
                          e.stopPropagation();
                          setMode("manual");
                        }}
                        variant="outline"
                        className="w-full"
                      >
                        Start Manual Entry
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute inset-0 bg-gradient-to-r from-foreground/0 via-foreground/0 to-foreground/3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (mode === "upload") {
    return (
      <>
        <AIAnalysis />
      </>
    );
  }

  return (
    <>
      <TenderRegistrationForm />
    </>
  );
}

export default RegistrationPage;
