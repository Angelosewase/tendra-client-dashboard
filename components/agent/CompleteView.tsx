import React from "react";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Download, Copy } from "lucide-react";
import { AIAction, AnalysisType } from "./types";
import { MarkdownRenderer } from "./MarkdownRenderer";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

interface CompleteViewProps {
  action: AIAction;
  analysisType?: AnalysisType;
  onNewAnalysis: () => void;
  markdownContent?: string;
  documentName?: string;
}

const getSampleMarkdown = (actionId: string, analysisType?: AnalysisType): string => {
  if (actionId === "find-insights") {
    return `# Document Insights Analysis

## Executive Summary

This analysis provides comprehensive insights extracted from the document, focusing on key patterns, requirements, and opportunities.

## Key Findings

### Budget Analysis
- **Estimated Budget Range**: $500,000 - $750,000
- **Payment Terms**: 30% upfront, 70% upon completion
- **Budget Allocation**:
  - Personnel: 60%
  - Equipment: 25%
  - Materials: 15%

### Timeline Insights
- **Project Duration**: 12-18 months
- **Critical Milestones**:
  1. Phase 1 Completion: Month 6
  2. Phase 2 Completion: Month 12
  3. Final Delivery: Month 18
- **Deadline Risk**: Medium - Adequate time buffer identified

### Risk Assessment
- **High Priority Risks**:
  - Resource availability during peak periods
  - Regulatory compliance requirements
  - Supply chain dependencies

- **Mitigation Strategies**:
  - Early engagement with key suppliers
  - Compliance review checklist
  - Contingency planning for resource gaps

### Requirements Analysis
- **Mandatory Requirements**: 15 identified
- **Desirable Requirements**: 8 identified
- **Compliance Score**: 92%

## Recommendations

1. **Budget Optimization**: Consider phased approach to manage cash flow
2. **Timeline Management**: Build in 2-month buffer for unexpected delays
3. **Risk Mitigation**: Establish early warning system for key dependencies

## Next Steps

- Review detailed requirements checklist
- Prepare compliance documentation
- Initiate stakeholder engagement process
`;
  }

  if (actionId === "analyze-document") {
    const typeSpecificContent: Record<string, string> = {
      comprehensive: `# Comprehensive Document Analysis

## Document Overview

This comprehensive analysis covers all aspects of the document including eligibility, technical requirements, financial aspects, and compliance.

## Eligibility Criteria

### Primary Requirements
- **Business Registration**: Valid for minimum 3 years
- **Financial Standing**: Minimum annual turnover of $1M
- **Industry Experience**: 5+ years in relevant sector

### Qualification Checklist
- ✅ Business registration verified
- ✅ Financial statements available
- ✅ Relevant project portfolio
- ⚠️ Industry certifications pending review

## Technical Requirements

### Core Specifications
1. **Technology Stack**: Modern web-based solutions
2. **Performance Standards**: 99.9% uptime requirement
3. **Security Compliance**: ISO 27001 or equivalent

### Deliverables
- System architecture documentation
- User interface mockups
- Technical implementation plan
- Testing and quality assurance reports

## Financial Analysis

### Budget Breakdown
| Category | Amount | Percentage |
|----------|--------|------------|
| Development | $400,000 | 53% |
| Infrastructure | $150,000 | 20% |
| Support & Maintenance | $100,000 | 13% |
| Contingency | $100,000 | 14% |
| **Total** | **$750,000** | **100%** |

### Payment Schedule
- 30% upon contract signing
- 40% at project midpoint
- 30% upon final delivery

## Compliance Requirements

### Regulatory Standards
- Data protection compliance (GDPR/CCPA)
- Accessibility standards (WCAG 2.1 AA)
- Industry-specific regulations

### Documentation Required
- Compliance certificates
- Security audit reports
- Quality assurance documentation

## Gap Analysis

### Strengths
- Strong technical capabilities
- Proven track record in similar projects
- Comprehensive team expertise

### Areas for Improvement
- Additional compliance certifications needed
- Enhanced risk management documentation
- Expanded reference portfolio

## Recommendations

1. **Immediate Actions**:
   - Obtain missing certifications
   - Prepare detailed technical documentation
   - Strengthen compliance documentation

2. **Strategic Considerations**:
   - Highlight unique value propositions
   - Emphasize innovation and efficiency
   - Showcase relevant case studies

## Conclusion

The document presents a comprehensive opportunity with clear requirements and evaluation criteria. With proper preparation and documentation, this represents a strong fit for our capabilities.
`,
      quick: `# Quick Document Summary

## Key Points

- **Document Type**: Tender/RFP
- **Deadline**: 45 days from publication
- **Budget**: $500,000 - $750,000

## Main Requirements

1. Business registration (3+ years)
2. Financial standing verification
3. Technical expertise demonstration
4. Compliance documentation

## Next Steps

- Review full document for detailed requirements
- Prepare initial response outline
- Gather necessary documentation
`,
      eligibility: `# Eligibility Analysis

## Eligibility Criteria

### Mandatory Requirements
- ✅ Business registration (3+ years)
- ✅ Minimum annual turnover: $1M
- ✅ Industry experience: 5+ years

### Qualification Status
**Overall Eligibility**: ✅ Qualified

### Required Documentation
- Business registration certificate
- Financial statements (last 3 years)
- Industry certifications
- Project portfolio

## Recommendations

All mandatory eligibility criteria are met. Proceed with full proposal preparation.
`,
      technical: `# Technical Requirements Analysis

## Technical Specifications

### System Requirements
- **Platform**: Web-based solution
- **Architecture**: Cloud-native, scalable
- **Performance**: 99.9% uptime SLA

### Deliverables
1. System architecture documentation
2. Technical implementation plan
3. Testing and QA reports
4. Deployment documentation

## Technical Assessment

### Our Capabilities
- ✅ Modern technology stack
- ✅ Scalable architecture experience
- ✅ Performance optimization expertise
- ✅ Security best practices

## Technical Recommendations

- Emphasize cloud-native architecture
- Highlight scalability features
- Showcase performance optimization
`,
      financial: `# Financial Analysis

## Budget Overview

**Total Budget**: $750,000

### Cost Breakdown
- Development: $400,000 (53%)
- Infrastructure: $150,000 (20%)
- Support: $100,000 (13%)
- Contingency: $100,000 (14%)

## Payment Terms

- 30% upfront payment
- 40% at project midpoint
- 30% upon final delivery

## Financial Viability

✅ Budget aligns with project scope
✅ Payment terms are acceptable
✅ Contingency buffer is adequate
`,
      compliance: `# Compliance Analysis

## Regulatory Requirements

### Standards & Certifications
- Data protection (GDPR/CCPA)
- Accessibility (WCAG 2.1 AA)
- Industry-specific regulations

### Required Documentation
- Compliance certificates
- Security audit reports
- Quality assurance documentation

## Compliance Status

✅ Data protection compliance
✅ Accessibility standards
⚠️ Industry certifications (in progress)

## Recommendations

- Complete pending certifications
- Prepare compliance documentation package
- Schedule security audit if required
`,
    };

    return typeSpecificContent[analysisType?.id || "comprehensive"] || typeSpecificContent.comprehensive;
  }

  return `# Analysis Results

## Summary

Analysis completed successfully. Review the detailed findings below.

## Key Points

- Analysis type: ${analysisType?.label || "Standard"}
- Status: Complete
- Ready for review

## Next Steps

1. Review detailed findings
2. Prepare response documentation
3. Submit proposal
`;
};

export function CompleteView({
  action,
  analysisType,
  onNewAnalysis,
  markdownContent,
  documentName,
}: CompleteViewProps) {
  const content = markdownContent || getSampleMarkdown(action.id, analysisType);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      // You could add a toast notification here
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([content], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${documentName || "analysis"}-results.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-4 pb-4">
        <div className="flex items-center gap-3">


        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopy}
            className="h-8"
          >
            <Copy className="h-4 w-4 mr-2" />
            Copy
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleDownload}
            className="h-8"
          >
            <Download className="h-4 w-4 mr-2" />
            Download
          </Button>
        </div>
      </div>

      {/* Results Content */}
      <ScrollArea className="flex-1 pr-4 max-w-4xl mx-auto ">
        <div className="pb-6">
          <MarkdownRenderer content={content} />
        </div>
      </ScrollArea>
    </div>
  );
}

