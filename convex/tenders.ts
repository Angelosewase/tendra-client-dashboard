import {
  query,
  mutation,
  internalQuery,
  internalMutation,
  action,
} from "./_generated/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";

// Helper type for tender return value
const tenderReturnValidator = v.union(
  v.object({
    _id: v.id("tenders"),
    _creationTime: v.number(),
    businessId: v.id("businesses"),
    userId: v.string(),
    tenderTitle: v.optional(v.string()),
    referenceCode: v.optional(v.string()),
    displayCode: v.optional(v.string()),
    description: v.optional(v.string()),
    category: v.optional(v.string()),
    procuringEntity: v.optional(v.string()),
    country: v.optional(v.string()),
    region: v.optional(v.string()),
    tenderType: v.optional(v.string()),
    publishedDate: v.optional(v.number()),
    clarificationDeadline: v.optional(v.number()),
    submissionDeadline: v.optional(v.number()),
    openingDate: v.optional(v.number()),
    evaluationDate: v.optional(v.number()),
    awardDate: v.optional(v.number()),
    currency: v.optional(v.string()),
    estimatedValue: v.optional(v.number()),
    bidSecurityRequired: v.optional(v.boolean()),
    bidSecurityAmount: v.optional(v.number()),
    paymentTerms: v.optional(v.string()),
    fundingSource: v.optional(v.string()),
    eligibilityCriteria: v.optional(v.string()),
    requiredDocuments: v.optional(
      v.array(
        v.object({
          name: v.string(),
          required: v.optional(v.boolean()),
        })
      )
    ),
    technicalRequirements: v.optional(v.string()),
    submissionFormat: v.optional(v.string()),
    submissionInstructions: v.optional(v.string()),
    status: v.optional(v.string()),
    nextStep: v.optional(v.string()),
    assignedUser: v.optional(v.string()),
    internalNotes: v.optional(v.string()),
    contactPerson: v.optional(v.string()),
    contactEmail: v.optional(v.string()),
    contactPhone: v.optional(v.string()),
    externalLinks: v.optional(v.string()),
  }),
  v.null()
);

// Internal query to get business by userId
const getBusinessByUserId = internalQuery({
  args: { userId: v.string() },
  returns: v.union(
    v.object({
      _id: v.id("businesses"),
      userId: v.string(),
    }),
    v.null()
  ),
  handler: async (ctx, args) => {
    const business = await ctx.db
      .query("businesses")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .first();

    return business || null;
  },
});

// Internal query to get the next display code
const getNextDisplayCode = internalQuery({
  args: {},
  returns: v.string(),
  handler: async (ctx) => {
    // Get all tenders ordered by creation time
    const tenders = await ctx.db
      .query("tenders")
      .order("desc")
      .collect();

    // Find the highest display code number
    let maxNumber = 0;
    for (const tender of tenders) {
      if (tender.displayCode) {
        const match = tender.displayCode.match(/^TND-(\d{4})$/);
        if (match) {
          const number = parseInt(match[1], 10);
          if (number > maxNumber) {
            maxNumber = number;
          }
        }
      }
    }

    // Generate next code
    const nextNumber = maxNumber + 1;
    return `TND-${nextNumber.toString().padStart(4, "0")}`;
  },
});

// Internal mutation to create tender
export const createTenderInternal = internalMutation({
  args: {
    businessId: v.id("businesses"),
    userId: v.string(),
    tenderTitle: v.optional(v.string()),
    referenceCode: v.optional(v.string()),
    displayCode: v.optional(v.string()),
    description: v.optional(v.string()),
    category: v.optional(v.string()),
    procuringEntity: v.optional(v.string()),
    country: v.optional(v.string()),
    region: v.optional(v.string()),
    tenderType: v.optional(v.string()),
    publishedDate: v.optional(v.number()),
    clarificationDeadline: v.optional(v.number()),
    submissionDeadline: v.optional(v.number()),
    openingDate: v.optional(v.number()),
    evaluationDate: v.optional(v.number()),
    awardDate: v.optional(v.number()),
    currency: v.optional(v.string()),
    estimatedValue: v.optional(v.number()),
    bidSecurityRequired: v.optional(v.boolean()),
    bidSecurityAmount: v.optional(v.number()),
    paymentTerms: v.optional(v.string()),
    fundingSource: v.optional(v.string()),
    eligibilityCriteria: v.optional(v.string()),
    requiredDocuments: v.optional(
      v.array(
        v.object({
          name: v.string(),
          required: v.optional(v.boolean()),
        })
      )
    ),
    technicalRequirements: v.optional(v.string()),
    submissionFormat: v.optional(v.string()),
    submissionInstructions: v.optional(v.string()),
    status: v.optional(v.string()),
    nextStep: v.optional(v.string()),
    assignedUser: v.optional(v.string()),
    internalNotes: v.optional(v.string()),
    contactPerson: v.optional(v.string()),
    contactEmail: v.optional(v.string()),
    contactPhone: v.optional(v.string()),
    externalLinks: v.optional(v.string()),
  },
  returns: v.id("tenders"),
  handler: async (ctx, args) => {
    const { businessId, userId, displayCode, ...tenderData } = args;

    // Verify business exists and belongs to user
    const business = await ctx.db.get(businessId);
    if (!business) {
      throw new Error("Business not found");
    }
    if (business.userId !== userId) {
      throw new Error("Unauthorized");
    }

    // Generate displayCode if not provided
    let finalDisplayCode = displayCode;
    if (!finalDisplayCode) {
      finalDisplayCode = await ctx.runQuery(internal.tenders.getNextDisplayCode, {});
    }

    const tenderId = await ctx.db.insert("tenders", {
      businessId,
      userId,
      displayCode: finalDisplayCode,
      ...tenderData,
    });

    return tenderId;
  },
});

