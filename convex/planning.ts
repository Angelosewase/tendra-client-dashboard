import {
  query,
  mutation,
  internalQuery,
  internalMutation,
} from "./_generated/server";
import { v } from "convex/values";
import { Id } from "./_generated/dataModel";
import { internal } from "./_generated/api";

// ==================== REQUIREMENTS ====================

// Validator for requirement return value
const requirementReturnValidator = v.object({
  _id: v.id("tenderRequirements"),
  _creationTime: v.number(),
  tenderId: v.id("tenders"),
  userId: v.string(),
  title: v.string(),
  summary: v.string(),
  type: v.string(),
  priority: v.string(),
  status: v.union(v.literal("Available"), v.literal("Pending")),
});

// Internal mutation to initialize planning data from tender registration
export const initializePlanningFromTender = internalMutation({
  args: {
    tenderId: v.id("tenders"),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const tender = await ctx.db.get(args.tenderId);
    if (!tender) {
      throw new Error("Tender not found");
    }

    // Check if requirements already exist
    const existingRequirements = await ctx.db
      .query("tenderRequirements")
      .withIndex("by_tenderId", (q) => q.eq("tenderId", args.tenderId))
      .first();

    // Only initialize if no requirements exist
    if (!existingRequirements) {
      const requirementIds: Id<"tenderRequirements">[] = [];

      // Create requirements from eligibilityCriteria (Legal/Compliance)
      if (tender.eligibilityCriteria && tender.eligibilityCriteria.length > 0) {
        for (const criteria of tender.eligibilityCriteria) {
          if (criteria.trim()) {
            const reqId = await ctx.db.insert("tenderRequirements", {
              tenderId: args.tenderId,
              userId: tender.userId,
              title: criteria.trim(),
              summary: `Eligibility requirement: ${criteria.trim()}`,
              type: "Legal",
              priority: "Critical",
              status: "Pending",
            });
            requirementIds.push(reqId);
          }
        }
      }

      // Create requirements from technicalRequirements (Technical)
      if (tender.technicalRequirements && tender.technicalRequirements.length > 0) {
        for (const techReq of tender.technicalRequirements) {
          if (techReq.trim()) {
            const reqId = await ctx.db.insert("tenderRequirements", {
              tenderId: args.tenderId,
              userId: tender.userId,
              title: techReq.trim(),
              summary: `Technical requirement: ${techReq.trim()}`,
              type: "Technical",
              priority: "High",
              status: "Pending",
            });
            requirementIds.push(reqId);
          }
        }
      }

      // Create documents from requiredDocuments
      if (tender.requiredDocuments && tender.requiredDocuments.length > 0) {
        for (const doc of tender.requiredDocuments) {
          if (doc.name && doc.name.trim()) {
            // Determine document type based on name
            let docType = "Supporting Documents";
            const nameLower = doc.name.toLowerCase();
            if (nameLower.includes("technical") || nameLower.includes("proposal")) {
              docType = "Technical Proposal";
            } else if (nameLower.includes("financial") || nameLower.includes("budget")) {
              docType = "Financial Proposal";
            } else if (nameLower.includes("cv") || nameLower.includes("resume") || nameLower.includes("personnel")) {
              docType = "Supporting Documents";
            }

            await ctx.db.insert("tenderDocuments", {
              tenderId: args.tenderId,
              userId: tender.userId,
              name: doc.name.trim(),
              type: docType,
              linkedRequirements: [], // Will be linked later if needed
              status: "Not Started",
            });
          }
        }
      }
    }

    return null;
  },
});

// Public mutation to initialize planning data (can be called from client)
export const initializePlanning = mutation({
  args: {
    tenderId: v.id("tenders"),
    userId: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    // Verify tender exists and belongs to user
    const tender = await ctx.db.get(args.tenderId);
    if (!tender) {
      throw new Error("Tender not found");
    }
    if (tender.userId !== args.userId) {
      throw new Error("Unauthorized");
    }

    await ctx.runMutation(internal.planning.initializePlanningFromTender, {
      tenderId: args.tenderId,
    });

    return null;
  },
});

// Get all requirements for a tender
export const getRequirementsByTender = query({
  args: { tenderId: v.id("tenders") },
  returns: v.array(requirementReturnValidator),
  handler: async (ctx, args) => {
    const requirements = await ctx.db
      .query("tenderRequirements")
      .withIndex("by_tenderId", (q) => q.eq("tenderId", args.tenderId))
      .order("asc")
      .collect();

    return requirements;
  },
});

// Get a single requirement by ID
export const getRequirement = query({
  args: { id: v.id("tenderRequirements") },
  returns: v.union(requirementReturnValidator, v.null()),
  handler: async (ctx, args) => {
    const requirement = await ctx.db.get(args.id);
    return requirement;
  },
});

// Create a new requirement
export const createRequirement = mutation({
  args: {
    tenderId: v.id("tenders"),
    userId: v.string(),
    title: v.string(),
    summary: v.string(),
    type: v.string(),
    priority: v.string(),
    status: v.optional(v.union(v.literal("Available"), v.literal("Pending"))),
  },
  returns: v.id("tenderRequirements"),
  handler: async (ctx, args) => {
    // Verify tender exists and belongs to user
    const tender = await ctx.db.get(args.tenderId);
    if (!tender) {
      throw new Error("Tender not found");
    }
    if (tender.userId !== args.userId) {
      throw new Error("Unauthorized");
    }

    const requirementId = await ctx.db.insert("tenderRequirements", {
      tenderId: args.tenderId,
      userId: args.userId,
      title: args.title,
      summary: args.summary,
      type: args.type,
      priority: args.priority,
      status: args.status || "Pending",
    });

    return requirementId;
  },
});

