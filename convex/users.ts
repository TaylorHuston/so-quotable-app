import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import {
  internalQuery,
  mutation,
  query,
  type MutationCtx,
  type QueryCtx,
} from "./_generated/server";

const defaultAdminUserLimit = 50;
const maxAdminUserLimit = 100;

type AuthCtx = QueryCtx | MutationCtx;

function getConfiguredAdminEmails() {
  return new Set(
    (process.env.ADMIN_EMAIL_ALLOWLIST ?? "")
      .split(",")
      .map((email) => email.trim().toLowerCase())
      .filter((email) => email.length > 0),
  );
}

function canClaimConfiguredAdmin(user: Awaited<ReturnType<typeof getCurrentUser>>) {
  const email = user.email?.trim().toLowerCase();
  if (email === undefined || email.length === 0) {
    return false;
  }

  return getConfiguredAdminEmails().has(email);
}

async function getCurrentUser(ctx: AuthCtx) {
  const userId = await getAuthUserId(ctx);
  if (userId === null) {
    throw new Error("Not signed in");
  }

  const user = await ctx.db.get(userId);
  if (user === null) {
    throw new Error("User was deleted");
  }

  return user;
}

export async function requireAdmin(ctx: AuthCtx) {
  const user = await getCurrentUser(ctx);
  if (user.isAdmin !== true) {
    throw new Error("Not authorized");
  }

  return user;
}

function toPublicUser(user: Awaited<ReturnType<typeof getCurrentUser>>) {
  return {
    _id: user._id,
    _creationTime: user._creationTime,
    email: user.email ?? null,
    name: user.name ?? null,
    isAdmin: user.isAdmin === true,
    canClaimAdmin: user.isAdmin !== true && canClaimConfiguredAdmin(user),
  };
}

export const viewer = query({
  args: {},
  handler: async (ctx) => {
    return await getCurrentUser(ctx);
  },
});

export const viewerAdminStatus = query({
  args: {},
  handler: async (ctx) => {
    const user = await getCurrentUser(ctx);

    return toPublicUser(user);
  },
});

export const listForAdmin = query({
  args: {
    limit: v.optional(v.number()),
    forceFailureForTest: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const currentAdmin = await requireAdmin(ctx);

    if (
      args.forceFailureForTest === true &&
      process.env.TEST_ADMIN_HELPERS_ENABLED === "true"
    ) {
      throw new Error("Forced SQ-003 admin list failure.");
    }

    const limit = Math.max(
      1,
      Math.min(args.limit ?? defaultAdminUserLimit, maxAdminUserLimit),
    );
    const users = await ctx.db.query("users").order("asc").take(limit);
    const currentAdminIsListed = users.some(
      (user) => user._id === currentAdmin._id,
    );

    if (currentAdminIsListed) {
      return users.map(toPublicUser);
    }

    const usersWithCurrentAdmin =
      users.length < limit
        ? [...users, currentAdmin]
        : [...users.slice(0, Math.max(0, limit - 1)), currentAdmin];

    return usersWithCurrentAdmin.map(toPublicUser);
  },
});

export const claimConfiguredAdmin = mutation({
  args: {},
  handler: async (ctx) => {
    const user = await getCurrentUser(ctx);

    if (user.isAdmin === true) {
      return toPublicUser(user);
    }

    if (!canClaimConfiguredAdmin(user)) {
      throw new Error("This account is not configured for admin access.");
    }

    await ctx.db.patch(user._id, { isAdmin: true });

    const updatedUser = await ctx.db.get(user._id);
    if (updatedUser === null) {
      throw new Error("User was deleted");
    }

    return toPublicUser(updatedUser);
  },
});

export const currentAdminForInternal = internalQuery({
  args: {},
  handler: async (ctx) => {
    const user = await requireAdmin(ctx);

    return {
      _id: user._id,
    };
  },
});
