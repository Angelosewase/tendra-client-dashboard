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

// ==================== TASKS ====================

// Validator for task return value
const taskReturnValidator = v.object({
  _id: v.id("tasks"),
  _creationTime: v.number(),
  tenderId: v.id("tenders"),
  userId: v.string(),
  title: v.string(),
  column: v.string(),
  assignedTo: v.string(),
  priority: v.union(
    v.literal("low"),
    v.literal("medium"),
    v.literal("high"),
    v.literal("critical")
  ),
  dueDate: v.number(),
  notes: v.optional(v.string()),
});

// Get all tasks for a tender
export const getTasksByTender = query({
  args: {
    tenderId: v.id("tenders"),
  },
  returns: v.array(taskReturnValidator),
  handler: async (ctx, args) => {
    const tasks = await ctx.db
      .query("tasks")
      .withIndex("by_tenderId", (q) => q.eq("tenderId", args.tenderId))
      .order("desc")
      .collect();

    return tasks;
  },
});

// Get a single task by ID
export const getTask = query({
  args: {
    taskId: v.id("tasks"),
  },
  returns: v.union(taskReturnValidator, v.null()),
  handler: async (ctx, args) => {
    return await ctx.db.get(args.taskId);
  },
});

// Create a new task
export const createTask = mutation({
  args: {
    tenderId: v.id("tenders"),
    userId: v.string(),
    title: v.string(),
    column: v.string(),
    assignedTo: v.string(),
    priority: v.union(
      v.literal("low"),
      v.literal("medium"),
      v.literal("high"),
      v.literal("critical")
    ),
    dueDate: v.number(),
    notes: v.optional(v.string()),
  },
  returns: v.id("tasks"),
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

    return await ctx.db.insert("tasks", {
      tenderId: args.tenderId,
      userId: args.userId,
      title: args.title,
      column: args.column,
      assignedTo: args.assignedTo,
      priority: args.priority,
      dueDate: args.dueDate,
      notes: args.notes,
    });
  },
});

// Update a task
export const updateTask = mutation({
  args: {
    taskId: v.id("tasks"),
    userId: v.string(),
    title: v.optional(v.string()),
    column: v.optional(v.string()),
    assignedTo: v.optional(v.string()),
    priority: v.optional(
      v.union(
        v.literal("low"),
        v.literal("medium"),
        v.literal("high"),
        v.literal("critical")
      )
    ),
    dueDate: v.optional(v.number()),
    notes: v.optional(v.union(v.string(), v.null())),
  },
  returns: v.id("tasks"),
  handler: async (ctx, args) => {
    const task = await ctx.db.get(args.taskId);
    if (!task) {
      throw new Error("Task not found");
    }

    // Verify user owns this task
    if (task.userId !== args.userId) {
      throw new Error("Unauthorized");
    }

    const { taskId, userId, ...restArgs } = args;
    const updateData: Record<string, any> = {};

    // Only include fields that are explicitly provided
    if (restArgs.title !== undefined) updateData.title = restArgs.title;
    if (restArgs.column !== undefined) updateData.column = restArgs.column;
    if (restArgs.assignedTo !== undefined) updateData.assignedTo = restArgs.assignedTo;
    if (restArgs.priority !== undefined) updateData.priority = restArgs.priority;
    if (restArgs.dueDate !== undefined) updateData.dueDate = restArgs.dueDate;
    if (restArgs.notes !== undefined)
      updateData.notes = restArgs.notes === null ? undefined : restArgs.notes;

    await ctx.db.patch(taskId, updateData);

    return taskId;
  },
});

// Delete a task
export const deleteTask = mutation({
  args: {
    taskId: v.id("tasks"),
    userId: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const task = await ctx.db.get(args.taskId);
    if (!task) {
      throw new Error("Task not found");
    }

    // Verify user owns this task
    if (task.userId !== args.userId) {
      throw new Error("Unauthorized");
    }

    await ctx.db.delete(args.taskId);
    return null;
  },
});

// ==================== RESOURCES ====================

// Validator for resource return value
const resourceReturnValidator = v.object({
  _id: v.id("resources"),
  _creationTime: v.number(),
  tenderId: v.id("tenders"),
  userId: v.string(),
  name: v.string(),
  quantity: v.number(),
  unit: v.string(),
  vendor: v.optional(v.string()),
  cost: v.optional(v.number()),
  currency: v.optional(v.string()),
  expectedArrival: v.number(),
  status: v.union(
    v.literal("pending"),
    v.literal("ordered"),
    v.literal("in-transit"),
    v.literal("received"),
    v.literal("delayed")
  ),
  milestoneThreat: v.optional(v.string()),
});

