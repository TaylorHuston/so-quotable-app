import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

const sq003EmailPattern = /^sq003-e2e\+[^@]+@example\.test$/;
const sq004EmailPattern = /^sq004-e2e\+[^@]+@example\.test$/;
const sq005EmailPattern = /^sq005-e2e\+[^@]+@example\.test$/;
const sq006EmailPattern = /^sq006-e2e\+[^@]+@example\.test$/;
const sq007EmailPattern = /^sq007-e2e\+[^@]+@example\.test$/;
const sq004PersonSlugPattern = /^sq004-e2e-[a-z0-9-]+$/;
const sq005PersonSlugPattern = /^sq005-e2e-[a-z0-9-]+$/;
const sq006PersonSlugPattern = /^sq006-e2e-[a-z0-9-]+$/;
const sq007PersonSlugPattern = /^sq007-e2e-[a-z0-9-]+$/;
const maxSq003FillerUsers = 60;

function assertTestAdminHelpersEnabled() {
  if (process.env.TEST_ADMIN_HELPERS_ENABLED !== "true") {
    throw new Error("Test admin helpers are only available on dev deployments");
  }
}

function assertSq003Email(email: string) {
  if (!sq003EmailPattern.test(email)) {
    throw new Error("Refusing to mutate non-SQ-003 test account");
  }
}

function assertSq004Email(email: string) {
  if (!sq004EmailPattern.test(email)) {
    throw new Error("Refusing to mutate non-SQ-004 test account");
  }
}

function assertSq005Email(email: string) {
  if (!sq005EmailPattern.test(email)) {
    throw new Error("Refusing to mutate non-SQ-005 test account");
  }
}

function assertSq006Email(email: string) {
  if (!sq006EmailPattern.test(email)) {
    throw new Error("Refusing to mutate non-SQ-006 test account");
  }
}

function assertSq007Email(email: string) {
  if (!sq007EmailPattern.test(email)) {
    throw new Error("Refusing to mutate non-SQ-007 test account");
  }
}

function assertSq004PersonSlug(slug: string) {
  if (!sq004PersonSlugPattern.test(slug)) {
    throw new Error("Refusing to mutate non-SQ-004 test Person");
  }
}

function assertSq005PersonSlug(slug: string) {
  if (!sq005PersonSlugPattern.test(slug)) {
    throw new Error("Refusing to mutate non-SQ-005 test Person");
  }
}

function assertSq006PersonSlug(slug: string) {
  if (!sq006PersonSlugPattern.test(slug)) {
    throw new Error("Refusing to mutate non-SQ-006 test Person");
  }
}

function assertSq007PersonSlug(slug: string) {
  if (!sq007PersonSlugPattern.test(slug)) {
    throw new Error("Refusing to mutate non-SQ-007 test Person");
  }
}

export const cleanupSq003TestAccount = mutation({
  args: {
    email: v.string(),
  },
  handler: async (ctx, args) => {
    assertTestAdminHelpersEnabled();
    assertSq003Email(args.email);

    const users = await ctx.db
      .query("users")
      .withIndex("email", (q) => q.eq("email", args.email))
      .collect();

    for (const user of users) {
      const accounts = await ctx.db
        .query("authAccounts")
        .withIndex("userIdAndProvider", (q) => q.eq("userId", user._id))
        .collect();

      for (const account of accounts) {
        const verificationCodes = await ctx.db
          .query("authVerificationCodes")
          .withIndex("accountId", (q) => q.eq("accountId", account._id))
          .collect();

        for (const verificationCode of verificationCodes) {
          await ctx.db.delete(verificationCode._id);
        }

        await ctx.db.delete(account._id);
      }

      const sessions = await ctx.db
        .query("authSessions")
        .withIndex("userId", (q) => q.eq("userId", user._id))
        .collect();

      for (const session of sessions) {
        const refreshTokens = await ctx.db
          .query("authRefreshTokens")
          .withIndex("sessionId", (q) => q.eq("sessionId", session._id))
          .collect();

        for (const refreshToken of refreshTokens) {
          await ctx.db.delete(refreshToken._id);
        }

        const verifiers = await ctx.db
          .query("authVerifiers")
          .filter((q) => q.eq(q.field("sessionId"), session._id))
          .collect();

        for (const verifier of verifiers) {
          await ctx.db.delete(verifier._id);
        }

        await ctx.db.delete(session._id);
      }

      await ctx.db.delete(user._id);
    }

    return { deletedUsers: users.length };
  },
});

