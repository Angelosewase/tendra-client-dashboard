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

// ==================== MILESTONES ====================

// Validator for milestone return value
const milestoneReturnValidator = v.object({
  _id: v.id("milestones"),
  _creationTime: v.number(),
  tenderId: v.id("tenders"),
  userId: v.string(),
  title: v.string(),
  dueDate: v.number(),
  actualDate: v.optional(v.number()),
  status: v.union(
    v.literal("pending"),
    v.literal("completed"),
    v.literal("overdue"),
    v.literal("at-risk")
  ),
  responsible: v.string(),
  evidenceLink: v.optional(v.string()),
});

// Get all milestones for a tender
export const getMilestonesByTender = query({
  args: {
    tenderId: v.id("tenders"),
  },
  returns: v.array(milestoneReturnValidator),
  handler: async (ctx, args) => {
    const milestones = await ctx.db
      .query("milestones")
      .withIndex("by_tenderId", (q) => q.eq("tenderId", args.tenderId))
      .order("desc")
      .collect();

    return milestones;
  },
});

// Get a single milestone by ID
export const getMilestone = query({
  args: {
    milestoneId: v.id("milestones"),
  },
  returns: v.union(milestoneReturnValidator, v.null()),
  handler: async (ctx, args) => {
    return await ctx.db.get(args.milestoneId);
  },
});

// Create a new milestone
export const createMilestone = mutation({
  args: {
    tenderId: v.id("tenders"),
    userId: v.string(),
    title: v.string(),
    dueDate: v.number(),
    actualDate: v.optional(v.number()),
    status: v.union(
      v.literal("pending"),
      v.literal("completed"),
      v.literal("overdue"),
      v.literal("at-risk")
    ),
    responsible: v.string(),
    evidenceLink: v.optional(v.string()),
  },
  returns: v.id("milestones"),
  handler: async (ctx, args) => {
    // Verify tender exists
    const tender = await ctx.db.get(args.tenderId);
    if (!tender) {
      throw new Error("Tender not found");
    }

    // Verify user owns this tender
    if (tender.userId !== args.userId) {
      throw new Error("Unauthorized");
    }

    return await ctx.db.insert("milestones", {
      tenderId: args.tenderId,
      userId: args.userId,
      title: args.title,
      dueDate: args.dueDate,
      actualDate: args.actualDate,
      status: args.status,
      responsible: args.responsible,
      evidenceLink: args.evidenceLink,
    });
  },
});

// Update a milestone
export const updateMilestone = mutation({
  args: {
    milestoneId: v.id("milestones"),
    userId: v.string(),
    title: v.optional(v.string()),
    dueDate: v.optional(v.number()),
    actualDate: v.optional(v.union(v.number(), v.null())),
    status: v.optional(
      v.union(
        v.literal("pending"),
        v.literal("completed"),
        v.literal("overdue"),
        v.literal("at-risk")
      )
    ),
    responsible: v.optional(v.string()),
    evidenceLink: v.optional(v.union(v.string(), v.null())),
  },
  returns: v.id("milestones"),
  handler: async (ctx, args) => {
    const milestone = await ctx.db.get(args.milestoneId);
    if (!milestone) {
      throw new Error("Milestone not found");
    }

    // Verify user owns this milestone
    if (milestone.userId !== args.userId) {
      throw new Error("Unauthorized");
    }

    const { milestoneId, userId, ...restArgs } = args;
    const updateData: Record<string, any> = {};

    // Only include fields that are explicitly provided
    if (restArgs.title !== undefined) updateData.title = restArgs.title;
    if (restArgs.dueDate !== undefined) updateData.dueDate = restArgs.dueDate;
    if (restArgs.actualDate !== undefined)
      updateData.actualDate = restArgs.actualDate === null ? undefined : restArgs.actualDate;
    if (restArgs.status !== undefined) updateData.status = restArgs.status;
    if (restArgs.responsible !== undefined) updateData.responsible = restArgs.responsible;
    if (restArgs.evidenceLink !== undefined)
      updateData.evidenceLink = restArgs.evidenceLink === null ? undefined : restArgs.evidenceLink;

    await ctx.db.patch(milestoneId, updateData);

    return milestoneId;
  },
});

// Delete a milestone
export const deleteMilestone = mutation({
  args: {
    milestoneId: v.id("milestones"),
    userId: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const milestone = await ctx.db.get(args.milestoneId);
    if (!milestone) {
      throw new Error("Milestone not found");
    }

    // Verify user owns this milestone
    if (milestone.userId !== args.userId) {
      throw new Error("Unauthorized");
    }

    await ctx.db.delete(args.milestoneId);
    return null;
  },
});

