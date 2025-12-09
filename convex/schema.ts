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
});

