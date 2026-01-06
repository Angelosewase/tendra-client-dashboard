import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  businesses: defineTable({
    userId: v.string(), // Store the user ID from existing auth system
    name: v.optional(v.string()),
    businessName: v.optional(v.string()),
    tradingName: v.optional(v.string()),
    registrationNumber: v.optional(v.string()),
    registrationDate: v.optional(v.string()),
    businessType: v.optional(v.string()),
    industry: v.optional(v.string()),
    description: v.optional(v.string()),
    addressLine1: v.optional(v.string()),
    addressLine2: v.optional(v.string()),
    city: v.optional(v.string()),
    region: v.optional(v.string()),
    postalCode: v.optional(v.string()),
    country: v.optional(v.string()),
    email: v.optional(v.string()),
    phoneNumber: v.optional(v.string()),
    website: v.optional(v.string()),
    ownershipType: v.optional(v.string()),
    numberOfEmployees: v.optional(v.string()),
    directors: v.optional(
      v.array(
        v.object({
          name: v.string(),
          position: v.optional(v.string()),
          idNumber: v.optional(v.string()),
          nationality: v.optional(v.string()),
        })
      )
    ),
    shareholders: v.optional(
      v.array(
        v.object({
          name: v.string(),
          percentage: v.optional(v.string()),
        })
      )
    ),
    taxIdentificationNumber: v.optional(v.string()),
    businessLicenseNumber: v.optional(v.string()),
    businessLicenseExpiry: v.optional(v.string()),
    bankingInfo: v.optional(
      v.object({
        bankName: v.optional(v.string()),
        accountName: v.optional(v.string()),
        accountNumber: v.optional(v.string()),
        branch: v.optional(v.string()),
        swiftCode: v.optional(v.string()),
      })
    ),
    annualTurnover: v.optional(v.string()),
    yearsInOperation: v.optional(v.string()),
    mainClients: v.optional(v.string()),
    coreCompetencies: v.optional(v.string()),
    verificationStatus: v.optional(v.string()),
  }).index("by_userId", ["userId"]),

  tenders: defineTable({
    businessId: v.id("businesses"), // Link to business
    userId: v.string(), // Store user ID for quick access
    // Basic Information
    tenderTitle: v.optional(v.string()),
    referenceCode: v.optional(v.string()),
    displayCode: v.optional(v.string()), // TND-XXXX format for user display
    description: v.optional(v.string()),
    category: v.optional(v.string()),
    procuringEntity: v.optional(v.string()),
    country: v.optional(v.string()),
    region: v.optional(v.string()),
    tenderType: v.optional(v.string()),
    // Timeline
    publishedDate: v.optional(v.number()), // Store as timestamp
    clarificationDeadline: v.optional(v.number()),
    submissionDeadline: v.optional(v.number()),
    openingDate: v.optional(v.number()),
    evaluationDate: v.optional(v.number()),
    awardDate: v.optional(v.number()),
    // Financials
    currency: v.optional(v.string()),
    estimatedValue: v.optional(v.number()),
    bidSecurityRequired: v.optional(v.boolean()),
    bidSecurityAmount: v.optional(v.number()),
    paymentTerms: v.optional(v.string()),
    fundingSource: v.optional(v.string()),
    // Requirements
    eligibilityCriteria: v.optional(v.array(v.string())),
    requiredDocuments: v.optional(
      v.array(
        v.object({
          name: v.string(),
          required: v.optional(v.boolean()),
        })
      )
    ),
    technicalRequirements: v.optional(v.array(v.string())),
    submissionFormat: v.optional(v.string()),
    submissionInstructions: v.optional(v.string()),
    // Status & Tracking
    status: v.optional(v.string()),
    nextStep: v.optional(v.string()),
    internalNotes: v.optional(v.string()),
    // Outcome & Insights
    outcome: v.optional(v.string()), // e.g., "Won", "Lost", "Cancelled", "Pending"
    outcomeDate: v.optional(v.number()), // Store as timestamp
    lossReason: v.optional(v.string()), // Reason for loss if outcome is "Lost"
    outcomeComments: v.optional(v.string()),
    outcomeInsights: v.optional(v.string()),
  })
    .index("by_businessId", ["businessId"])
    .index("by_userId", ["userId"])
    .index("by_status", ["status"])
    .index("by_displayCode", ["displayCode"]),

  // Planning module - separate schema for requirements and documents
  tenderRequirements: defineTable({
    tenderId: v.id("tenders"), // Link to tender
    userId: v.string(), // Store user ID for quick access
    title: v.string(),
    summary: v.string(),
    type: v.string(), // Technical, Financial, Legal, Administrative, Compliance
    priority: v.string(), // Critical, High, Medium, Low
    status: v.union(v.literal("Available"), v.literal("Pending")), // Available or Pending
  })
    .index("by_tenderId", ["tenderId"])
    .index("by_tenderId_and_status", ["tenderId", "status"]),

  tenderDocuments: defineTable({
    tenderId: v.id("tenders"), // Link to tender
    userId: v.string(), // Store user ID for quick access
    name: v.string(),
    type: v.string(), // Technical Proposal, Financial Proposal, Supporting Documents, etc.
    linkedRequirements: v.array(v.id("tenderRequirements")), // Link to requirements
    status: v.string(), // Not Started, Draft, In Review, Completed
    uploadDate: v.optional(v.number()), // Store as timestamp
    fileId: v.optional(v.string()), // External file ID from files API
    originalFileName: v.optional(v.string()), // Original filename from upload
    fileSize: v.optional(v.number()), // File size in bytes
    mimeType: v.optional(v.string()), // File MIME type
  })
    .index("by_tenderId", ["tenderId"])
    .index("by_tenderId_and_status", ["tenderId", "status"]),

  // Files table for general file management
  files: defineTable({
    tenderId: v.id("tenders"), // Link to tender
    businessId: v.id("businesses"), // Link to business
    userId: v.string(), // Store user ID for quick access
    name: v.string(), // Display name
    originalName: v.string(), // Original filename
    type: v.string(), // Document type: Proposal, Financials, Compliance, Supporting, Receipt, Legal, Drawings, Correspondence
    format: v.string(), // File format: pdf, xlsx, docx, zip, etc.
    sizeInBytes: v.number(), // File size in bytes
    externalFileId: v.string(), // External file ID from files API
    description: v.optional(v.string()), // File description
    tags: v.optional(v.array(v.string())), // Tags for categorization
    uploadedBy: v.string(), // User who uploaded the file
    version: v.optional(v.string()), // File version
    isTrashed: v.boolean(), // Soft delete flag
    isActive: v.boolean(), // Active status
    uploadedAt: v.number(), // Upload timestamp
  })
    .index("by_tenderId", ["tenderId"])
    .index("by_tenderId_and_isTrashed", ["tenderId", "isTrashed"])
    .index("by_businessId", ["businessId"])
    .index("by_userId", ["userId"]),

  // Execution phases for tender execution roadmap
  executionPhases: defineTable({
    tenderId: v.id("tenders"), // Link to tender
    userId: v.string(), // Store user ID for quick access
    name: v.string(), // Phase name
    description: v.optional(v.string()), // Phase description
    startAt: v.number(), // Start date as timestamp
    endAt: v.number(), // End date as timestamp
    status: v.union(
      v.literal("pending"),
      v.literal("in-progress"),
      v.literal("completed")
    ), // Phase status
    phaseType: v.optional(v.string()), // Phase type for icon/color mapping
    order: v.optional(v.number()), // Order for sorting phases
  })
    .index("by_tenderId", ["tenderId"])
    .index("by_tenderId_and_status", ["tenderId", "status"]),

  // Milestones for tender execution tracking
  milestones: defineTable({
    tenderId: v.id("tenders"), // Link to tender
    userId: v.string(), // Store user ID for quick access
    title: v.string(), // Milestone title
    dueDate: v.number(), // Due date as timestamp
    actualDate: v.optional(v.number()), // Actual completion date as timestamp
    status: v.union(
      v.literal("pending"),
      v.literal("completed"),
      v.literal("overdue"),
      v.literal("at-risk")
    ), // Milestone status
    responsible: v.string(), // Responsible person/team
    evidenceLink: v.optional(v.string()), // Link to evidence/documentation
  })
    .index("by_tenderId", ["tenderId"])
    .index("by_tenderId_and_status", ["tenderId", "status"]),

  // Tasks for tender execution task board
  tasks: defineTable({
    tenderId: v.id("tenders"), // Link to tender
    userId: v.string(), // Store user ID for quick access
    title: v.string(), // Task title
    column: v.string(), // Kanban column/status: todo, in-progress, review, done
    assignedTo: v.string(), // Assigned person/team
    priority: v.union(
      v.literal("low"),
      v.literal("medium"),
      v.literal("high"),
      v.literal("critical")
    ), // Task priority
    dueDate: v.number(), // Due date as timestamp
    notes: v.optional(v.string()), // Task notes
  })
    .index("by_tenderId", ["tenderId"])
    .index("by_tenderId_and_column", ["tenderId", "column"]),

  // Resources for tender execution resource procurement
  resources: defineTable({
    tenderId: v.id("tenders"), // Link to tender
    userId: v.string(), // Store user ID for quick access
    name: v.string(), // Resource/item name
    quantity: v.number(), // Quantity needed
    unit: v.string(), // Unit of measurement (bags, units, pieces, etc.)
    vendor: v.optional(v.string()), // Vendor/supplier name
    cost: v.optional(v.number()), // Cost amount
    currency: v.optional(v.string()), // Currency (USD, EUR, GBP, KES, etc.)
    expectedArrival: v.number(), // Expected arrival date as timestamp
    status: v.union(
      v.literal("pending"),
      v.literal("ordered"),
      v.literal("in-transit"),
      v.literal("received"),
      v.literal("delayed")
    ), // Resource status
    milestoneThreat: v.optional(v.string()), // ID of milestone this resource might threaten
  })
    .index("by_tenderId", ["tenderId"])
    .index("by_tenderId_and_status", ["tenderId", "status"]),

  // Deliverables for tender execution deliverables tracking
  deliverables: defineTable({
    tenderId: v.id("tenders"), // Link to tender
    userId: v.string(), // Store user ID for quick access
    title: v.string(), // Deliverable title
    plannedDate: v.number(), // Planned delivery date as timestamp
    deliveredDate: v.optional(v.number()), // Actual delivery date as timestamp
    status: v.union(
      v.literal("pending"),
      v.literal("delivered"),
      v.literal("overdue"),
      v.literal("at-risk")
    ), // Deliverable status
    deliveryProofLink: v.optional(v.string()), // Link to delivery proof/documentation
  })
    .index("by_tenderId", ["tenderId"])
    .index("by_tenderId_and_status", ["tenderId", "status"]),

  // Issues and Risks for tender execution tracking
  issuesRisks: defineTable({
    tenderId: v.id("tenders"), // Link to tender
    userId: v.string(), // Store user ID for quick access
    title: v.string(), // Issue/Risk title
    type: v.union(v.literal("issue"), v.literal("risk")), // Issue or Risk
    severity: v.union(
      v.literal("low"),
      v.literal("medium"),
      v.literal("high"),
      v.literal("critical")
    ), // Severity level
    owner: v.string(), // Owner/responsible person
    mitigation: v.optional(v.string()), // Mitigation strategy
    status: v.union(
      v.literal("open"),
      v.literal("mitigated"),
      v.literal("resolved"),
      v.literal("closed")
    ), // Status
    score: v.optional(v.number()), // Severity score (0-10)
  })
    .index("by_tenderId", ["tenderId"])
    .index("by_tenderId_and_type", ["tenderId", "type"])
    .index("by_tenderId_and_status", ["tenderId", "status"])
    .index("by_tenderId_and_severity", ["tenderId", "severity"]),

  // Client Contacts for tender execution client communication
  clientContacts: defineTable({
    tenderId: v.id("tenders"), // Link to tender
    userId: v.string(), // Store user ID for quick access
    name: v.string(), // Contact person name
    role: v.string(), // Contact role/position
    email: v.optional(v.string()), // Contact email
    phone: v.optional(v.string()), // Contact phone number
    lastInteraction: v.number(), // Last interaction date as timestamp
    pendingRequirements: v.optional(v.array(v.string())), // Array of pending requirements
    pendingDeadline: v.optional(v.number()), // Pending deadline as timestamp
  })
    .index("by_tenderId", ["tenderId"]),

  // ===== FINANCIAL MANAGEMENT TABLES =====

  // Bid Financial Overview - stores bid-level financial data
  tenderBidFinancials: defineTable({
    tenderId: v.id("tenders"), // Link to tender
    userId: v.string(), // Store user ID for quick access
    bidAmount: v.number(), // Final submitted contract price
    expectedProfitMargin: v.number(), // Expected profit margin percentage
    taxAmount: v.number(), // Tax/VAT amount
    costBreakdown: v.array(
      v.object({
        category: v.string(), // Materials, Labor, Overhead, Contingency
        amount: v.number(),
        percentage: v.number(),
      })
    ),
  })
    .index("by_tenderId", ["tenderId"]),

  // Budget Categories - stores planned budget by category
  budgetCategories: defineTable({
    tenderId: v.id("tenders"), // Link to tender
    userId: v.string(), // Store user ID for quick access
    category: v.string(), // Labor, Materials, Logistics, Subcontractors, Miscellaneous
    plannedAmount: v.number(), // Planned budget amount
    spentAmount: v.optional(v.number()), // Actual spent amount (updated from expenses)
  })
    .index("by_tenderId", ["tenderId"]),

  // Budget Settings - stores budget-level settings like contingency and variance targets
  budgetSettings: defineTable({
    tenderId: v.id("tenders"), // Link to tender
    userId: v.string(), // Store user ID for quick access
    totalPlannedCost: v.number(), // Total planned project cost
    contingencyReserve: v.number(), // Emergency buffer amount
    costVarianceTarget: v.number(), // Acceptable variance percentage (e.g., 5%)
  })
    .index("by_tenderId", ["tenderId"]),

  // Expenses - tracks actual spending
  expenses: defineTable({
    tenderId: v.id("tenders"), // Link to tender
    userId: v.string(), // Store user ID for quick access
    title: v.string(), // Expense title/description
    category: v.string(), // Materials, Labor, Logistics, Subcontractors, Miscellaneous
    amount: v.number(), // Expense amount
    vendor: v.string(), // Vendor/supplier name
    paymentMethod: v.string(), // Cash, Bank Transfer, Mobile Money, Cheque, Credit Card
    date: v.number(), // Expense date as timestamp
    linkedResource: v.optional(v.string()), // Optional link to resource
    linkedTask: v.optional(v.string()), // Optional link to task
    receiptLink: v.optional(v.string()), // Link to receipt document
    approvalStatus: v.union(
      v.literal("pending"),
      v.literal("approved"),
      v.literal("rejected")
    ), // Approval workflow status
  })
    .index("by_tenderId", ["tenderId"])
    .index("by_tenderId_and_category", ["tenderId", "category"])
    .index("by_tenderId_and_approvalStatus", ["tenderId", "approvalStatus"]),

  // Payment Milestones - tracks client payments (Client → Contractor)
  paymentMilestones: defineTable({
    tenderId: v.id("tenders"), // Link to tender
    userId: v.string(), // Store user ID for quick access
    milestone: v.string(), // Milestone name (Initial Payment, Mid-Project, Final)
    amountExpected: v.number(), // Expected payment amount
    amountReceived: v.number(), // Actual received amount
    dateExpected: v.number(), // Expected payment date as timestamp
    dateReceived: v.optional(v.number()), // Actual receipt date as timestamp
    receiptLink: v.optional(v.string()), // Link to payment receipt
    status: v.union(
      v.literal("pending"),
      v.literal("partial"),
      v.literal("completed"),
      v.literal("overdue")
    ), // Payment status
  })
    .index("by_tenderId", ["tenderId"])
    .index("by_tenderId_and_status", ["tenderId", "status"]),

  // Cash Flow Entries - tracks inflows and outflows over time
  cashFlowEntries: defineTable({
    tenderId: v.id("tenders"), // Link to tender
    userId: v.string(), // Store user ID for quick access
    date: v.number(), // Entry date as timestamp
    type: v.union(v.literal("inflow"), v.literal("outflow")), // Cash movement type
    description: v.string(), // Entry description
    amount: v.number(), // Amount
    category: v.optional(v.string()), // Category (Payment, Materials, Labor, etc.)
    linkedExpenseId: v.optional(v.id("expenses")), // Link to expense if outflow
    linkedPaymentId: v.optional(v.id("paymentMilestones")), // Link to payment if inflow
  })
    .index("by_tenderId", ["tenderId"])
    .index("by_tenderId_and_type", ["tenderId", "type"])
    .index("by_tenderId_and_date", ["tenderId", "date"]),

  // User Profiles - stores user profile information
  userProfiles: defineTable({
    userId: v.string(), // Store the user ID from existing auth system
    firstName: v.optional(v.string()),
    lastName: v.optional(v.string()),
    email: v.optional(v.string()),
    phoneNumber: v.optional(v.string()),
    bio: v.optional(v.string()),
    avatar: v.optional(v.string()), // URL to avatar image
    company: v.optional(v.string()),
    jobTitle: v.optional(v.string()),
    location: v.optional(v.string()),
    website: v.optional(v.string()),
    timezone: v.optional(v.string()),
    language: v.optional(v.string()),
  }).index("by_userId", ["userId"]),
});

