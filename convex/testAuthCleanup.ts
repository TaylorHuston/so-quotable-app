import { v } from "convex/values";
import { mutation } from "./_generated/server";

const testEmailPattern = /^sq002-e2e\+[^@]+@example\.test$/;

export const cleanupSq002TestAccount = mutation({
  args: {
    email: v.string(),
  },
  handler: async (ctx, args) => {
    if (!testEmailPattern.test(args.email)) {
      throw new Error("Refusing to clean up non-SQ-002 test account");
    }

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