// Public action to create tender
export const createTender = action({
  args: {
    token: v.optional(v.string()),
    userId: v.string(),
    tenderTitle: v.optional(v.string()),
    referenceCode: v.optional(v.string()),
    displayCode: v.optional(v.string()),
    description: v.optional(v.string()),
    category: v.optional(v.string()),
    procuringEntity: v.optional(v.string()),
    country: v.optional(v.string()),
    region: v.optional(v.string()),
    tenderType: v.optional(v.string()),
    publishedDate: v.optional(v.number()),
    clarificationDeadline: v.optional(v.number()),
    submissionDeadline: v.optional(v.number()),
    openingDate: v.optional(v.number()),
    evaluationDate: v.optional(v.number()),
    awardDate: v.optional(v.number()),
    currency: v.optional(v.string()),
    estimatedValue: v.optional(v.number()),
    bidSecurityRequired: v.optional(v.boolean()),
    bidSecurityAmount: v.optional(v.number()),
    paymentTerms: v.optional(v.string()),
    fundingSource: v.optional(v.string()),
    eligibilityCriteria: v.optional(v.string()),
    requiredDocuments: v.optional(
      v.array(
        v.object({
          name: v.string(),
          required: v.optional(v.boolean()),
        })
      )
    ),
    technicalRequirements: v.optional(v.string()),
    submissionFormat: v.optional(v.string()),
    submissionInstructions: v.optional(v.string()),
    status: v.optional(v.string()),
    nextStep: v.optional(v.string()),
    assignedUser: v.optional(v.string()),
    internalNotes: v.optional(v.string()),
    contactPerson: v.optional(v.string()),
    contactEmail: v.optional(v.string()),
    contactPhone: v.optional(v.string()),
    externalLinks: v.optional(v.string()),
  },
  returns: v.id("tenders"),
  handler: async (ctx, args) => {
    if (!args.userId) {
      throw new Error("UserId is required");
    }

    // Get business for user
    const business = await ctx.runQuery(internal.business.getProfileInternal, {
      userId: args.userId,
    });

    if (!business) {
      throw new Error("Business profile not found. Please create a business profile first.");
    }

    const { token, userId, ...tenderData } = args;
    const result = (await ctx.runMutation(
      internal.tenders.createTenderInternal,
      {
        businessId: business._id,
        userId,
        ...tenderData,
      }
    )) as any;
    return result;
  },
});

// Internal mutation to update tender
export const updateTenderInternal = internalMutation({
  args: {
    id: v.id("tenders"),
    userId: v.string(),
    tenderTitle: v.optional(v.string()),
    referenceCode: v.optional(v.string()),
    displayCode: v.optional(v.string()),
    description: v.optional(v.string()),
    category: v.optional(v.string()),
    procuringEntity: v.optional(v.string()),
    country: v.optional(v.string()),
    region: v.optional(v.string()),
    tenderType: v.optional(v.string()),
    publishedDate: v.optional(v.number()),
    clarificationDeadline: v.optional(v.number()),
    submissionDeadline: v.optional(v.number()),
    openingDate: v.optional(v.number()),
    evaluationDate: v.optional(v.number()),
    awardDate: v.optional(v.number()),
    currency: v.optional(v.string()),
    estimatedValue: v.optional(v.number()),
    bidSecurityRequired: v.optional(v.boolean()),
    bidSecurityAmount: v.optional(v.number()),
    paymentTerms: v.optional(v.string()),
    fundingSource: v.optional(v.string()),
    eligibilityCriteria: v.optional(v.string()),
    requiredDocuments: v.optional(
      v.array(
        v.object({
          name: v.string(),
          required: v.optional(v.boolean()),
        })
      )
    ),
    technicalRequirements: v.optional(v.string()),
    submissionFormat: v.optional(v.string()),
    submissionInstructions: v.optional(v.string()),
    status: v.optional(v.string()),
    nextStep: v.optional(v.string()),
    assignedUser: v.optional(v.string()),
    internalNotes: v.optional(v.string()),
    contactPerson: v.optional(v.string()),
    contactEmail: v.optional(v.string()),
    contactPhone: v.optional(v.string()),
    externalLinks: v.optional(v.string()),
  },
  returns: v.id("tenders"),
  handler: async (ctx, args) => {
    const tender = await ctx.db.get(args.id);
    if (!tender) {
      throw new Error("Tender not found");
    }

    if (tender.userId !== args.userId) {
      throw new Error("Unauthorized");
    }

    const { id, userId, ...updateData } = args;
    await ctx.db.patch(id, updateData);

    return id;
  },
});