// Get all resources for a tender
export const getResourcesByTender = query({
  args: {
    tenderId: v.id("tenders"),
  },
  returns: v.array(resourceReturnValidator),
  handler: async (ctx, args) => {
    const resources = await ctx.db
      .query("resources")
      .withIndex("by_tenderId", (q) => q.eq("tenderId", args.tenderId))
      .order("desc")
      .collect();

    return resources;
  },
});

// Get a single resource by ID
export const getResource = query({
  args: {
    resourceId: v.id("resources"),
  },
  returns: v.union(resourceReturnValidator, v.null()),
  handler: async (ctx, args) => {
    return await ctx.db.get(args.resourceId);
  },
});

// Create a new resource
export const createResource = mutation({
  args: {
    tenderId: v.id("tenders"),
    userId: v.string(),
    name: v.string(),
    quantity: v.number(),
    unit: v.string(),
    vendor: v.optional(v.string()),
    cost: v.optional(v.number()),
    currency: v.optional(v.string()),
    expectedArrival: v.number(),
    status: v.union(
      v.literal("pending"),
      v.literal("ordered"),
      v.literal("in-transit"),
      v.literal("received"),
      v.literal("delayed")
    ),
    milestoneThreat: v.optional(v.string()),
  },
  returns: v.id("resources"),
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

    return await ctx.db.insert("resources", {
      tenderId: args.tenderId,
      userId: args.userId,
      name: args.name,
      quantity: args.quantity,
      unit: args.unit,
      vendor: args.vendor,
      cost: args.cost,
      currency: args.currency,
      expectedArrival: args.expectedArrival,
      status: args.status,
      milestoneThreat: args.milestoneThreat,
    });
  },
});

// Update a resource
export const updateResource = mutation({
  args: {
    resourceId: v.id("resources"),
    userId: v.string(),
    name: v.optional(v.string()),
    quantity: v.optional(v.number()),
    unit: v.optional(v.string()),
    vendor: v.optional(v.union(v.string(), v.null())),
    cost: v.optional(v.union(v.number(), v.null())),
    currency: v.optional(v.union(v.string(), v.null())),
    expectedArrival: v.optional(v.number()),
    status: v.optional(
      v.union(
        v.literal("pending"),
        v.literal("ordered"),
        v.literal("in-transit"),
        v.literal("received"),
        v.literal("delayed")
      )
    ),
    milestoneThreat: v.optional(v.union(v.string(), v.null())),
  },
  returns: v.id("resources"),
  handler: async (ctx, args) => {
    const resource = await ctx.db.get(args.resourceId);
    if (!resource) {
      throw new Error("Resource not found");
    }

    // Verify user owns this resource
    if (resource.userId !== args.userId) {
      throw new Error("Unauthorized");
    }

    const { resourceId, userId, ...restArgs } = args;
    const updateData: Record<string, unknown> = {};

    // Only include fields that are explicitly provided
    if (restArgs.name !== undefined) updateData.name = restArgs.name;
    if (restArgs.quantity !== undefined) updateData.quantity = restArgs.quantity;
    if (restArgs.unit !== undefined) updateData.unit = restArgs.unit;
    if (restArgs.vendor !== undefined)
      updateData.vendor = restArgs.vendor === null ? undefined : restArgs.vendor;
    if (restArgs.cost !== undefined)
      updateData.cost = restArgs.cost === null ? undefined : restArgs.cost;
    if (restArgs.currency !== undefined)
      updateData.currency = restArgs.currency === null ? undefined : restArgs.currency;
    if (restArgs.expectedArrival !== undefined) updateData.expectedArrival = restArgs.expectedArrival;
    if (restArgs.status !== undefined) updateData.status = restArgs.status;
    if (restArgs.milestoneThreat !== undefined)
      updateData.milestoneThreat = restArgs.milestoneThreat === null ? undefined : restArgs.milestoneThreat;

    await ctx.db.patch(resourceId, updateData);

    return resourceId;
  },
});

// Delete a resource
export const deleteResource = mutation({
  args: {
    resourceId: v.id("resources"),
    userId: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const resource = await ctx.db.get(args.resourceId);
    if (!resource) {
      throw new Error("Resource not found");
    }

    // Verify user owns this resource
    if (resource.userId !== args.userId) {
      throw new Error("Unauthorized");
    }

    await ctx.db.delete(args.resourceId);
    return null;
  },
});

// ==================== DELIVERABLES ====================

