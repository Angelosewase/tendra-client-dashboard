import {
  query,
  mutation,
  internalQuery,
  internalMutation,
} from "./_generated/server";
import { v } from "convex/values";
import { Id } from "./_generated/dataModel";

// ==================== EXECUTION PHASES ====================

// Validator for execution phase return value
const executionPhaseReturnValidator = v.object({
  _id: v.id("executionPhases"),
  _creationTime: v.number(),
  tenderId: v.id("tenders"),
  userId: v.string(),
  name: v.string(),
  description: v.optional(v.string()),
  startAt: v.number(),
  endAt: v.number(),
  status: v.union(
    v.literal("pending"),
    v.literal("in-progress"),
    v.literal("completed")
  ),
  phaseType: v.optional(v.string()),
  order: v.optional(v.number()),
});

// Get all execution phases for a tender
export const getPhasesByTender = query({
  args: {
    tenderId: v.id("tenders"),
  },
  returns: v.array(executionPhaseReturnValidator),
  handler: async (ctx, args) => {
    const phases = await ctx.db
      .query("executionPhases")
      .withIndex("by_tenderId", (q) => q.eq("tenderId", args.tenderId))
      .collect();

    // Sort by order if available, otherwise by creation time
    return phases.sort((a, b) => {
      if (a.order !== undefined && b.order !== undefined) {
        return a.order - b.order;
      }
      return a._creationTime - b._creationTime;
    });
  },
});

// Get a single execution phase
export const getPhase = query({
  args: {
    phaseId: v.id("executionPhases"),
  },
  returns: v.union(executionPhaseReturnValidator, v.null()),
  handler: async (ctx, args) => {
    return await ctx.db.get(args.phaseId);
  },
});

// Create a new execution phase
export const createPhase = mutation({
  args: {
    tenderId: v.id("tenders"),
    userId: v.string(),
    name: v.string(),
    description: v.optional(v.string()),
    startAt: v.number(),
    endAt: v.number(),
    status: v.union(
      v.literal("pending"),
      v.literal("in-progress"),
      v.literal("completed")
    ),
    phaseType: v.optional(v.string()),
    order: v.optional(v.number()),
  },
  returns: v.id("executionPhases"),
  handler: async (ctx, args) => {
    // Verify tender exists
    const tender = await ctx.db.get(args.tenderId);
    if (!tender) {
      throw new Error("Tender not found");
    }

    // If no order specified, get the next order number
    let order = args.order;
    if (order === undefined) {
      const existingPhases = await ctx.db
        .query("executionPhases")
        .withIndex("by_tenderId", (q) => q.eq("tenderId", args.tenderId))
        .collect();
      order = existingPhases.length;
    }

    return await ctx.db.insert("executionPhases", {
      tenderId: args.tenderId,
      userId: args.userId,
      name: args.name,
      description: args.description,
      startAt: args.startAt,
      endAt: args.endAt,
      status: args.status,
      phaseType: args.phaseType,
      order,
    });
  },
});

// Update an execution phase
export const updatePhase = mutation({
  args: {
    phaseId: v.id("executionPhases"),
    userId: v.string(),
    name: v.optional(v.string()),
    description: v.optional(v.string()),
    startAt: v.optional(v.number()),
    endAt: v.optional(v.number()),
    status: v.optional(
      v.union(
        v.literal("pending"),
        v.literal("in-progress"),
        v.literal("completed")
      )
    ),
    phaseType: v.optional(v.string()),
    order: v.optional(v.number()),
  },
  returns: v.id("executionPhases"),
  handler: async (ctx, args) => {
    const phase = await ctx.db.get(args.phaseId);
    if (!phase) {
      throw new Error("Phase not found");
    }

    // Verify user owns this phase
    if (phase.userId !== args.userId) {
      throw new Error("Unauthorized");
    }

    const { phaseId, userId, ...updateData } = args;
    await ctx.db.patch(phaseId, updateData);

    return phaseId;
  },
});

// Update only the status of a phase (quick status change)
export const updatePhaseStatus = mutation({
  args: {
    phaseId: v.id("executionPhases"),
    userId: v.string(),
    status: v.union(
      v.literal("pending"),
      v.literal("in-progress"),
      v.literal("completed")
    ),
  },
  returns: v.id("executionPhases"),
  handler: async (ctx, args) => {
    const phase = await ctx.db.get(args.phaseId);
    if (!phase) {
      throw new Error("Phase not found");
    }

    // Verify user owns this phase
    if (phase.userId !== args.userId) {
      throw new Error("Unauthorized");
    }

    await ctx.db.patch(args.phaseId, { status: args.status });

    return args.phaseId;
  },
});

// Delete an execution phase
export const deletePhase = mutation({
  args: {
    phaseId: v.id("executionPhases"),
    userId: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const phase = await ctx.db.get(args.phaseId);
    if (!phase) {
      throw new Error("Phase not found");
    }

    // Verify user owns this phase
    if (phase.userId !== args.userId) {
      throw new Error("Unauthorized");
    }

    await ctx.db.delete(args.phaseId);
    return null;
  },
});