export const markSq003TestAdmin = mutation({
  args: {
    email: v.string(),
  },
  handler: async (ctx, args) => {
    assertTestAdminHelpersEnabled();
    assertSq003Email(args.email);

    const users = await ctx.db
      .query("users")
      .withIndex("email", (q) => q.eq("email", args.email))
      .collect();

    if (users.length === 0) {
      throw new Error("SQ-003 test account was not found");
    }

    for (const user of users) {
      await ctx.db.patch(user._id, { isAdmin: true });
    }

    return { updatedUsers: users.length };
  },
});

export const seedSq003FillerUsers = mutation({
  args: {
    emails: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    assertTestAdminHelpersEnabled();

    if (args.emails.length > maxSq003FillerUsers) {
      throw new Error("Too many SQ-003 filler users requested");
    }

    let insertedUsers = 0;

    for (const email of args.emails) {
      assertSq003Email(email);

      const existingUsers = await ctx.db
        .query("users")
        .withIndex("email", (q) => q.eq("email", email))
        .take(1);

      if (existingUsers.length === 0) {
        await ctx.db.insert("users", {
          email,
          name: "SQ-003 filler user",
        });
        insertedUsers += 1;
      }
    }

    return { insertedUsers };
  },
});

export const cleanupSq004TestAccount = mutation({
  args: {
    email: v.string(),
  },
  handler: async (ctx, args) => {
    assertTestAdminHelpersEnabled();
    assertSq004Email(args.email);

    const users = await ctx.db
      .query("users")
      .withIndex("email", (q) => q.eq("email", args.email))
      .collect();

    for (const user of users) {
      const accounts = await ctx.db
        .query("authAccounts")
        .withIndex("userIdAndProvider", (q) => q.eq("userId", user._id))
        .collect();

      for (const account of accounts) {
        const verificationCodes = await ctx.db
          .query("authVerificationCodes")
          .withIndex("accountId", (q) => q.eq("accountId", account._id))
          .collect();

        for (const verificationCode of verificationCodes) {
          await ctx.db.delete(verificationCode._id);
        }

        await ctx.db.delete(account._id);
      }

      const sessions = await ctx.db
        .query("authSessions")
        .withIndex("userId", (q) => q.eq("userId", user._id))
        .collect();

      for (const session of sessions) {
        const refreshTokens = await ctx.db
          .query("authRefreshTokens")
          .withIndex("sessionId", (q) => q.eq("sessionId", session._id))
          .collect();

        for (const refreshToken of refreshTokens) {
          await ctx.db.delete(refreshToken._id);
        }

        const verifiers = await ctx.db
          .query("authVerifiers")
          .filter((q) => q.eq(q.field("sessionId"), session._id))
          .collect();

        for (const verifier of verifiers) {
          await ctx.db.delete(verifier._id);
        }

        await ctx.db.delete(session._id);
      }

      await ctx.db.delete(user._id);
    }

    return { deletedUsers: users.length };
  },
});

export const markSq004TestAdmin = mutation({
  args: {
    email: v.string(),
  },
  handler: async (ctx, args) => {
    assertTestAdminHelpersEnabled();
    assertSq004Email(args.email);

    const users = await ctx.db
      .query("users")
      .withIndex("email", (q) => q.eq("email", args.email))
      .collect();

    if (users.length === 0) {
      throw new Error("SQ-004 test account was not found");
    }

    for (const user of users) {
      await ctx.db.patch(user._id, { isAdmin: true });
    }

    return { updatedUsers: users.length };
  },
});

export const cleanupSq004TestPeople = mutation({
  args: {
    slugs: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    assertTestAdminHelpersEnabled();
    let archivedPeople = 0;

    for (const slug of args.slugs) {
      assertSq004PersonSlug(slug);

      const people = await ctx.db
        .query("people")
        .withIndex("by_slug", (q) => q.eq("slug", slug))
        .collect();

      for (const person of people) {
        await ctx.db.patch(person._id, { status: "archived" });
        archivedPeople += 1;
      }
    }

    return { archivedPeople };
  },
});