// Validator for deliverable return value
const deliverableReturnValidator = v.object({
  _id: v.id("deliverables"),
  _creationTime: v.number(),
  tenderId: v.id("tenders"),
  userId: v.string(),
  title: v.string(),
  plannedDate: v.number(),
  deliveredDate: v.optional(v.number()),
  status: v.union(
    v.literal("pending"),
    v.literal("delivered"),
    v.literal("overdue"),
    v.literal("at-risk")
  ),
  deliveryProofLink: v.optional(v.string()),
});

// Get all deliverables for a tender
export const getDeliverablesByTender = query({
  args: {
    tenderId: v.id("tenders"),
  },
  returns: v.array(deliverableReturnValidator),
  handler: async (ctx, args) => {
    const deliverables = await ctx.db
      .query("deliverables")
      .withIndex("by_tenderId", (q) => q.eq("tenderId", args.tenderId))
      .order("desc")
      .collect();

    return deliverables;
  },
});

// Get a single deliverable by ID
export const getDeliverable = query({
  args: {
    deliverableId: v.id("deliverables"),
  },
  returns: v.union(deliverableReturnValidator, v.null()),
  handler: async (ctx, args) => {
    return await ctx.db.get(args.deliverableId);
  },
});

// Create a new deliverable
export const createDeliverable = mutation({
  args: {
    tenderId: v.id("tenders"),
    userId: v.string(),
    title: v.string(),
    plannedDate: v.number(),
    deliveredDate: v.optional(v.number()),
    status: v.union(
      v.literal("pending"),
      v.literal("delivered"),
      v.literal("overdue"),
      v.literal("at-risk")
    ),
    deliveryProofLink: v.optional(v.string()),
  },
  returns: v.id("deliverables"),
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

    return await ctx.db.insert("deliverables", {
      tenderId: args.tenderId,
      userId: args.userId,
      title: args.title,
      plannedDate: args.plannedDate,
      deliveredDate: args.deliveredDate,
      status: args.status,
      deliveryProofLink: args.deliveryProofLink,
    });
  },
});

// Update a deliverable
export const updateDeliverable = mutation({
  args: {
    deliverableId: v.id("deliverables"),
    userId: v.string(),
    title: v.optional(v.string()),
    plannedDate: v.optional(v.number()),
    deliveredDate: v.optional(v.union(v.number(), v.null())),
    status: v.optional(
      v.union(
        v.literal("pending"),
        v.literal("delivered"),
        v.literal("overdue"),
        v.literal("at-risk")
      )
    ),
    deliveryProofLink: v.optional(v.union(v.string(), v.null())),
  },
  returns: v.id("deliverables"),
  handler: async (ctx, args) => {
    const deliverable = await ctx.db.get(args.deliverableId);
    if (!deliverable) {
      throw new Error("Deliverable not found");
    }

    // Verify user owns this deliverable
    if (deliverable.userId !== args.userId) {
      throw new Error("Unauthorized");
    }

    const { deliverableId, userId, ...restArgs } = args;
    const updateData: Record<string, unknown> = {};

    // Only include fields that are explicitly provided
    if (restArgs.title !== undefined) updateData.title = restArgs.title;
    if (restArgs.plannedDate !== undefined) updateData.plannedDate = restArgs.plannedDate;
    if (restArgs.deliveredDate !== undefined)
      updateData.deliveredDate = restArgs.deliveredDate === null ? undefined : restArgs.deliveredDate;
    if (restArgs.status !== undefined) updateData.status = restArgs.status;
    if (restArgs.deliveryProofLink !== undefined)
      updateData.deliveryProofLink = restArgs.deliveryProofLink === null ? undefined : restArgs.deliveryProofLink;

    await ctx.db.patch(deliverableId, updateData);

    return deliverableId;
  },
});

// Delete a deliverable
export const deleteDeliverable = mutation({
  args: {
    deliverableId: v.id("deliverables"),
    userId: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const deliverable = await ctx.db.get(args.deliverableId);
    if (!deliverable) {
      throw new Error("Deliverable not found");
    }

    // Verify user owns this deliverable
    if (deliverable.userId !== args.userId) {
      throw new Error("Unauthorized");
    }

    await ctx.db.delete(args.deliverableId);
    return null;
  },
});

// ==================== CLIENT CONTACTS ====================

// Validator for client contact return value
const clientContactReturnValidator = v.object({
  _id: v.id("clientContacts"),
  _creationTime: v.number(),
  tenderId: v.id("tenders"),
  userId: v.string(),
  name: v.string(),
  role: v.string(),
  email: v.optional(v.string()),
  phone: v.optional(v.string()),
  lastInteraction: v.number(),
  pendingRequirements: v.optional(v.array(v.string())),
  pendingDeadline: v.optional(v.number()),
});

