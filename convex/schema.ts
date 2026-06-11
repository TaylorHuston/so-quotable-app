import { authTables } from "@convex-dev/auth/server";
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

const personStatus = v.union(
  v.literal("draft"),
  v.literal("published"),
  v.literal("archived"),
);

const quoteStatus = v.union(
  v.literal("unverified"),
  v.literal("verified"),
  v.literal("disputed"),
  v.literal("rejected"),
);

const sourceType = v.union(
  v.literal("book"),
  v.literal("article"),
  v.literal("video"),
  v.literal("speech"),
  v.literal("interview"),
  v.literal("website"),
  v.literal("other"),
);

const quoteSourceVerificationStatus = v.union(
  v.literal("supports"),
  v.literal("disputes"),
  v.literal("inconclusive"),
);

const personImageStatus = v.union(
  v.literal("draft"),
  v.literal("approved"),
  v.literal("rejected"),
);

const quoteImageStatus = v.union(
  v.literal("draft"),
  v.literal("rendered"),
  v.literal("failed"),
  v.literal("archived"),
);

const quoteImageConfig = v.object({
  format: v.optional(
    v.union(v.literal("square"), v.literal("story"), v.literal("wide")),
  ),
  tone: v.optional(v.string()),
  backgroundColor: v.optional(v.string()),
  textColor: v.optional(v.string()),
  accentColor: v.optional(v.string()),
  fontFamily: v.optional(v.string()),
  textAlign: v.optional(
    v.union(v.literal("left"), v.literal("center"), v.literal("right")),
  ),
});

// The schema is normally optional, but Convex Auth
// requires indexes defined on `authTables`.
export default defineSchema({
  ...authTables,
  users: defineTable({
    name: v.optional(v.string()),
    image: v.optional(v.string()),
    email: v.optional(v.string()),
    emailVerificationTime: v.optional(v.number()),
    phone: v.optional(v.string()),
    phoneVerificationTime: v.optional(v.number()),
    isAnonymous: v.optional(v.boolean()),
    isAdmin: v.optional(v.boolean()),
  })
    .index("email", ["email"])
    .index("phone", ["phone"]),
  messages: defineTable({
    userId: v.id("users"),
    body: v.string(),
  }),
  people: defineTable({
    displayName: v.string(),
    slug: v.string(),
    description: v.optional(v.string()),
    birthYear: v.optional(v.number()),
    deathYear: v.optional(v.number()),
    status: personStatus,
    createdByUserId: v.optional(v.id("users")),
    reviewedByUserId: v.optional(v.id("users")),
    reviewedAt: v.optional(v.number()),
  })
    .index("by_slug", ["slug"])
    .index("by_status", ["status"])
    .index("by_status_and_displayName", ["status", "displayName"])
    .index("by_displayName", ["displayName"]),
  quotes: defineTable({
    personId: v.id("people"),
    text: v.string(),
    normalizedText: v.string(),
    status: quoteStatus,
    createdByUserId: v.optional(v.id("users")),
    reviewedByUserId: v.optional(v.id("users")),
    reviewedAt: v.optional(v.number()),
  })
    .index("by_personId", ["personId"])
    .index("by_status", ["status"])
    .index("by_personId_and_status", ["personId", "status"])
    .index("by_normalizedText", ["normalizedText"]),
  sources: defineTable({
    title: v.string(),
    type: sourceType,
    url: v.optional(v.string()),
    archiveUrl: v.optional(v.string()),
    publisher: v.optional(v.string()),
    author: v.optional(v.string()),
    publishedAt: v.optional(v.number()),
    createdByUserId: v.optional(v.id("users")),
  })
    .index("by_type", ["type"])
    .index("by_url", ["url"])
    .index("by_title", ["title"]),
  quoteSources: defineTable({
    quoteId: v.id("quotes"),
    sourceId: v.id("sources"),
    citationText: v.optional(v.string()),
    page: v.optional(v.string()),
    timestamp: v.optional(v.string()),
    excerpt: v.optional(v.string()),
    verificationStatus: quoteSourceVerificationStatus,
    notes: v.optional(v.string()),
    verifiedByUserId: v.optional(v.id("users")),
    verifiedAt: v.optional(v.number()),
  })
    .index("by_quoteId", ["quoteId"])
    .index("by_sourceId", ["sourceId"])
    .index("by_quoteId_and_verificationStatus", [
      "quoteId",
      "verificationStatus",
    ]),
  personImages: defineTable({
    personId: v.id("people"),
    storageId: v.optional(v.id("_storage")),
    imageUrl: v.optional(v.string()),
    sourceUrl: v.optional(v.string()),
    originalFileName: v.optional(v.string()),
    mimeType: v.optional(
      v.union(
        v.literal("image/jpeg"),
        v.literal("image/png"),
        v.literal("image/webp"),
      ),
    ),
    byteSize: v.optional(v.number()),
    width: v.optional(v.number()),
    height: v.optional(v.number()),
    normalizedWidth: v.optional(v.number()),
    normalizedHeight: v.optional(v.number()),
    credit: v.optional(v.string()),
    license: v.optional(v.string()),
    status: personImageStatus,
    isPrimary: v.optional(v.boolean()),
    createdByUserId: v.optional(v.id("users")),
    reviewedByUserId: v.optional(v.id("users")),
    reviewedAt: v.optional(v.number()),
  })
    .index("by_personId", ["personId"])
    .index("by_personId_and_status", ["personId", "status"])
    .index("by_personId_and_isPrimary", ["personId", "isPrimary"]),
  quoteImages: defineTable({
    userId: v.id("users"),
    personId: v.id("people"),
    quoteId: v.id("quotes"),
    personImageId: v.optional(v.id("personImages")),
    renderedImageStorageId: v.optional(v.id("_storage")),
    templateKey: v.optional(v.string()),
    config: quoteImageConfig,
    status: quoteImageStatus,
  })
    .index("by_userId", ["userId"])
    .index("by_quoteId", ["quoteId"])
    .index("by_personId", ["personId"])
    .index("by_userId_and_status", ["userId", "status"]),
});
