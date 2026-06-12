import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import { ConvexHttpClient } from "convex/browser";
import dotenv from "dotenv";
import { api } from "../../convex/_generated/api";

dotenv.config({ path: ".env.local" });

const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;
const password = "correct-horse-battery-staple";

function createConvexClient() {
  if (!convexUrl) {
    throw new Error("NEXT_PUBLIC_CONVEX_URL is required for admin tests");
  }

  return new ConvexHttpClient(convexUrl);
}

async function cleanupSq003Account(email: string) {
  await createConvexClient().mutation(api.testAdmin.cleanupSq003TestAccount, {
    email,
  });
}

async function markSq003Admin(email: string) {
  await createConvexClient().mutation(api.testAdmin.markSq003TestAdmin, {
    email,
  });
}

async function seedSq003FillerUsers(emails: string[]) {
  await createConvexClient().mutation(api.testAdmin.seedSq003FillerUsers, {
    emails,
  });
}

async function clearBrowserAuth({
  context,
  page,
}: {
  context: BrowserContext;
  page: Page;
}) {
  await page.evaluate(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });
  await context.clearCookies();
}

async function createPasswordAccount(page: Page, email: string) {
  await page.goto("/signin");
  await page.getByLabel(/email address/i).fill(email);
  await page.getByLabel(/^password$/i).fill(password);
  await page.getByLabel(/confirm password/i).fill(password);
  await page.getByRole("button", { name: /^create account$/i }).click();

  await expect(page).toHaveURL(/\/generator$/);
  await expect(
    page.getByRole("main", { name: /quote generator/i }),
  ).toBeVisible();
}

test.describe("SQ-003 admin dashboard", () => {
  test.afterEach(async ({ context, page }) => {
    await clearBrowserAuth({ context, page });
  });

  test("unauthenticated admin route redirects to sign-in", async ({ page }) => {
    await page.goto("/admin");

    await expect(page).toHaveURL(/\/signin$/);
  });

  test("authenticated non-admin cannot see the admin dashboard", async ({
    context,
    page,
  }) => {
    test.skip(
      !convexUrl,
      "NEXT_PUBLIC_CONVEX_URL is required for provider-backed admin tests",
    );

    const email = `sq003-e2e+non-admin-${Date.now()}-${test.info().workerIndex}@example.test`;

    await cleanupSq003Account(email);

    try {
      await createPasswordAccount(page, email);

      await expect(
        page.getByRole("navigation", { name: /primary/i }).getByRole("link", {
          name: /^admin$/i,
        }),
      ).not.toBeVisible();

      await page.goto("/admin");

      await expect(
        page.getByRole("heading", { name: /access denied|not authorized/i }),
      ).toBeVisible();
      await expect(
        page.getByRole("heading", { name: /admin dashboard/i }),
      ).not.toBeVisible();
      await expect(page.getByText(email)).not.toBeVisible();
    } finally {
      await cleanupSq003Account(email);
      await clearBrowserAuth({ context, page });
    }
  });

  test("authenticated admin sees the admin dashboard and user list", async ({
    context,
    page,
  }) => {
    test.skip(
      !convexUrl,
      "NEXT_PUBLIC_CONVEX_URL is required for provider-backed admin tests",
    );

    const email = `sq003-e2e+admin-${Date.now()}-${test.info().workerIndex}@example.test`;

    await cleanupSq003Account(email);

    try {
      await createPasswordAccount(page, email);
      await markSq003Admin(email);

      await page.goto("/admin");

      await expect(
        page.getByRole("navigation", { name: /primary/i }).getByRole("link", {
          name: /^admin$/i,
        }),
      ).toBeVisible();
      await expect(
        page.getByRole("heading", { name: /admin dashboard/i }),
      ).toBeVisible();
      await expect(page.getByText(email)).toBeVisible();
    } finally {
      await cleanupSq003Account(email);
      await clearBrowserAuth({ context, page });
    }
  });

  test("allowlisted user can activate configured admin access", async ({
    context,
    page,
  }) => {
    test.skip(
      !convexUrl,
      "NEXT_PUBLIC_CONVEX_URL is required for provider-backed admin tests",
    );

    const email = "sq003-e2e+claim-admin@example.test";

    await cleanupSq003Account(email);

    try {
      await createPasswordAccount(page, email);

      await page.goto("/admin");

      await expect(
        page.getByRole("heading", { name: /access denied|not authorized/i }),
      ).toBeVisible();
      await expect(
        page.getByRole("heading", { name: /admin dashboard/i }),
      ).not.toBeVisible();

      await page
        .getByRole("button", { name: /^activate admin access$/i })
        .click();

      await expect(
        page.getByRole("heading", { name: /admin dashboard/i }),
      ).toBeVisible();
      await expect(page.getByText(email)).toBeVisible();
    } finally {
      await cleanupSq003Account(email);
      await clearBrowserAuth({ context, page });
    }
  });

  test("current admin appears when the bounded user list is already full", async ({
    context,
    page,
  }) => {
    test.skip(
      !convexUrl,
      "NEXT_PUBLIC_CONVEX_URL is required for provider-backed admin tests",
    );

    const runId = `${Date.now()}-${test.info().workerIndex}`;
    const email = `sq003-e2e+admin-overflow-${runId}@example.test`;
    const fillerEmails = Array.from(
      { length: 55 },
      (_, index) => `sq003-e2e+filler-${runId}-${index}@example.test`,
    );

    await Promise.all([
      cleanupSq003Account(email),
      ...fillerEmails.map((fillerEmail) => cleanupSq003Account(fillerEmail)),
    ]);

    try {
      await seedSq003FillerUsers(fillerEmails);
      await createPasswordAccount(page, email);
      await markSq003Admin(email);

      await page.goto("/admin");

      await expect(
        page.getByRole("heading", { name: /admin dashboard/i }),
      ).toBeVisible();
      await expect(page.getByText(email)).toBeVisible();
    } finally {
      await Promise.all([
        cleanupSq003Account(email),
        ...fillerEmails.map((fillerEmail) => cleanupSq003Account(fillerEmail)),
      ]);
      await clearBrowserAuth({ context, page });
    }
  });

  test("admin user-listing failure shows recoverable error state", async ({
    context,
    page,
  }) => {
    test.skip(
      !convexUrl,
      "NEXT_PUBLIC_CONVEX_URL is required for provider-backed admin tests",
    );

    const email = `sq003-e2e+admin-list-failure-${Date.now()}-${test.info().workerIndex}@example.test`;

    await cleanupSq003Account(email);

    try {
      await createPasswordAccount(page, email);
      await markSq003Admin(email);

      await page.goto("/admin?sq003ListFailure=1");

      await expect(
        page.getByRole("heading", { name: /admin dashboard unavailable/i }),
      ).toBeVisible();
      await expect(
        page.getByText(/user accounts could not be loaded/i),
      ).toBeVisible();
      await expect(page.getByText(email)).not.toBeVisible();
      await expect(
        page.getByRole("button", { name: /^try again$/i }),
      ).toBeVisible();
    } finally {
      await cleanupSq003Account(email);
      await clearBrowserAuth({ context, page });
    }
  });
});