// Get all client contacts for a tender
export const getClientContactsByTender = query({
  args: {
    tenderId: v.id("tenders"),
  },
  returns: v.array(clientContactReturnValidator),
  handler: async (ctx, args) => {
    const contacts = await ctx.db
      .query("clientContacts")
      .withIndex("by_tenderId", (q) => q.eq("tenderId", args.tenderId))
      .order("desc")
      .collect();

    return contacts;
  },
});

// Get a single client contact by ID
export const getClientContact = query({
  args: {
    contactId: v.id("clientContacts"),
  },
  returns: v.union(clientContactReturnValidator, v.null()),
  handler: async (ctx, args) => {
    return await ctx.db.get(args.contactId);
  },
});

// Create a new client contact
export const createClientContact = mutation({
  args: {
    tenderId: v.id("tenders"),
    userId: v.string(),
    name: v.string(),
    role: v.string(),
    email: v.optional(v.string()),
    phone: v.optional(v.string()),
    lastInteraction: v.number(),
    pendingRequirements: v.optional(v.array(v.string())),
    pendingDeadline: v.optional(v.number()),
  },
  returns: v.id("clientContacts"),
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

    return await ctx.db.insert("clientContacts", {
      tenderId: args.tenderId,
      userId: args.userId,
      name: args.name,
      role: args.role,
      email: args.email,
      phone: args.phone,
      lastInteraction: args.lastInteraction,
      pendingRequirements: args.pendingRequirements,
      pendingDeadline: args.pendingDeadline,
    });
  },
});

// Update a client contact
export const updateClientContact = mutation({
  args: {
    contactId: v.id("clientContacts"),
    userId: v.string(),
    name: v.optional(v.string()),
    role: v.optional(v.string()),
    email: v.optional(v.union(v.string(), v.null())),
    phone: v.optional(v.union(v.string(), v.null())),
    lastInteraction: v.optional(v.number()),
    pendingRequirements: v.optional(v.union(v.array(v.string()), v.null())),
    pendingDeadline: v.optional(v.union(v.number(), v.null())),
  },
  returns: v.id("clientContacts"),
  handler: async (ctx, args) => {
    const contact = await ctx.db.get(args.contactId);
    if (!contact) {
      throw new Error("Contact not found");
    }

    // Verify user owns this contact
    if (contact.userId !== args.userId) {
      throw new Error("Unauthorized");
    }

    const { contactId, userId, ...restArgs } = args;
    const updateData: Record<string, unknown> = {};

    // Only include fields that are explicitly provided
    if (restArgs.name !== undefined) updateData.name = restArgs.name;
    if (restArgs.role !== undefined) updateData.role = restArgs.role;
    if (restArgs.email !== undefined)
      updateData.email = restArgs.email === null ? undefined : restArgs.email;
    if (restArgs.phone !== undefined)
      updateData.phone = restArgs.phone === null ? undefined : restArgs.phone;
    if (restArgs.lastInteraction !== undefined)
      updateData.lastInteraction = restArgs.lastInteraction;
    if (restArgs.pendingRequirements !== undefined)
      updateData.pendingRequirements =
        restArgs.pendingRequirements === null ? undefined : restArgs.pendingRequirements;
    if (restArgs.pendingDeadline !== undefined)
      updateData.pendingDeadline =
        restArgs.pendingDeadline === null ? undefined : restArgs.pendingDeadline;

    await ctx.db.patch(contactId, updateData);

    return contactId;
  },
});

// Delete a client contact
export const deleteClientContact = mutation({
  args: {
    contactId: v.id("clientContacts"),
    userId: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const contact = await ctx.db.get(args.contactId);
    if (!contact) {
      throw new Error("Contact not found");
    }

    // Verify user owns this contact
    if (contact.userId !== args.userId) {
      throw new Error("Unauthorized");
    }

    await ctx.db.delete(args.contactId);
    return null;
  },
});

// ==================== ISSUES & RISKS ====================

// Validator for issue/risk return value
const issueRiskReturnValidator = v.object({
  _id: v.id("issuesRisks"),
  _creationTime: v.number(),
  tenderId: v.id("tenders"),
  userId: v.string(),
  title: v.string(),
  type: v.union(v.literal("issue"), v.literal("risk")),
  severity: v.union(
    v.literal("low"),
    v.literal("medium"),
    v.literal("high"),
    v.literal("critical")
  ),
  owner: v.string(),
  mitigation: v.optional(v.string()),
  status: v.union(
    v.literal("open"),
    v.literal("mitigated"),
    v.literal("resolved"),
    v.literal("closed")
  ),
  score: v.optional(v.number()),
});