export const cleanupSq005TestAccount = mutation({
  args: {
    email: v.string(),
  },
  handler: async (ctx, args) => {
    assertTestAdminHelpersEnabled();
    assertSq005Email(args.email);

    const users = await ctx.db
      .query("users")
      .withIndex("email", (q) => q.eq("email", args.email))
      .collect();

    for (const user of users) {
      const accounts = await ctx.db
        .query("authAccounts")
        .withIndex("userIdAndProvider", (q) => q.eq("userId", user._id))
        .collect();

      for (const account of accounts) {
        const verificationCodes = await ctx.db
          .query("authVerificationCodes")
          .withIndex("accountId", (q) => q.eq("accountId", account._id))
          .collect();

        for (const verificationCode of verificationCodes) {
          await ctx.db.delete(verificationCode._id);
        }

        await ctx.db.delete(account._id);
      }

      const sessions = await ctx.db
        .query("authSessions")
        .withIndex("userId", (q) => q.eq("userId", user._id))
        .collect();

      for (const session of sessions) {
        const refreshTokens = await ctx.db
          .query("authRefreshTokens")
          .withIndex("sessionId", (q) => q.eq("sessionId", session._id))
          .collect();

        for (const refreshToken of refreshTokens) {
          await ctx.db.delete(refreshToken._id);
        }

        const verifiers = await ctx.db
          .query("authVerifiers")
          .filter((q) => q.eq(q.field("sessionId"), session._id))
          .collect();

        for (const verifier of verifiers) {
          await ctx.db.delete(verifier._id);
        }

        await ctx.db.delete(session._id);
      }

      await ctx.db.delete(user._id);
    }

    return { deletedUsers: users.length };
  },
});

export const markSq005TestAdmin = mutation({
  args: {
    email: v.string(),
  },
  handler: async (ctx, args) => {
    assertTestAdminHelpersEnabled();
    assertSq005Email(args.email);

    const users = await ctx.db
      .query("users")
      .withIndex("email", (q) => q.eq("email", args.email))
      .collect();

    if (users.length === 0) {
      throw new Error("SQ-005 test account was not found");
    }

    for (const user of users) {
      await ctx.db.patch(user._id, { isAdmin: true });
    }

    return { updatedUsers: users.length };
  },
});

export const cleanupSq005TestPeople = mutation({
  args: {
    slugs: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    assertTestAdminHelpersEnabled();
    let archivedPeople = 0;
    let deletedImageRecords = 0;
    let deletedStoredImages = 0;

    for (const slug of args.slugs) {
      assertSq005PersonSlug(slug);

      const people = await ctx.db
        .query("people")
        .withIndex("by_slug", (q) => q.eq("slug", slug))
        .collect();

      for (const person of people) {
        const personImages = await ctx.db
          .query("personImages")
          .withIndex("by_personId", (q) => q.eq("personId", person._id))
          .take(50);

        for (const personImage of personImages) {
          if (personImage.storageId !== undefined) {
            await ctx.storage.delete(personImage.storageId);
            deletedStoredImages += 1;
          }

          await ctx.db.delete(personImage._id);
          deletedImageRecords += 1;
        }

        await ctx.db.patch(person._id, { status: "archived" });
        archivedPeople += 1;
      }
    }

    return { archivedPeople, deletedImageRecords, deletedStoredImages };
  },
});

export const getSq005PersonImageSummary = query({
  args: {
    slug: v.string(),
  },
  handler: async (ctx, args) => {
    assertTestAdminHelpersEnabled();
    assertSq005PersonSlug(args.slug);

    const people = await ctx.db
      .query("people")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .take(1);
    const person = people[0] ?? null;

    if (person === null) {
      return null;
    }

    const primaryImages = await ctx.db
      .query("personImages")
      .withIndex("by_personId_and_isPrimary", (q) =>
        q.eq("personId", person._id).eq("isPrimary", true),
      )
      .order("desc")
      .take(10);
    const primaryImage = primaryImages[0] ?? null;

    return {
      personId: person._id,
      primaryImageCount: primaryImages.length,
      primaryImage:
        primaryImage === null
          ? null
          : {
              imageId: primaryImage._id,
              originalFileName: primaryImage.originalFileName ?? null,
              mimeType: primaryImage.mimeType ?? null,
              byteSize: primaryImage.byteSize ?? null,
              width: primaryImage.width ?? null,
              height: primaryImage.height ?? null,
              normalizedWidth: primaryImage.normalizedWidth ?? null,
              normalizedHeight: primaryImage.normalizedHeight ?? null,
            },
    };
  },
});

