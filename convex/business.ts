import {
  query,
  mutation,
  internalQuery,
  internalMutation,
  action,
} from "./_generated/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";

// Helper to get userId from token (used in actions)
async function getUserIdFromToken(
  token: string | null
): Promise<string | null> {
  if (!token) {
    return null;
  }
  try {
    const apiUrl =
      process.env.API_URL ||
      process.env.NEXT_PUBLIC_API_URL ||
      "http://localhost:3030/api";
    const response = await fetch(`${apiUrl}/auth/profile`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) return null;
    const user = await response.json();
    return user.user.id || user.user._id || null;
  } catch (error) {
    console.log("error getting user id from token", error);
    return null;
  }
}

// Internal query to get business by userId
export const getProfileInternal = internalQuery({
  args: { userId: v.string() },
  returns: v.union(
    v.object({
      _id: v.id("businesses"),
      _creationTime: v.number(),
      userId: v.string(),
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
    }),
    v.null()
  ),
  handler: async (ctx, args) => {
    const businesses = await ctx.db
      .query("businesses")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .collect();

    return businesses[0] || null;
  },
});

// Public action to get profile (accepts userId from client)
export const getProfile = action({
  args: { 
    token: v.optional(v.string()),
    userId: v.string(), // Required userId from client
  },
  returns: v.union(
    v.object({
      _id: v.id("businesses"),
      _creationTime: v.number(),
      userId: v.string(),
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
    }),
    v.null()
  ),
  handler: async (ctx, args) => {
    // Use userId directly from client (no server-side token validation needed)
    if (!args.userId) {
      throw new Error("UserId is required");
    }

    const result = (await ctx.runQuery(internal.business.getProfileInternal, {
      userId: args.userId,
    })) as any;
    return result;
  },
});

// Get business by ID (public query, no auth needed for now)
export const getBusiness = query({
  args: { id: v.id("businesses") },
  returns: v.union(
    v.object({
      _id: v.id("businesses"),
      _creationTime: v.number(),
      userId: v.string(),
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
    }),
    v.null()
  ),
  handler: async (ctx, args) => {
    const business = await ctx.db.get(args.id);
    return business;
  },
});

// Internal mutation to create business
export const createBusinessInternal = internalMutation({
  args: {
    userId: v.string(),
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
  },
  returns: v.id("businesses"),
  handler: async (ctx, args) => {
    const { userId, ...businessData } = args;

    // Check if business already exists
    const existing = await ctx.db
      .query("businesses")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .first();

    if (existing) {
      throw new Error("Business profile already exists");
    }

    const businessId = await ctx.db.insert("businesses", {
      userId,
      ...businessData,
    });

    return businessId;
  },
});

// Public action to create business
export const createBusiness = action({
  args: {
    token: v.optional(v.string()),
    userId: v.string(), // Required userId from client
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
  },
  returns: v.id("businesses"),
  handler: async (ctx, args) => {
    // Use userId directly from client
    if (!args.userId) {
      throw new Error("UserId is required");
    }

    const { token, userId, ...businessData } = args;
    const result = (await ctx.runMutation(
      internal.business.createBusinessInternal,
      {
        userId,
        ...businessData,
      }
    )) as any;
    return result;
  },
});

// Internal mutation to update business
export const updateBusinessInternal = internalMutation({
  args: {
    id: v.id("businesses"),
    userId: v.string(),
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
  },
  returns: v.id("businesses"),
  handler: async (ctx, args) => {
    const business = await ctx.db.get(args.id);
    if (!business) {
      throw new Error("Business not found");
    }

    if (business.userId !== args.userId) {
      throw new Error("Unauthorized");
    }

    const { id, userId, ...updateData } = args;
    await ctx.db.patch(id, updateData);

    return id;
  },
});

// Public action to update business
export const updateBusiness = action({
  args: {
    id: v.id("businesses"),
    token: v.optional(v.string()),
    userId: v.string(), // Required userId from client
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
  },
  returns: v.id("businesses"),
  handler: async (ctx, args) => {
    // Use userId directly from client
    if (!args.userId) {
      throw new Error("UserId is required");
    }

    const { token, userId, ...updateData } = args;
    const result = (await ctx.runMutation(
      internal.business.updateBusinessInternal,
      {
        ...updateData,
        userId,
      }
    )) as any;
    return result;
  },
});