// Get all issues/risks for a tender
export const getIssuesRisksByTender = query({
  args: {
    tenderId: v.id("tenders"),
  },
  returns: v.array(issueRiskReturnValidator),
  handler: async (ctx, args) => {
    const issuesRisks = await ctx.db
      .query("issuesRisks")
      .withIndex("by_tenderId", (q) => q.eq("tenderId", args.tenderId))
      .order("desc")
      .collect();

    return issuesRisks;
  },
});

// Get a single issue/risk by ID
export const getIssueRisk = query({
  args: {
    issueRiskId: v.id("issuesRisks"),
  },
  returns: v.union(issueRiskReturnValidator, v.null()),
  handler: async (ctx, args) => {
    return await ctx.db.get(args.issueRiskId);
  },
});

// Create a new issue/risk
export const createIssueRisk = mutation({
  args: {
    tenderId: v.id("tenders"),
    userId: v.string(),
    title: v.string(),
    type: v.union(v.literal("issue"), v.literal("risk")),
    severity: v.union(
      v.literal("low"),
      v.literal("medium"),
      v.literal("high"),
      v.literal("critical")
    ),
    owner: v.string(),
    mitigation: v.optional(v.string()),
    status: v.union(
      v.literal("open"),
      v.literal("mitigated"),
      v.literal("resolved"),
      v.literal("closed")
    ),
    score: v.optional(v.number()),
  },
  returns: v.id("issuesRisks"),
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

    return await ctx.db.insert("issuesRisks", {
      tenderId: args.tenderId,
      userId: args.userId,
      title: args.title,
      type: args.type,
      severity: args.severity,
      owner: args.owner,
      mitigation: args.mitigation,
      status: args.status,
      score: args.score,
    });
  },
});

// Update an issue/risk
export const updateIssueRisk = mutation({
  args: {
    issueRiskId: v.id("issuesRisks"),
    userId: v.string(),
    title: v.optional(v.string()),
    type: v.optional(v.union(v.literal("issue"), v.literal("risk"))),
    severity: v.optional(
      v.union(
        v.literal("low"),
        v.literal("medium"),
        v.literal("high"),
        v.literal("critical")
      )
    ),
    owner: v.optional(v.string()),
    mitigation: v.optional(v.union(v.string(), v.null())),
    status: v.optional(
      v.union(
        v.literal("open"),
        v.literal("mitigated"),
        v.literal("resolved"),
        v.literal("closed")
      )
    ),
    score: v.optional(v.union(v.number(), v.null())),
  },
  returns: v.id("issuesRisks"),
  handler: async (ctx, args) => {
    const issueRisk = await ctx.db.get(args.issueRiskId);
    if (!issueRisk) {
      throw new Error("Issue/Risk not found");
    }

    // Verify user owns this issue/risk
    if (issueRisk.userId !== args.userId) {
      throw new Error("Unauthorized");
    }

    const { issueRiskId, userId, ...restArgs } = args;
    const updateData: Record<string, unknown> = {};

    // Only include fields that are explicitly provided
    if (restArgs.title !== undefined) updateData.title = restArgs.title;
    if (restArgs.type !== undefined) updateData.type = restArgs.type;
    if (restArgs.severity !== undefined) updateData.severity = restArgs.severity;
    if (restArgs.owner !== undefined) updateData.owner = restArgs.owner;
    if (restArgs.mitigation !== undefined)
      updateData.mitigation = restArgs.mitigation === null ? undefined : restArgs.mitigation;
    if (restArgs.status !== undefined) updateData.status = restArgs.status;
    if (restArgs.score !== undefined)
      updateData.score = restArgs.score === null ? undefined : restArgs.score;

    await ctx.db.patch(issueRiskId, updateData);

    return issueRiskId;
  },
});

// Delete an issue/risk
export const deleteIssueRisk = mutation({
  args: {
    issueRiskId: v.id("issuesRisks"),
    userId: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const issueRisk = await ctx.db.get(args.issueRiskId);
    if (!issueRisk) {
      throw new Error("Issue/Risk not found");
    }

    // Verify user owns this issue/risk
    if (issueRisk.userId !== args.userId) {
      throw new Error("Unauthorized");
    }

    await ctx.db.delete(args.issueRiskId);
    return null;
  },
});

