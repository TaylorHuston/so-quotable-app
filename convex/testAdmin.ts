import { v } from "convex/values";
import { mutation } from "./_generated/server";

const sq003EmailPattern = /^sq003-e2e\+[^@]+@example\.test$/;

function assertSq003Email(email: string) {
  if (!sq003EmailPattern.test(email)) {
    throw new Error("Refusing to mutate non-SQ-003 test account");
  }
}

export const cleanupSq003TestAccount = mutation({
  args: {
    email: v.string(),
  },
  handler: async (ctx, args) => {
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