export const cleanupSq006TestAccount = mutation({
  args: {
    email: v.string(),
  },
  handler: async (ctx, args) => {
    assertTestAdminHelpersEnabled();
    assertSq006Email(args.email);

    const users = await ctx.db
      .query("users")
      .withIndex("email", (q) => q.eq("email", args.email))
      .collect();

    for (const user of users) {
      const accounts = await ctx.db
        .query("authAccounts")
        .withIndex("userIdAndProvider", (q) => q.eq("userId", user._id))
        .collect();

      for (const account of accounts) {
        const verificationCodes = await ctx.db
          .query("authVerificationCodes")
          .withIndex("accountId", (q) => q.eq("accountId", account._id))
          .collect();

        for (const verificationCode of verificationCodes) {
          await ctx.db.delete(verificationCode._id);
        }

        await ctx.db.delete(account._id);
      }

      const sessions = await ctx.db
        .query("authSessions")
        .withIndex("userId", (q) => q.eq("userId", user._id))
        .collect();

      for (const session of sessions) {
        const refreshTokens = await ctx.db
          .query("authRefreshTokens")
          .withIndex("sessionId", (q) => q.eq("sessionId", session._id))
          .collect();

        for (const refreshToken of refreshTokens) {
          await ctx.db.delete(refreshToken._id);
        }

        const verifiers = await ctx.db
          .query("authVerifiers")
          .filter((q) => q.eq(q.field("sessionId"), session._id))
          .collect();

        for (const verifier of verifiers) {
          await ctx.db.delete(verifier._id);
        }

        await ctx.db.delete(session._id);
      }

      await ctx.db.delete(user._id);
    }

    return { deletedUsers: users.length };
  },
});

export const markSq006TestAdmin = mutation({
  args: {
    email: v.string(),
  },
  handler: async (ctx, args) => {
    assertTestAdminHelpersEnabled();
    assertSq006Email(args.email);

    const users = await ctx.db
      .query("users")
      .withIndex("email", (q) => q.eq("email", args.email))
      .collect();

    if (users.length === 0) {
      throw new Error("SQ-006 test account was not found");
    }

    for (const user of users) {
      await ctx.db.patch(user._id, { isAdmin: true });
    }

    return { updatedUsers: users.length };
  },
});

export const cleanupSq006TestPeople = mutation({
  args: {
    slugs: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    assertTestAdminHelpersEnabled();
    let archivedPeople = 0;

    for (const slug of args.slugs) {
      assertSq006PersonSlug(slug);

      const people = await ctx.db
        .query("people")
        .withIndex("by_slug", (q) => q.eq("slug", slug))
        .collect();

      for (const person of people) {
        await ctx.db.patch(person._id, { status: "archived" });
        archivedPeople += 1;
      }
    }

    return { archivedPeople };
  },
});

export const deleteSq006TestPeople = mutation({
  args: {
    slugs: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    assertTestAdminHelpersEnabled();
    let deletedPeople = 0;

    for (const slug of args.slugs) {
      assertSq006PersonSlug(slug);

      const people = await ctx.db
        .query("people")
        .withIndex("by_slug", (q) => q.eq("slug", slug))
        .collect();

      for (const person of people) {
        await ctx.db.delete(person._id);
        deletedPeople += 1;
      }
    }

    return { deletedPeople };
  },
});

export const getSq006PersonSummary = query({
  args: {
    slug: v.string(),
  },
  handler: async (ctx, args) => {
    assertTestAdminHelpersEnabled();
    assertSq006PersonSlug(args.slug);

    const people = await ctx.db
      .query("people")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .take(1);
    const person = people[0] ?? null;

    if (person === null) {
      return null;
    }

    return {
      personId: person._id,
      displayName: person.displayName,
      slug: person.slug,
      status: person.status,
    };
  },
});