// Public action to update tender
export const updateTender = action({
  args: {
    id: v.id("tenders"),
    token: v.optional(v.string()),
    userId: v.string(),
    tenderTitle: v.optional(v.string()),
    referenceCode: v.optional(v.string()),
    displayCode: v.optional(v.string()),
    description: v.optional(v.string()),
    category: v.optional(v.string()),
    procuringEntity: v.optional(v.string()),
    country: v.optional(v.string()),
    region: v.optional(v.string()),
    tenderType: v.optional(v.string()),
    publishedDate: v.optional(v.number()),
    clarificationDeadline: v.optional(v.number()),
    submissionDeadline: v.optional(v.number()),
    openingDate: v.optional(v.number()),
    evaluationDate: v.optional(v.number()),
    awardDate: v.optional(v.number()),
    currency: v.optional(v.string()),
    estimatedValue: v.optional(v.number()),
    bidSecurityRequired: v.optional(v.boolean()),
    bidSecurityAmount: v.optional(v.number()),
    paymentTerms: v.optional(v.string()),
    fundingSource: v.optional(v.string()),
    eligibilityCriteria: v.optional(v.string()),
    requiredDocuments: v.optional(
      v.array(
        v.object({
          name: v.string(),
          required: v.optional(v.boolean()),
        })
      )
    ),
    technicalRequirements: v.optional(v.string()),
    submissionFormat: v.optional(v.string()),
    submissionInstructions: v.optional(v.string()),
    status: v.optional(v.string()),
    nextStep: v.optional(v.string()),
    assignedUser: v.optional(v.string()),
    internalNotes: v.optional(v.string()),
    contactPerson: v.optional(v.string()),
    contactEmail: v.optional(v.string()),
    contactPhone: v.optional(v.string()),
    externalLinks: v.optional(v.string()),
  },
  returns: v.id("tenders"),
  handler: async (ctx, args) => {
    if (!args.userId) {
      throw new Error("UserId is required");
    }

    const { token, userId, ...updateData } = args;
    const result = (await ctx.runMutation(
      internal.tenders.updateTenderInternal,
      {
        ...updateData,
        userId,
      }
    )) as any;
    return result;
  },
});

// Get tender by ID (public query)
export const getTender = query({
  args: { id: v.id("tenders") },
  returns: tenderReturnValidator,
  handler: async (ctx, args) => {
    const tender = await ctx.db.get(args.id);
    return tender;
  },
});

// List tenders by business (public query)
export const listTendersByBusiness = query({
  args: { businessId: v.id("businesses") },
  returns: v.array(
    v.object({
      _id: v.id("tenders"),
      _creationTime: v.number(),
      businessId: v.id("businesses"),
      userId: v.string(),
      tenderTitle: v.optional(v.string()),
      referenceCode: v.optional(v.string()),
      status: v.optional(v.string()),
      submissionDeadline: v.optional(v.number()),
      estimatedValue: v.optional(v.number()),
      currency: v.optional(v.string()),
    })
  ),
  handler: async (ctx, args) => {
    const tenders = await ctx.db
      .query("tenders")
      .withIndex("by_businessId", (q) => q.eq("businessId", args.businessId))
      .order("desc")
      .collect();

    return tenders;
  },
});

// List tenders by user (public query)
export const listTendersByUser = query({
  args: { userId: v.string() },
  returns: v.array(
    v.object({
      _id: v.id("tenders"),
      _creationTime: v.number(),
      businessId: v.id("businesses"),
      userId: v.string(),
      tenderTitle: v.optional(v.string()),
      referenceCode: v.optional(v.string()),
      status: v.optional(v.string()),
      submissionDeadline: v.optional(v.number()),
      estimatedValue: v.optional(v.number()),
      currency: v.optional(v.string()),
    })
  ),
  handler: async (ctx, args) => {
    const tenders = await ctx.db
      .query("tenders")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .order("desc")
      .collect();

    return tenders;
  },
});

