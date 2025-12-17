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

// File return validator
const fileReturnValidator = v.object({
  _id: v.id("files"),
  _creationTime: v.number(),
  tenderId: v.id("tenders"),
  businessId: v.id("businesses"),
  userId: v.string(),
  name: v.string(),
  originalName: v.string(),
  type: v.string(),
  format: v.string(),
  sizeInBytes: v.number(),
  externalFileId: v.string(),
  description: v.optional(v.string()),
  tags: v.optional(v.array(v.string())),
  uploadedBy: v.string(),
  version: v.optional(v.string()),
  isTrashed: v.boolean(),
  isActive: v.boolean(),
  uploadedAt: v.number(),
});

// List files for a tender with filtering and pagination
export const listFiles = query({
  args: {
    tenderId: v.id("tenders"),
    trashView: v.union(v.literal("all"), v.literal("active"), v.literal("trashed")),
    typeFilter: v.optional(v.string()),
    searchQuery: v.optional(v.string()),
    uploadedDateStart: v.optional(v.number()),
    uploadedDateEnd: v.optional(v.number()),
    paginationOpts: paginationOptsValidator,
  },
  returns: v.object({
    page: v.array(fileReturnValidator),
    isDone: v.boolean(),
    continueCursor: v.union(v.string(), v.null()),
  }),
  handler: async (ctx, args) => {
    // Get all files for the tender
    let query = ctx.db
      .query("files")
      .withIndex("by_tenderId", (q) => q.eq("tenderId", args.tenderId))
      .order("desc");

    const allFiles = await query.collect();

    // Apply filters
    const filteredFiles = allFiles.filter((file) => {
      // Trash view filter
      let matchesTrashView = true;
      if (args.trashView === "trashed") {
        matchesTrashView = file.isTrashed === true;
      } else if (args.trashView === "active") {
        matchesTrashView = file.isTrashed === false && file.isActive === true;
      } else if (args.trashView === "all") {
        matchesTrashView = true;
      }

      // Type filter
      const matchesType =
        !args.typeFilter ||
        args.typeFilter === "all" ||
        file.type.toLowerCase() === args.typeFilter.toLowerCase();

      // Search filter
      const searchLower = (args.searchQuery || "").toLowerCase();
      const matchesSearch =
        !searchLower ||
        file.name.toLowerCase().includes(searchLower) ||
        file.type.toLowerCase().includes(searchLower) ||
        file.format.toLowerCase().includes(searchLower) ||
        file.uploadedBy.toLowerCase().includes(searchLower) ||
        (file.description || "").toLowerCase().includes(searchLower) ||
        (file.tags || []).some((tag) => tag.toLowerCase().includes(searchLower));

      // Date filter
      const matchesDate =
        (!args.uploadedDateStart || file.uploadedAt >= args.uploadedDateStart) &&
        (!args.uploadedDateEnd || file.uploadedAt <= args.uploadedDateEnd);

      return matchesTrashView && matchesType && matchesSearch && matchesDate;
    });

    // Sort by upload date (descending)
    filteredFiles.sort((a, b) => b.uploadedAt - a.uploadedAt);

    // Manual pagination
    const numItems = args.paginationOpts.numItems;
    const cursor = args.paginationOpts.cursor;
    
    let startIdx = 0;
    if (cursor) {
      const parsed = parseInt(cursor, 10);
      if (!isNaN(parsed)) {
        startIdx = parsed;
      }
    }

    const endIdx = startIdx + numItems;
    const page = filteredFiles.slice(startIdx, endIdx);
    const isDone = endIdx >= filteredFiles.length;
    const continueCursor = isDone ? null : endIdx.toString();

    return {
      page,
      isDone,
      continueCursor,
    };
  },
});

// Get file by ID
export const getFile = query({
  args: { fileId: v.id("files") },
  returns: v.union(fileReturnValidator, v.null()),
  handler: async (ctx, args) => {
    const file = await ctx.db.get(args.fileId);
    return file;
  },
});

