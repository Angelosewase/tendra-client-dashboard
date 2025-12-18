import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { Id } from "./_generated/dataModel";

// Get user profile by userId
export const getUserProfile = query({
  args: { userId: v.string() },
  returns: v.union(
    v.object({
      _id: v.id("userProfiles"),
      _creationTime: v.number(),
      userId: v.string(),
      firstName: v.optional(v.string()),
      lastName: v.optional(v.string()),
      email: v.optional(v.string()),
      phoneNumber: v.optional(v.string()),
      bio: v.optional(v.string()),
      avatar: v.optional(v.string()),
      company: v.optional(v.string()),
      jobTitle: v.optional(v.string()),
      location: v.optional(v.string()),
      website: v.optional(v.string()),
      timezone: v.optional(v.string()),
      language: v.optional(v.string()),
    }),
    v.null()
  ),
  handler: async (ctx, args) => {
    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .first();
    return profile || null;
  },
});

// Create or update user profile
export const upsertUserProfile = mutation({
  args: {
    userId: v.string(),
    firstName: v.optional(v.string()),
    lastName: v.optional(v.string()),
    email: v.optional(v.string()),
    phoneNumber: v.optional(v.string()),
    bio: v.optional(v.string()),
    avatar: v.optional(v.string()),
    company: v.optional(v.string()),
    jobTitle: v.optional(v.string()),
    location: v.optional(v.string()),
    website: v.optional(v.string()),
    timezone: v.optional(v.string()),
    language: v.optional(v.string()),
  },
  returns: v.id("userProfiles"),
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("userProfiles")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .first();

    const profileData = {
      userId: args.userId,
      firstName: args.firstName,
      lastName: args.lastName,
      email: args.email,
      phoneNumber: args.phoneNumber,
      bio: args.bio,
      avatar: args.avatar,
      company: args.company,
      jobTitle: args.jobTitle,
      location: args.location,
      website: args.website,
      timezone: args.timezone,
      language: args.language,
    };

    if (existing) {
      await ctx.db.patch(existing._id, profileData);
      return existing._id;
    } else {
      return await ctx.db.insert("userProfiles", profileData);
    }
  },
});

