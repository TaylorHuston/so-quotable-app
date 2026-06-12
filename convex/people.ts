import { v } from "convex/values";
import type { Doc } from "./_generated/dataModel";
import { mutation, query } from "./_generated/server";
import { requireAdmin } from "./users";

const defaultAdminPeopleLimit = 100;
const maxAdminPeopleLimit = 200;
const maxDisplayNameLength = 120;

function normalizeDisplayName(displayName: string) {
  return displayName.trim().replace(/\s+/g, " ");
}

function slugify(displayName: string) {
  return normalizeDisplayName(displayName)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function validateDisplayName(displayName: string) {
  const normalized = normalizeDisplayName(displayName);

  if (normalized.length === 0) {
    throw new Error("Person name is required.");
  }

  if (normalized.length > maxDisplayNameLength) {
    throw new Error(
      `Person name must be ${maxDisplayNameLength} characters or fewer.`,
    );
  }

  const slug = slugify(normalized);
  if (slug.length === 0) {
    throw new Error("Person name must include letters or numbers.");
  }

  return { displayName: normalized, slug };
}

async function getPrimaryImageSummary(
  ctx: Parameters<typeof requireAdmin>[0],
  personId: Doc<"people">["_id"],
) {
  const primaryImages = await ctx.db
    .query("personImages")
    .withIndex("by_personId_and_isPrimary", (q) =>
      q.eq("personId", personId).eq("isPrimary", true),
    )
    .order("desc")
    .take(1);
  const primaryImage = primaryImages[0] ?? null;

  if (primaryImage === null) {
    return null;
  }

  return {
    _id: primaryImage._id,
    originalFileName: primaryImage.originalFileName ?? null,
    mimeType: primaryImage.mimeType ?? null,
    width: primaryImage.width ?? null,
    height: primaryImage.height ?? null,
    normalizedWidth: primaryImage.normalizedWidth ?? null,
    normalizedHeight: primaryImage.normalizedHeight ?? null,
  };
}

async function toPublicPerson(
  ctx: Parameters<typeof requireAdmin>[0],
  person: Doc<"people">,
) {
  return {
    _id: person._id,
    _creationTime: person._creationTime,
    displayName: person.displayName,
    slug: person.slug,
    status: person.status,
    primaryImage: await getPrimaryImageSummary(ctx, person._id),
  };
}

async function getSlugOwner(
  ctx: Parameters<typeof requireAdmin>[0],
  slug: string,
) {
  const matches = await ctx.db
    .query("people")
    .withIndex("by_slug", (q) => q.eq("slug", slug))
    .take(1);

  return matches[0] ?? null;
}

async function assertSlugAvailable(
  ctx: Parameters<typeof requireAdmin>[0],
  slug: string,
  currentPersonId?: Doc<"people">["_id"],
) {
  const existingPerson = await getSlugOwner(ctx, slug);

  if (existingPerson !== null && existingPerson._id !== currentPersonId) {
    throw new Error("A Person with that name already exists.");
  }
}

export const listActiveForAdmin = query({
  args: {
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const limit = Math.max(
      1,
      Math.min(args.limit ?? defaultAdminPeopleLimit, maxAdminPeopleLimit),
    );
    const people = await ctx.db
      .query("people")
      .withIndex("by_status_and_displayName", (q) =>
        q.eq("status", "published"),
      )
      .take(limit);

    return await Promise.all(people.map((person) => toPublicPerson(ctx, person)));
  },
});

export const getForAdmin = query({
  args: {
    personId: v.id("people"),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const person = await ctx.db.get(args.personId);
    if (person === null) {
      return {
        state: "notFound" as const,
        person: null,
      };
    }

    if (person.status === "archived") {
      return {
        state: "archived" as const,
        person: null,
      };
    }

    return {
      state: "editable" as const,
      person: await toPublicPerson(ctx, person),
    };
  },
});

export const createForAdmin = mutation({
  args: {
    displayName: v.string(),
  },
  handler: async (ctx, args) => {
    const admin = await requireAdmin(ctx);
    const { displayName, slug } = validateDisplayName(args.displayName);

    const existingPerson = await getSlugOwner(ctx, slug);
    if (existingPerson !== null) {
      if (existingPerson.status !== "archived") {
        throw new Error("A Person with that name already exists.");
      }

      await ctx.db.patch(existingPerson._id, {
        displayName,
        status: "published",
        reviewedByUserId: admin._id,
        reviewedAt: Date.now(),
      });

      const restoredPerson = await ctx.db.get(existingPerson._id);
      if (restoredPerson === null) {
        throw new Error("Person was not restored.");
      }

      return await toPublicPerson(ctx, restoredPerson);
    }

    const personId = await ctx.db.insert("people", {
      displayName,
      slug,
      status: "published",
      createdByUserId: admin._id,
      reviewedByUserId: admin._id,
      reviewedAt: Date.now(),
    });
    const person = await ctx.db.get(personId);
    if (person === null) {
      throw new Error("Person was not created.");
    }

    return await toPublicPerson(ctx, person);
  },
});

export const renameForAdmin = mutation({
  args: {
    personId: v.id("people"),
    displayName: v.string(),
  },
  handler: async (ctx, args) => {
    const admin = await requireAdmin(ctx);
    const person = await ctx.db.get(args.personId);

    if (person === null || person.status === "archived") {
      throw new Error("Person was not found.");
    }

    const { displayName, slug } = validateDisplayName(args.displayName);
    await assertSlugAvailable(ctx, slug, person._id);

    await ctx.db.patch(person._id, {
      displayName,
      slug,
      reviewedByUserId: admin._id,
      reviewedAt: Date.now(),
    });

    const updatedPerson = await ctx.db.get(person._id);
    if (updatedPerson === null) {
      throw new Error("Person was not found.");
    }

    return await toPublicPerson(ctx, updatedPerson);
  },
});

export const removeForAdmin = mutation({
  args: {
    personId: v.id("people"),
  },
  handler: async (ctx, args) => {
    const admin = await requireAdmin(ctx);
    const person = await ctx.db.get(args.personId);

    if (person === null || person.status === "archived") {
      throw new Error("Person was not found.");
    }

    await ctx.db.patch(person._id, {
      status: "archived",
      reviewedByUserId: admin._id,
      reviewedAt: Date.now(),
    });

    return { personId: person._id, status: "archived" };
  },
});