// Internal mutation to create file record
export const createFileInternal = internalMutation({
  args: {
    tenderId: v.id("tenders"),
    businessId: v.id("businesses"),
    userId: v.string(),
    name: v.string(),
    originalName: v.string(),
    type: v.string(),
    format: v.string(),
    sizeInBytes: v.number(),
    externalFileId: v.string(),
    description: v.optional(v.string()),
    tags: v.optional(v.array(v.string())),
    uploadedBy: v.string(),
    version: v.optional(v.string()),
  },
  returns: v.id("files"),
  handler: async (ctx, args) => {
    // Verify tender exists and belongs to user
    const tender = await ctx.db.get(args.tenderId);
    if (!tender) {
      throw new Error("Tender not found");
    }
    if (tender.userId !== args.userId) {
      throw new Error("Unauthorized");
    }

    // Verify business exists
    const business = await ctx.db.get(args.businessId);
    if (!business) {
      throw new Error("Business not found");
    }

    const fileId = await ctx.db.insert("files", {
      tenderId: args.tenderId,
      businessId: args.businessId,
      userId: args.userId,
      name: args.name,
      originalName: args.originalName,
      type: args.type,
      format: args.format,
      sizeInBytes: args.sizeInBytes,
      externalFileId: args.externalFileId,
      description: args.description,
      tags: args.tags,
      uploadedBy: args.uploadedBy,
      version: args.version,
      isTrashed: false,
      isActive: true,
      uploadedAt: Date.now(),
    });

    return fileId;
  },
});

// Action to create file (uploads to external service, then creates record in Convex)
export const createFile = action({
  args: {
    tenderId: v.id("tenders"),
    userId: v.string(),
    token: v.optional(v.string()),
    name: v.string(),
    originalName: v.string(),
    type: v.string(),
    format: v.string(),
    sizeInBytes: v.number(),
    externalFileId: v.string(), // File ID from external service after upload
    description: v.optional(v.string()),
    tags: v.optional(v.array(v.string())),
    uploadedBy: v.string(),
    version: v.optional(v.string()),
  },
  returns: v.id("files"),
  handler: async (ctx, args): Promise<Id<"files">> => {
    // Get business for user
    const business: {
      _id: Id<"businesses">;
      userId: string;
    } | null = await ctx.runQuery(internal.business.getProfileInternal, {
      userId: args.userId,
    });

    if (!business) {
      throw new Error("Business profile not found");
    }

    const fileId: Id<"files"> = await ctx.runMutation(internal.files.createFileInternal, {
      tenderId: args.tenderId,
      businessId: business._id,
      userId: args.userId,
      name: args.name,
      originalName: args.originalName,
      type: args.type,
      format: args.format,
      sizeInBytes: args.sizeInBytes,
      externalFileId: args.externalFileId,
      description: args.description,
      tags: args.tags,
      uploadedBy: args.uploadedBy,
      version: args.version,
    });

    return fileId;
  },
});

// Update file metadata
export const updateFile = mutation({
  args: {
    fileId: v.id("files"),
    userId: v.string(),
    name: v.optional(v.string()),
    description: v.optional(v.string()),
    tags: v.optional(v.array(v.string())),
    type: v.optional(v.string()),
  },
  returns: v.id("files"),
  handler: async (ctx, args) => {
    const file = await ctx.db.get(args.fileId);
    if (!file) {
      throw new Error("File not found");
    }

    if (file.userId !== args.userId) {
      throw new Error("Unauthorized");
    }

    const updateData: any = {};
    if (args.name !== undefined) updateData.name = args.name;
    if (args.description !== undefined) updateData.description = args.description;
    if (args.tags !== undefined) updateData.tags = args.tags;
    if (args.type !== undefined) updateData.type = args.type;

    await ctx.db.patch(args.fileId, updateData);
    return args.fileId;
  },
});

// Move file to trash
export const trashFile = mutation({
  args: {
    fileId: v.id("files"),
    userId: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const file = await ctx.db.get(args.fileId);
    if (!file) {
      throw new Error("File not found");
    }

    if (file.userId !== args.userId) {
      throw new Error("Unauthorized");
    }

    await ctx.db.patch(args.fileId, {
      isTrashed: true,
    });
    return null;
  },
});

// Restore file from trash
export const restoreFile = mutation({
  args: {
    fileId: v.id("files"),
    userId: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const file = await ctx.db.get(args.fileId);
    if (!file) {
      throw new Error("File not found");
    }

    if (file.userId !== args.userId) {
      throw new Error("Unauthorized");
    }

    await ctx.db.patch(args.fileId, {
      isTrashed: false,
    });
    return null;
  },
});

// Permanently delete file
export const deleteFile = mutation({
  args: {
    fileId: v.id("files"),
    userId: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const file = await ctx.db.get(args.fileId);
    if (!file) {
      throw new Error("File not found");
    }

    if (file.userId !== args.userId) {
      throw new Error("Unauthorized");
    }

    await ctx.db.delete(args.fileId);
    return null;
  },
});