export const cleanupSq007TestAccount = mutation({
  args: {
    email: v.string(),
  },
  handler: async (ctx, args) => {
    assertTestAdminHelpersEnabled();
    assertSq007Email(args.email);

    const users = await ctx.db
      .query("users")
      .withIndex("email", (q) => q.eq("email", args.email))
      .collect();

    for (const user of users) {
      const accounts = await ctx.db
        .query("authAccounts")
        .withIndex("userIdAndProvider", (q) => q.eq("userId", user._id))
        .collect();

      for (const account of accounts) {
        const verificationCodes = await ctx.db
          .query("authVerificationCodes")
          .withIndex("accountId", (q) => q.eq("accountId", account._id))
          .collect();

        for (const verificationCode of verificationCodes) {
          await ctx.db.delete(verificationCode._id);
        }

        await ctx.db.delete(account._id);
      }

      const sessions = await ctx.db
        .query("authSessions")
        .withIndex("userId", (q) => q.eq("userId", user._id))
        .collect();

      for (const session of sessions) {
        const refreshTokens = await ctx.db
          .query("authRefreshTokens")
          .withIndex("sessionId", (q) => q.eq("sessionId", session._id))
          .collect();

        for (const refreshToken of refreshTokens) {
          await ctx.db.delete(refreshToken._id);
        }

        const verifiers = await ctx.db
          .query("authVerifiers")
          .filter((q) => q.eq(q.field("sessionId"), session._id))
          .collect();

        for (const verifier of verifiers) {
          await ctx.db.delete(verifier._id);
        }

        await ctx.db.delete(session._id);
      }

      await ctx.db.delete(user._id);
    }

    return { deletedUsers: users.length };
  },
});

export const markSq007TestAdmin = mutation({
  args: {
    email: v.string(),
  },
  handler: async (ctx, args) => {
    assertTestAdminHelpersEnabled();
    assertSq007Email(args.email);

    const users = await ctx.db
      .query("users")
      .withIndex("email", (q) => q.eq("email", args.email))
      .collect();

    if (users.length === 0) {
      throw new Error("SQ-007 test account was not found");
    }

    for (const user of users) {
      await ctx.db.patch(user._id, { isAdmin: true });
    }

    return { updatedUsers: users.length };
  },
});

export const cleanupSq007TestPeople = mutation({
  args: {
    slugs: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    assertTestAdminHelpersEnabled();
    let archivedPeople = 0;
    let deletedImageRecords = 0;
    let deletedStoredImages = 0;

    for (const slug of args.slugs) {
      assertSq007PersonSlug(slug);

      const people = await ctx.db
        .query("people")
        .withIndex("by_slug", (q) => q.eq("slug", slug))
        .collect();

      for (const person of people) {
        const personImages = await ctx.db
          .query("personImages")
          .withIndex("by_personId", (q) => q.eq("personId", person._id))
          .take(50);

        for (const personImage of personImages) {
          if (personImage.storageId !== undefined) {
            await ctx.storage.delete(personImage.storageId);
            deletedStoredImages += 1;
          }

          await ctx.db.delete(personImage._id);
          deletedImageRecords += 1;
        }

        await ctx.db.patch(person._id, { status: "archived" });
        archivedPeople += 1;
      }
    }

    return { archivedPeople, deletedImageRecords, deletedStoredImages };
  },
});

export const getSq007PersonImageSummary = query({
  args: {
    slug: v.string(),
  },
  handler: async (ctx, args) => {
    assertTestAdminHelpersEnabled();
    assertSq007PersonSlug(args.slug);

    const people = await ctx.db
      .query("people")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .take(1);
    const person = people[0] ?? null;

    if (person === null) {
      return null;
    }

    const personImages = await ctx.db
      .query("personImages")
      .withIndex("by_personId", (q) => q.eq("personId", person._id))
      .order("desc")
      .take(10);
    const primaryImages = personImages.filter(
      (personImage) => personImage.isPrimary === true,
    );
    const primaryImage = primaryImages[0] ?? null;

    return {
      personId: person._id,
      displayName: person.displayName,
      slug: person.slug,
      status: person.status,
      imageCount: personImages.length,
      primaryImageCount: primaryImages.length,
      primaryImage:
        primaryImage === null
          ? null
          : {
              imageId: primaryImage._id,
              originalFileName: primaryImage.originalFileName ?? null,
              mimeType: primaryImage.mimeType ?? null,
              byteSize: primaryImage.byteSize ?? null,
              width: primaryImage.width ?? null,
              height: primaryImage.height ?? null,
              normalizedWidth: primaryImage.normalizedWidth ?? null,
              normalizedHeight: primaryImage.normalizedHeight ?? null,
            },
    };
  },
});