// Update a requirement
export const updateRequirement = mutation({
  args: {
    id: v.id("tenderRequirements"),
    userId: v.string(),
    title: v.optional(v.string()),
    summary: v.optional(v.string()),
    type: v.optional(v.string()),
    priority: v.optional(v.string()),
    status: v.optional(v.union(v.literal("Available"), v.literal("Pending"))),
  },
  returns: v.id("tenderRequirements"),
  handler: async (ctx, args) => {
    const requirement = await ctx.db.get(args.id);
    if (!requirement) {
      throw new Error("Requirement not found");
    }

    if (requirement.userId !== args.userId) {
      throw new Error("Unauthorized");
    }

    const { id, userId, ...updateData } = args;
    await ctx.db.patch(id, updateData);

    return id;
  },
});

// Delete a requirement
export const deleteRequirement = mutation({
  args: {
    id: v.id("tenderRequirements"),
    userId: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const requirement = await ctx.db.get(args.id);
    if (!requirement) {
      throw new Error("Requirement not found");
    }

    if (requirement.userId !== args.userId) {
      throw new Error("Unauthorized");
    }

    // Also remove this requirement from any documents that link to it
    const documents = await ctx.db
      .query("tenderDocuments")
      .withIndex("by_tenderId", (q) => q.eq("tenderId", requirement.tenderId))
      .collect();

    for (const doc of documents) {
      if (doc.linkedRequirements.includes(args.id)) {
        const updatedRequirements = doc.linkedRequirements.filter(
          (reqId) => reqId !== args.id
        );
        await ctx.db.patch(doc._id, {
          linkedRequirements: updatedRequirements,
        });
      }
    }

    await ctx.db.delete(args.id);
    return null;
  },
});

// ==================== DOCUMENTS ====================
// Note: Document management is a placeholder for now

// Validator for document return value
const documentReturnValidator = v.object({
  _id: v.id("tenderDocuments"),
  _creationTime: v.number(),
  tenderId: v.id("tenders"),
  userId: v.string(),
  name: v.string(),
  type: v.string(),
  linkedRequirements: v.array(v.id("tenderRequirements")),
  status: v.string(),
  uploadDate: v.optional(v.number()),
  storageId: v.optional(v.id("_storage")),
});

// Get all documents for a tender
export const getDocumentsByTender = query({
  args: { tenderId: v.id("tenders") },
  returns: v.array(documentReturnValidator),
  handler: async (ctx, args) => {
    const documents = await ctx.db
      .query("tenderDocuments")
      .withIndex("by_tenderId", (q) => q.eq("tenderId", args.tenderId))
      .order("asc")
      .collect();

    return documents;
  },
});

// Placeholder: Create document (will be implemented later)
export const createDocument = mutation({
  args: {
    tenderId: v.id("tenders"),
    userId: v.string(),
    name: v.string(),
    type: v.string(),
    linkedRequirements: v.array(v.id("tenderRequirements")),
    status: v.optional(v.string()),
  },
  returns: v.id("tenderDocuments"),
  handler: async (ctx, args) => {
    // Verify tender exists and belongs to user
    const tender = await ctx.db.get(args.tenderId);
    if (!tender) {
      throw new Error("Tender not found");
    }
    if (tender.userId !== args.userId) {
      throw new Error("Unauthorized");
    }

    // Verify all linked requirements exist and belong to the same tender
    for (const reqId of args.linkedRequirements) {
      const req = await ctx.db.get(reqId);
      if (!req || req.tenderId !== args.tenderId) {
        throw new Error("Invalid requirement reference");
      }
    }

    const documentId = await ctx.db.insert("tenderDocuments", {
      tenderId: args.tenderId,
      userId: args.userId,
      name: args.name,
      type: args.type,
      linkedRequirements: args.linkedRequirements,
      status: args.status || "Not Started",
    });

    return documentId;
  },
});

// Placeholder: Update document (will be implemented later)
export const updateDocument = mutation({
  args: {
    id: v.id("tenderDocuments"),
    userId: v.string(),
    name: v.optional(v.string()),
    type: v.optional(v.string()),
    linkedRequirements: v.optional(v.array(v.id("tenderRequirements"))),
    status: v.optional(v.string()),
  },
  returns: v.id("tenderDocuments"),
  handler: async (ctx, args) => {
    const document = await ctx.db.get(args.id);
    if (!document) {
      throw new Error("Document not found");
    }

    if (document.userId !== args.userId) {
      throw new Error("Unauthorized");
    }

    // If linkedRequirements are being updated, verify they exist
    if (args.linkedRequirements) {
      for (const reqId of args.linkedRequirements) {
        const req = await ctx.db.get(reqId);
        if (!req || req.tenderId !== document.tenderId) {
          throw new Error("Invalid requirement reference");
        }
      }
    }

    const { id, userId, ...updateData } = args;
    await ctx.db.patch(id, updateData);

    return id;
  },
});

// Placeholder: Delete document (will be implemented later)
export const deleteDocument = mutation({
  args: {
    id: v.id("tenderDocuments"),
    userId: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const document = await ctx.db.get(args.id);
    if (!document) {
      throw new Error("Document not found");
    }

    if (document.userId !== args.userId) {
      throw new Error("Unauthorized");
    }

    // TODO: Delete file from storage if storageId exists
    await ctx.db.delete(args.id);
    return null;
  },
});