// Bulk trash files
export const bulkTrashFiles = mutation({
  args: {
    fileIds: v.array(v.id("files")),
    userId: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    for (const fileId of args.fileIds) {
      const file = await ctx.db.get(fileId);
      if (!file) {
        continue;
      }

      if (file.userId !== args.userId) {
        throw new Error(`Unauthorized to trash file ${fileId}`);
      }

      await ctx.db.patch(fileId, {
        isTrashed: true,
      });
    }
    return null;
  },
});

// Bulk restore files
export const bulkRestoreFiles = mutation({
  args: {
    fileIds: v.array(v.id("files")),
    userId: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    for (const fileId of args.fileIds) {
      const file = await ctx.db.get(fileId);
      if (!file) {
        continue;
      }

      if (file.userId !== args.userId) {
        throw new Error(`Unauthorized to restore file ${fileId}`);
      }

      await ctx.db.patch(fileId, {
        isTrashed: false,
      });
    }
    return null;
  },
});

// Bulk delete files
export const bulkDeleteFiles = mutation({
  args: {
    fileIds: v.array(v.id("files")),
    userId: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    for (const fileId of args.fileIds) {
      const file = await ctx.db.get(fileId);
      if (!file) {
        continue;
      }

      if (file.userId !== args.userId) {
        throw new Error(`Unauthorized to delete file ${fileId}`);
      }

      await ctx.db.delete(fileId);
    }
    return null;
  },
});

// List files for a business (across all tenders)
export const listFilesByBusiness = query({
  args: {
    businessId: v.id("businesses"),
    trashView: v.union(v.literal("all"), v.literal("active"), v.literal("trashed")),
    typeFilter: v.optional(v.string()),
    searchQuery: v.optional(v.string()),
    paginationOpts: paginationOptsValidator,
  },
  returns: v.object({
    page: v.array(fileReturnValidator),
    isDone: v.boolean(),
    continueCursor: v.union(v.string(), v.null()),
  }),
  handler: async (ctx, args) => {
    // Get all files for the business
    let query = ctx.db
      .query("files")
      .withIndex("by_businessId", (q) => q.eq("businessId", args.businessId))
      .order("desc");

    const allFiles = await query.collect();

    // Apply filters
    const filteredFiles = allFiles.filter((file) => {
      // Trash view filter
      let matchesTrashView = true;
      if (args.trashView === "trashed") {
        matchesTrashView = file.isTrashed === true;
      } else if (args.trashView === "active") {
        matchesTrashView = file.isTrashed === false && file.isActive === true;
      } else if (args.trashView === "all") {
        matchesTrashView = true;
      }

      // Type filter
      const matchesType =
        !args.typeFilter ||
        args.typeFilter === "all" ||
        file.type.toLowerCase() === args.typeFilter.toLowerCase();

      // Search filter
      const searchLower = (args.searchQuery || "").toLowerCase();
      const matchesSearch =
        !searchLower ||
        file.name.toLowerCase().includes(searchLower) ||
        file.originalName.toLowerCase().includes(searchLower) ||
        file.type.toLowerCase().includes(searchLower) ||
        file.format.toLowerCase().includes(searchLower) ||
        file.uploadedBy.toLowerCase().includes(searchLower) ||
        (file.description || "").toLowerCase().includes(searchLower) ||
        (file.tags || []).some((tag) => tag.toLowerCase().includes(searchLower));

      return matchesTrashView && matchesType && matchesSearch;
    });

    // Sort by upload date (descending)
    filteredFiles.sort((a, b) => b.uploadedAt - a.uploadedAt);

    // Manual pagination
    const numItems = args.paginationOpts.numItems;
    const cursor = args.paginationOpts.cursor;
    
    let startIdx = 0;
    if (cursor) {
      const parsed = parseInt(cursor, 10);
      if (!isNaN(parsed)) {
        startIdx = parsed;
      }
    }

    const endIdx = startIdx + numItems;
    const page = filteredFiles.slice(startIdx, endIdx);
    const isDone = endIdx >= filteredFiles.length;
    const continueCursor = isDone ? null : endIdx.toString();

    return {
      page,
      isDone,
      continueCursor,
    };
  },
});

// Get available document types for a tender
export const getAvailableTypes = query({
  args: { tenderId: v.id("tenders") },
  returns: v.array(v.string()),
  handler: async (ctx, args) => {
    const files = await ctx.db
      .query("files")
      .withIndex("by_tenderId", (q) => q.eq("tenderId", args.tenderId))
      .collect();

    const types = new Set<string>();
    files.forEach((file) => {
      if (file.type) {
        types.add(file.type);
      }
    });

    return Array.from(types).sort((a, b) => a.localeCompare(b));
  },
});

