import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import { ConvexHttpClient } from "convex/browser";
import dotenv from "dotenv";
import { api } from "../../convex/_generated/api";

dotenv.config({ path: ".env.local" });

const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;
const password = "correct-horse-battery-staple";

function createConvexClient() {
  if (!convexUrl) {
    throw new Error("NEXT_PUBLIC_CONVEX_URL is required for admin people tests");
  }

  return new ConvexHttpClient(convexUrl);
}

async function cleanupSq004Account(email: string) {
  await createConvexClient().mutation(api.testAdmin.cleanupSq004TestAccount, {
    email,
  });
}

async function markSq004Admin(email: string) {
  await createConvexClient().mutation(api.testAdmin.markSq004TestAdmin, {
    email,
  });
}

async function cleanupSq004People(slugs: string[]) {
  await createConvexClient().mutation(api.testAdmin.cleanupSq004TestPeople, {
    slugs,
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

test.describe("SQ-004 admin people management", () => {
  test.afterEach(async ({ context, page }) => {
    await clearBrowserAuth({ context, page });
  });

  test("authenticated admin can add people", async ({ context, page }) => {
    test.skip(
      !convexUrl,
      "NEXT_PUBLIC_CONVEX_URL is required for provider-backed admin people tests",
    );

    const nonce = `${Date.now()}-${test.info().workerIndex}`;
    const email = `sq004-e2e+admin-${nonce}@example.test`;
    const personName = `SQ004 E2E Add ${nonce}`;
    const personSlug = `sq004-e2e-add-${nonce}`;

    await cleanupSq004Account(email);
    await cleanupSq004People([personSlug]);

    try {
      await createPasswordAccount(page, email);
      await markSq004Admin(email);

      await page.goto("/admin");

      await expect(
        page.getByRole("heading", { name: /admin dashboard/i }),
      ).toBeVisible();
      await expect(page.getByRole("heading", { name: /^people$/i })).toBeVisible();

      await page.getByLabel(/person name/i).fill(personName);
      await page.getByRole("button", { name: /^add person$/i }).click();

      await expect(page.getByText(personName)).toBeVisible();
      await expect(page.getByText(personSlug)).toBeVisible();
    } finally {
      await cleanupSq004People([personSlug]);
      await cleanupSq004Account(email);
      await clearBrowserAuth({ context, page });
    }
  });

  test("authenticated admin can add rename and remove people", async ({
    context,
    page,
  }) => {
    test.skip(
      !convexUrl,
      "NEXT_PUBLIC_CONVEX_URL is required for provider-backed admin people tests",
    );

    const nonce = `${Date.now()}-${test.info().workerIndex}`;
    const email = `sq004-e2e+manage-${nonce}@example.test`;
    const personName = `SQ004 E2E Manage ${nonce}`;
    const personSlug = `sq004-e2e-manage-${nonce}`;
    const renamedPersonName = `SQ004 E2E Renamed ${nonce}`;
    const renamedPersonSlug = `sq004-e2e-renamed-${nonce}`;

    await cleanupSq004Account(email);
    await cleanupSq004People([personSlug, renamedPersonSlug]);

    try {
      await createPasswordAccount(page, email);
      await markSq004Admin(email);

      await page.goto("/admin");

      await page.getByLabel(/person name/i).fill(personName);
      await page.getByRole("button", { name: /^add person$/i }).click();

      const originalRow = page.getByRole("row").filter({
        hasText: personName,
      });
      await expect(originalRow).toBeVisible();
      const personId = (await originalRow.locator("td").nth(2).textContent())
        ?.trim();

      expect(personId).toBeTruthy();

      await originalRow.getByRole("button", { name: /^rename$/i }).click();
      await page.getByLabel(new RegExp(`rename ${personName}`, "i")).fill(
        renamedPersonName,
      );
      await originalRow.getByRole("button", { name: /^save$/i }).click();

      const renamedRow = page.getByRole("row").filter({
        hasText: renamedPersonName,
      });
      await expect(renamedRow).toBeVisible();
      await expect(renamedRow).toContainText(renamedPersonSlug);
      await expect(renamedRow).toContainText(personId ?? "");
      await expect(page.getByText(personName)).not.toBeVisible();

      await renamedRow.getByRole("button", { name: /^remove$/i }).click();

      await expect(
        renamedRow.getByText(/confirm removal/i),
      ).toBeVisible();
      await renamedRow
        .getByRole("button", { name: /^confirm remove$/i })
        .click();

      await expect(page.getByText(renamedPersonName)).not.toBeVisible();
      await expect(page.getByText(renamedPersonSlug)).not.toBeVisible();

      await page.getByLabel(/person name/i).fill(renamedPersonName);
      await page.getByRole("button", { name: /^add person$/i }).click();

      const restoredRow = page.getByRole("row").filter({
        hasText: renamedPersonName,
      });
      await expect(restoredRow).toBeVisible();
      await expect(restoredRow).toContainText(renamedPersonSlug);
      await expect(restoredRow).toContainText(personId ?? "");
    } finally {
      await cleanupSq004People([personSlug, renamedPersonSlug]);
      await cleanupSq004Account(email);
      await clearBrowserAuth({ context, page });
    }
  });

  test("admin people validation is recoverable", async ({
    context,
    page,
  }) => {
    test.skip(
      !convexUrl,
      "NEXT_PUBLIC_CONVEX_URL is required for provider-backed admin people tests",
    );

    const nonce = `${Date.now()}-${test.info().workerIndex}`;
    const email = `sq004-e2e+validation-${nonce}@example.test`;
    const personName = `SQ004 E2E Validation ${nonce}`;
    const personSlug = `sq004-e2e-validation-${nonce}`;

    await cleanupSq004Account(email);
    await cleanupSq004People([personSlug]);

    try {
      await createPasswordAccount(page, email);
      await markSq004Admin(email);

      await page.goto("/admin");

      await page.getByRole("button", { name: /^add person$/i }).click();

      await expect(page.getByText(/enter a person name/i)).toBeVisible();
      await expect(page).toHaveURL(/\/admin$/);

      await page.getByLabel(/person name/i).fill(personName);
      await expect(page.getByText(/enter a person name/i)).not.toBeVisible();
      await page.getByRole("button", { name: /^add person$/i }).click();
      await expect(page.getByText(personName)).toBeVisible();

      await page.getByLabel(/person name/i).fill(personName);
      await page.getByRole("button", { name: /^add person$/i }).click();

      const adminMain = page.getByRole("main", { name: /admin dashboard/i });

      await expect(adminMain.getByText(/already exists/i)).toBeVisible();

      await page.getByLabel(/person name/i).fill(`${personName} New`);
      await expect(adminMain.getByText(/already exists/i)).not.toBeVisible();
    } finally {
      await cleanupSq004People([personSlug, `${personSlug}-new`]);
      await cleanupSq004Account(email);
      await clearBrowserAuth({ context, page });
    }
  });

  test("non-admin cannot manage people", async ({ context, page }) => {
    test.skip(
      !convexUrl,
      "NEXT_PUBLIC_CONVEX_URL is required for provider-backed admin people tests",
    );

    const email = `sq004-e2e+non-admin-${Date.now()}-${test.info().workerIndex}@example.test`;

    await cleanupSq004Account(email);

    try {
      await createPasswordAccount(page, email);

      await page.goto("/admin");

      await expect(
        page.getByRole("heading", { name: /access denied|not authorized/i }),
      ).toBeVisible();
      await expect(
        page.getByRole("heading", { name: /^people$/i }),
      ).not.toBeVisible();
      await expect(page.getByLabel(/person name/i)).not.toBeVisible();
      await expect(
        page.getByRole("button", { name: /^add person$/i }),
      ).not.toBeVisible();
    } finally {
      await cleanupSq004Account(email);
      await clearBrowserAuth({ context, page });
    }
  });

  test("unauthenticated admin people route redirects to sign-in", async ({
    page,
  }) => {
    await page.goto("/admin");

    await expect(page).toHaveURL(/\/signin$/);
    await expect(
      page.getByRole("heading", { name: /sign in or create an account/i }),
    ).toBeVisible();
  });
});
