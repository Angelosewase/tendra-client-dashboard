import {
  query,
  mutation,
  internalQuery,
  internalMutation,
  action,
} from "./_generated/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";
import { Id } from "./_generated/dataModel";
import { paginationOptsValidator } from "convex/server";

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
    status: v.optional(v.string()),
    nextStep: v.optional(v.string()),
    internalNotes: v.optional(v.string()),
    outcome: v.optional(v.string()),
    outcomeDate: v.optional(v.number()),
    lossReason: v.optional(v.string()),
    outcomeComments: v.optional(v.string()),
    outcomeInsights: v.optional(v.string()),
  }),
  v.null()
);

// Internal query to get the next display code
export const getNextDisplayCode = internalQuery({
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
    status: v.optional(v.string()),
    nextStep: v.optional(v.string()),
    internalNotes: v.optional(v.string()),
    outcome: v.optional(v.string()),
    outcomeDate: v.optional(v.number()),
    lossReason: v.optional(v.string()),
    outcomeComments: v.optional(v.string()),
    outcomeInsights: v.optional(v.string()),
  },
  returns: v.string(),
  handler: async (ctx, args): Promise<string> => {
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
    let finalDisplayCode: string = displayCode || "";
    if (!finalDisplayCode) {
      const nextCode: string = await ctx.runQuery(internal.tenders.getNextDisplayCode, {});
      finalDisplayCode = nextCode;
    }

    const tenderId: Id<"tenders"> = await ctx.db.insert("tenders", {
      businessId,
      userId,
      displayCode: finalDisplayCode,
      ...tenderData,
    });

    // Initialize planning requirements and documents from tender data
    await ctx.runMutation(internal.planning.initializePlanningFromTender, {
      tenderId,
    });

    return finalDisplayCode;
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
    status: v.optional(v.string()),
    nextStep: v.optional(v.string()),
    internalNotes: v.optional(v.string()),
    outcome: v.optional(v.string()),
    outcomeDate: v.optional(v.number()),
    lossReason: v.optional(v.string()),
    outcomeComments: v.optional(v.string()),
    outcomeInsights: v.optional(v.string()),
  },
  returns: v.string(),
  handler: async (ctx, args): Promise<string> => {
    if (!args.userId) {
      throw new Error("UserId is required");
    }

    // Get business for user
    const business: {
      _id: Id<"businesses">;
      userId: string;
    } | null = await ctx.runQuery(internal.business.getProfileInternal, {
      userId: args.userId,
    });

    if (!business) {
      throw new Error("Business profile not found. Please create a business profile first.");
    }

    const { token, userId, ...tenderData } = args;
    const displayCode: string = await ctx.runMutation(
      internal.tenders.createTenderInternal,
      {
        businessId: business._id,
        userId,
        ...tenderData,
      }
    ) as string;
    return displayCode;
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
    status: v.optional(v.string()),
    nextStep: v.optional(v.string()),
    internalNotes: v.optional(v.string()),
    outcome: v.optional(v.string()),
    outcomeDate: v.optional(v.number()),
    lossReason: v.optional(v.string()),
    outcomeComments: v.optional(v.string()),
    outcomeInsights: v.optional(v.string()),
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
    status: v.optional(v.string()),
    nextStep: v.optional(v.string()),
    internalNotes: v.optional(v.string()),
    outcome: v.optional(v.string()),
    outcomeDate: v.optional(v.number()),
    lossReason: v.optional(v.string()),
    outcomeComments: v.optional(v.string()),
    outcomeInsights: v.optional(v.string()),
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

// Get tender by displayCode (public query)
export const getTenderByDisplayCode = query({
  args: { displayCode: v.string() },
  returns: tenderReturnValidator,
  handler: async (ctx, args) => {
    const tender = await ctx.db
      .query("tenders")
      .withIndex("by_displayCode", (q) => q.eq("displayCode", args.displayCode))
      .first();
    return tender;
  },
});

// List tenders by business (public query)
export const listTendersByBusiness = query({
  args: { businessId: v.id("businesses") },
  returns: v.array(tenderReturnValidator),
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
  returns: v.array(tenderReturnValidator),
  handler: async (ctx, args) => {
    const tenders = await ctx.db
      .query("tenders")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .order("desc")
      .collect();

    return tenders;
  },
});

// Paginated query with filtering, search, and pagination
export const listTendersPaginated = query({
  args: {
    businessId: v.id("businesses"),
    paginationOpts: paginationOptsValidator,
    trashView: v.union(v.literal("all"), v.literal("active"), v.literal("trashed")),
    statusFilter: v.optional(v.string()),
    sectorFilter: v.optional(v.string()),
    searchQuery: v.optional(v.string()),
    publishedDateStart: v.optional(v.number()),
    publishedDateEnd: v.optional(v.number()),
    deadlineDateStart: v.optional(v.number()),
    deadlineDateEnd: v.optional(v.number()),
  },
  returns: v.object({
    page: v.array(tenderReturnValidator),
    isDone: v.boolean(),
    continueCursor: v.union(v.string(), v.null()),
  }),
  handler: async (ctx, args) => {
    // Get all tenders for the business
    let query = ctx.db
      .query("tenders")
      .withIndex("by_businessId", (q) => q.eq("businessId", args.businessId))
      .order("desc");

    // Apply filters
    const allTenders = await query.collect();

    // Filter tenders based on criteria
    const activeStatuses = ["draft", "submitted", "Awarded", "Won"];
    const filteredTenders = allTenders.filter((tender) => {
      // Trash view filter
      let matchesTrashView = true;
      if (args.trashView === "trashed") {
        matchesTrashView = tender.status === "trashed";
      } else if (args.trashView === "active") {
        matchesTrashView = activeStatuses.includes(tender.status || "");
      } else if (args.trashView === "all") {
        matchesTrashView = true;
      }

      // Status filter
      let matchesStatus = true;
      if (args.statusFilter && args.statusFilter !== "all") {
        const statusLower = (tender.status || "").toLowerCase();
        const filterLower = args.statusFilter.toLowerCase();
        if (args.trashView === "all") {
          matchesStatus = statusLower === filterLower;
        } else if (args.trashView === "active") {
          if (activeStatuses.includes(filterLower)) {
            matchesStatus = statusLower === filterLower;
          } else {
            matchesStatus = false;
          }
        } else if (args.trashView === "trashed") {
          matchesStatus = true; // Ignore status filter in trashed view
        }
      }

      // Sector filter
      const matchesSector =
        !args.sectorFilter || args.sectorFilter === "all" || tender.category === args.sectorFilter;

      // Search filter
      const searchLower = (args.searchQuery || "").toLowerCase();
      const matchesSearch =
        !searchLower ||
        (tender.tenderTitle || "").toLowerCase().includes(searchLower) ||
        (tender.referenceCode || "").toLowerCase().includes(searchLower) ||
        (tender.displayCode || "").toLowerCase().includes(searchLower) ||
        (tender.procuringEntity || "").toLowerCase().includes(searchLower);

      // Published date filter
      const matchesPublishedDate =
        (!args.publishedDateStart || !tender.publishedDate || tender.publishedDate >= args.publishedDateStart) &&
        (!args.publishedDateEnd || !tender.publishedDate || tender.publishedDate <= args.publishedDateEnd);

      // Deadline date filter
      const matchesDeadlineDate =
        (!args.deadlineDateStart || !tender.submissionDeadline || tender.submissionDeadline >= args.deadlineDateStart) &&
        (!args.deadlineDateEnd || !tender.submissionDeadline || tender.submissionDeadline <= args.deadlineDateEnd);

      return (
        matchesTrashView &&
        matchesStatus &&
        matchesSector &&
        matchesSearch &&
        matchesPublishedDate &&
        matchesDeadlineDate
      );
    });

    // Manual pagination since we need to filter first
    const startIndex = 0; // We'll use cursor-based approach differently
    const numItems = args.paginationOpts.numItems;
    const cursor = args.paginationOpts.cursor;
    
    // Parse cursor to get start index
    let startIdx = 0;
    if (cursor) {
      const parsed = parseInt(cursor, 10);
      if (!isNaN(parsed)) {
        startIdx = parsed;
      }
    }

    const endIdx = startIdx + numItems;
    const page = filteredTenders.slice(startIdx, endIdx);
    const isDone = endIdx >= filteredTenders.length;
    const continueCursor = isDone ? null : endIdx.toString();

    return {
      page,
      isDone,
      continueCursor,
    };
  },
});

// Get business by userId (public query for getting businessId)
export const getBusinessByUserId = query({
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

    if (!business) {
      return null;
    }

    return {
      _id: business._id,
      userId: business.userId,
    };
  },
});

// Internal mutation to delete a tender
export const deleteTenderInternal = internalMutation({
  args: {
    id: v.id("tenders"),
    userId: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const tender = await ctx.db.get(args.id);
    if (!tender) {
      throw new Error("Tender not found");
    }

    if (tender.userId !== args.userId) {
      throw new Error("Unauthorized");
    }

    await ctx.db.delete(args.id);
    return null;
  },
});

// Public mutation to delete a tender
export const deleteTender = mutation({
  args: {
    id: v.id("tenders"),
    userId: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    await ctx.runMutation(internal.tenders.deleteTenderInternal, {
      id: args.id,
      userId: args.userId,
    });
    return null;
  },
});

// Internal mutation to trash a tender (update status to "trashed")
export const trashTenderInternal = internalMutation({
  args: {
    id: v.id("tenders"),
    userId: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const tender = await ctx.db.get(args.id);
    if (!tender) {
      throw new Error("Tender not found");
    }

    if (tender.userId !== args.userId) {
      throw new Error("Unauthorized");
    }

    await ctx.db.patch(args.id, {
      status: "trashed",
    });
    return null;
  },
});

// Public mutation to trash a tender
export const trashTender = mutation({
  args: {
    id: v.id("tenders"),
    userId: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    await ctx.runMutation(internal.tenders.trashTenderInternal, {
      id: args.id,
      userId: args.userId,
    });
    return null;
  },
});

// Internal mutation to bulk delete tenders
export const bulkDeleteTendersInternal = internalMutation({
  args: {
    ids: v.array(v.id("tenders")),
    userId: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    for (const id of args.ids) {
      const tender = await ctx.db.get(id);
      if (!tender) {
        continue; // Skip if not found
      }

      if (tender.userId !== args.userId) {
        throw new Error(`Unauthorized to delete tender ${id}`);
      }

      await ctx.db.delete(id);
    }
    return null;
  },
});

// Public mutation to bulk delete tenders
export const bulkDeleteTenders = mutation({
  args: {
    ids: v.array(v.id("tenders")),
    userId: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    await ctx.runMutation(internal.tenders.bulkDeleteTendersInternal, {
      ids: args.ids,
      userId: args.userId,
    });
    return null;
  },
});

// Internal mutation to bulk trash tenders
export const bulkTrashTendersInternal = internalMutation({
  args: {
    ids: v.array(v.id("tenders")),
    userId: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    for (const id of args.ids) {
      const tender = await ctx.db.get(id);
      if (!tender) {
        continue; // Skip if not found
      }

      if (tender.userId !== args.userId) {
        throw new Error(`Unauthorized to trash tender ${id}`);
      }

      await ctx.db.patch(id, {
        status: "trashed",
      });
    }
    return null;
  },
});

// Public mutation to bulk trash tenders
export const bulkTrashTenders = mutation({
  args: {
    ids: v.array(v.id("tenders")),
    userId: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    await ctx.runMutation(internal.tenders.bulkTrashTendersInternal, {
      ids: args.ids,
      userId: args.userId,
    });
    return null;
  },
});

// Internal mutation to restore a tender from trash
export const restoreTenderInternal = internalMutation({
  args: {
    id: v.id("tenders"),
    userId: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const tender = await ctx.db.get(args.id);
    if (!tender) {
      throw new Error("Tender not found");
    }

    if (tender.userId !== args.userId) {
      throw new Error("Unauthorized");
    }

    // Restore to "Draft" status if it was trashed
    if (tender.status === "trashed") {
      await ctx.db.patch(args.id, {
        status: "draft",
      });
    }
    return null;
  },
});

// Public mutation to restore a tender
export const restoreTender = mutation({
  args: {
    id: v.id("tenders"),
    userId: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    await ctx.runMutation(internal.tenders.restoreTenderInternal, {
      id: args.id,
      userId: args.userId,
    });
    return null;
  },
});

// Internal mutation to bulk restore tenders
export const bulkRestoreTendersInternal = internalMutation({
  args: {
    ids: v.array(v.id("tenders")),
    userId: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    for (const id of args.ids) {
      const tender = await ctx.db.get(id);
      if (!tender) {
        continue; // Skip if not found
      }

      if (tender.userId !== args.userId) {
        throw new Error(`Unauthorized to restore tender ${id}`);
      }

      // Restore to "Draft" status if it was trashed
      if (tender.status === "trashed") {
        await ctx.db.patch(id, {
          status: "draft",
        });
      }
    }
    return null;
  },
});

// Public mutation to bulk restore tenders
export const bulkRestoreTenders = mutation({
  args: {
    ids: v.array(v.id("tenders")),
    userId: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    await ctx.runMutation(internal.tenders.bulkRestoreTendersInternal, {
      ids: args.ids,
      userId: args.userId,
    });
    return null;
  },
});

