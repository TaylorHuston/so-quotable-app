import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import { ConvexHttpClient } from "convex/browser";
import dotenv from "dotenv";
import { api } from "../../convex/_generated/api";
import { parseImageDimensions } from "../../convex/imageDimensions";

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

async function cleanupSq005Account(email: string) {
  await createConvexClient().mutation(api.testAdmin.cleanupSq005TestAccount, {
    email,
  });
}

async function cleanupSq006Account(email: string) {
  await createConvexClient().mutation(api.testAdmin.cleanupSq006TestAccount, {
    email,
  });
}

async function cleanupSq007Account(email: string) {
  await createConvexClient().mutation(api.testAdmin.cleanupSq007TestAccount, {
    email,
  });
}

async function markSq005Admin(email: string) {
  await createConvexClient().mutation(api.testAdmin.markSq005TestAdmin, {
    email,
  });
}

async function markSq006Admin(email: string) {
  await createConvexClient().mutation(api.testAdmin.markSq006TestAdmin, {
    email,
  });
}

async function markSq007Admin(email: string) {
  await createConvexClient().mutation(api.testAdmin.markSq007TestAdmin, {
    email,
  });
}

async function cleanupSq005People(slugs: string[]) {
  await createConvexClient().mutation(api.testAdmin.cleanupSq005TestPeople, {
    slugs,
  });
}

async function cleanupSq006People(slugs: string[]) {
  await createConvexClient().mutation(api.testAdmin.cleanupSq006TestPeople, {
    slugs,
  });
}

async function cleanupSq007People(slugs: string[]) {
  await createConvexClient().mutation(api.testAdmin.cleanupSq007TestPeople, {
    slugs,
  });
}

async function deleteSq006People(slugs: string[]) {
  await createConvexClient().mutation(api.testAdmin.deleteSq006TestPeople, {
    slugs,
  });
}

async function getSq005PersonImageSummary(slug: string) {
  return await createConvexClient().query(
    api.testAdmin.getSq005PersonImageSummary,
    { slug },
  );
}

async function getSq006PersonSummary(slug: string) {
  return await createConvexClient().query(api.testAdmin.getSq006PersonSummary, {
    slug,
  });
}

async function getSq007PersonImageSummary(slug: string) {
  return await createConvexClient().query(
    api.testAdmin.getSq007PersonImageSummary,
    { slug },
  );
}

function getEditorImagesRegion(page: Page) {
  return page.getByRole("region", { name: /person images/i });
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

async function createPngBuffer(page: Page, width: number, height: number) {
  const base64 = await page.evaluate(
    ({ imageHeight, imageWidth }) =>
      new Promise<string>((resolve, reject) => {
        const canvas = document.createElement("canvas");
        canvas.width = imageWidth;
        canvas.height = imageHeight;
        const context = canvas.getContext("2d");

        if (context === null) {
          reject(new Error("Canvas was not available"));
          return;
        }

        context.fillStyle = "#f8fafc";
        context.fillRect(0, 0, imageWidth, imageHeight);
        context.fillStyle = "#334155";
        context.fillRect(0, 0, Math.floor(imageWidth / 2), imageHeight);
        context.fillStyle = "#eab308";
        context.fillRect(
          Math.floor(imageWidth / 2),
          0,
          Math.ceil(imageWidth / 2),
          imageHeight,
        );
        canvas.toBlob((blob) => {
          if (blob === null) {
            reject(new Error("Canvas did not create an image"));
            return;
          }

          const reader = new FileReader();
          reader.onloadend = () => {
            const result = reader.result;
            if (typeof result !== "string") {
              reject(new Error("Image data was not readable"));
              return;
            }

            resolve(result.split(",")[1] ?? "");
          };
          reader.onerror = () => reject(reader.error);
          reader.readAsDataURL(blob);
        }, "image/png");
      }),
    { imageWidth: width, imageHeight: height },
  );

  return Buffer.from(base64, "base64");
}

async function createWebpBuffer(page: Page, width: number, height: number) {
  const base64 = await page.evaluate(
    ({ imageHeight, imageWidth }) =>
      new Promise<string>((resolve, reject) => {
        const canvas = document.createElement("canvas");
        canvas.width = imageWidth;
        canvas.height = imageHeight;
        const context = canvas.getContext("2d");

        if (context === null) {
          reject(new Error("Canvas was not available"));
          return;
        }

        context.fillStyle = "#172554";
        context.fillRect(0, 0, imageWidth, imageHeight);
        context.fillStyle = "#f8fafc";
        context.fillRect(0, 0, Math.floor(imageWidth / 3), imageHeight);
        context.fillStyle = "#22c55e";
        context.fillRect(
          Math.floor(imageWidth / 3),
          0,
          Math.ceil(imageWidth / 3),
          imageHeight,
        );
        canvas.toBlob((blob) => {
          if (blob === null) {
            reject(new Error("Canvas did not create a WebP image"));
            return;
          }

          const reader = new FileReader();
          reader.onloadend = () => {
            const result = reader.result;
            if (typeof result !== "string") {
              reject(new Error("WebP image data was not readable"));
              return;
            }

            resolve(result.split(",")[1] ?? "");
          };
          reader.onerror = () => reject(reader.error);
          reader.readAsDataURL(blob);
        }, "image/webp");
      }),
    { imageWidth: width, imageHeight: height },
  );

  return Buffer.from(base64, "base64");
}

function createLosslessWebpHeader(width: number, height: number) {
  const widthMinusOne = width - 1;
  const heightMinusOne = height - 1;
  const bytes = new Uint8Array(30);

  bytes.set([0x52, 0x49, 0x46, 0x46], 0);
  bytes.set([0x16, 0x00, 0x00, 0x00], 4);
  bytes.set([0x57, 0x45, 0x42, 0x50], 8);
  bytes.set([0x56, 0x50, 0x38, 0x4c], 12);
  bytes.set([0x0a, 0x00, 0x00, 0x00], 16);
  bytes[20] = 0x2f;
  bytes[21] = widthMinusOne & 0xff;
  bytes[22] =
    ((widthMinusOne >> 8) & 0x3f) | ((heightMinusOne & 0x03) << 6);
  bytes[23] = (heightMinusOne >> 2) & 0xff;
  bytes[24] = (heightMinusOne >> 10) & 0x0f;

  return bytes.buffer;
}

async function createSq005AdminPerson({
  email,
  page,
  personName,
}: {
  email: string;
  page: Page;
  personName: string;
}) {
  await createPasswordAccount(page, email);
  await markSq005Admin(email);

  await page.goto("/admin");
  await page.getByLabel(/person name/i).fill(personName);
  await page.getByRole("button", { name: /^add person$/i }).click();

  const row = page.getByRole("row").filter({ hasText: personName });
  await expect(row).toBeVisible();

  return row;
}

async function createSq006AdminPerson({
  email,
  page,
  personName,
}: {
  email: string;
  page: Page;
  personName: string;
}) {
  await createPasswordAccount(page, email);
  await markSq006Admin(email);

  await page.goto("/admin");
  await page.getByLabel(/person name/i).fill(personName);
  await page.getByRole("button", { name: /^add person$/i }).click();

  const row = page.getByRole("row").filter({ hasText: personName });
  await expect(row).toBeVisible();

  const personId = (await row.locator("td").nth(2).textContent())?.trim();
  expect(personId).toBeTruthy();

  return { personId: personId ?? "", row };
}

async function createSq007AdminPerson({
  email,
  page,
  personName,
}: {
  email: string;
  page: Page;
  personName: string;
}) {
  await createPasswordAccount(page, email);
  await markSq007Admin(email);

  await page.goto("/admin");
  await page.getByLabel(/person name/i).fill(personName);
  await page.getByRole("button", { name: /^add person$/i }).click();

  const row = page.getByRole("row").filter({ hasText: personName });
  await expect(row).toBeVisible();

  const personId = (await row.locator("td").nth(2).textContent())?.trim();
  expect(personId).toBeTruthy();

  return { personId: personId ?? "", row };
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

      const row = page.getByRole("row").filter({
        hasText: personName,
      });
      await expect(row).toBeVisible();
      await expect(
        row.getByRole("cell", { name: personName, exact: true }),
      ).toBeVisible();
      await expect(
        row.getByRole("cell", { name: personSlug, exact: true }),
      ).toBeVisible();
    } finally {
      await cleanupSq004People([personSlug]);
      await cleanupSq004Account(email);
      await clearBrowserAuth({ context, page });
    }
  });

  test("authenticated admin can add and remove people", async ({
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

    await cleanupSq004Account(email);
    await cleanupSq004People([personSlug]);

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
      await expect(
        originalRow.getByRole("link", { name: /^edit$/i }),
      ).toBeVisible();
      await expect(
        originalRow.getByRole("button", { name: /^rename$/i }),
      ).toHaveCount(0);

      await originalRow.getByRole("button", { name: /^remove$/i }).click();

      await expect(
        originalRow.getByText(/confirm removal/i),
      ).toBeVisible();
      await originalRow
        .getByRole("button", { name: /^confirm remove$/i })
        .click();

      await expect(originalRow).not.toBeVisible();
      await expect(page.getByText(personSlug)).not.toBeVisible();

      await page.getByLabel(/person name/i).fill(personName);
      await page.getByRole("button", { name: /^add person$/i }).click();

      const restoredRow = page.getByRole("row").filter({
        hasText: personName,
      });
      await expect(restoredRow).toBeVisible();
      await expect(restoredRow).toContainText(personSlug);
      await expect(restoredRow).toContainText(personId ?? "");
    } finally {
      await cleanupSq004People([personSlug]);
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
      const createdRow = page.getByRole("row").filter({
        hasText: personName,
      });
      await expect(createdRow).toBeVisible();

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

test.describe("SQ-006 admin person editor", () => {
  test.afterEach(async ({ context, page }) => {
    await clearBrowserAuth({ context, page });
  });

  test("authenticated admin can open a person editor from the admin dashboard", async ({
    context,
    page,
  }) => {
    test.skip(
      !convexUrl,
      "NEXT_PUBLIC_CONVEX_URL is required for provider-backed person editor tests",
    );

    const nonce = `${Date.now()}-${test.info().workerIndex}`;
    const email = `sq006-e2e+open-${nonce}@example.test`;
    const personName = `SQ006 E2E Open ${nonce}`;
    const personSlug = `sq006-e2e-open-${nonce}`;

    await cleanupSq006Account(email);
    await cleanupSq006People([personSlug]);

    try {
      const { personId, row } = await createSq006AdminPerson({
        email,
        page,
        personName,
      });

      await row.getByRole("link", { name: /^edit$/i }).click();

      await expect(page).toHaveURL(new RegExp(`/admin/people/${personId}$`));
      await expect(
        page.getByRole("heading", { name: personName }),
      ).toBeVisible();
      await expect(page.getByText(personId)).toBeVisible();
      await expect(page.getByText(personSlug)).toBeVisible();
      await expect(page.getByLabel(/display name/i)).toHaveValue(personName);
    } finally {
      await cleanupSq006People([personSlug]);
      await cleanupSq006Account(email);
      await clearBrowserAuth({ context, page });
    }
  });

  test("authenticated admin can edit a person from the person editor page", async ({
    context,
    page,
  }) => {
    test.skip(
      !convexUrl,
      "NEXT_PUBLIC_CONVEX_URL is required for provider-backed person editor tests",
    );

    const nonce = `${Date.now()}-${test.info().workerIndex}`;
    const email = `sq006-e2e+edit-${nonce}@example.test`;
    const personName = `SQ006 E2E Edit ${nonce}`;
    const personSlug = `sq006-e2e-edit-${nonce}`;
    const renamedPersonName = `SQ006 E2E Updated ${nonce}`;
    const renamedPersonSlug = `sq006-e2e-updated-${nonce}`;

    await cleanupSq006Account(email);
    await cleanupSq006People([personSlug, renamedPersonSlug]);

    try {
      const { personId, row } = await createSq006AdminPerson({
        email,
        page,
        personName,
      });

      await row.getByRole("link", { name: /^edit$/i }).click();
      await page.getByLabel(/display name/i).fill(renamedPersonName);
      await page.getByRole("button", { name: /^save person$/i }).click();

      await expect(page.getByText(/person saved/i)).toBeVisible();
      await expect(
        page.getByRole("heading", { name: renamedPersonName }),
      ).toBeVisible();
      await expect(page.getByText(renamedPersonSlug)).toBeVisible();
      await expect(page.getByText(personId)).toBeVisible();
      await expect(page).toHaveURL(new RegExp(`/admin/people/${personId}$`));

      await page.getByRole("link", { name: /^back to admin$/i }).click();
      await expect(page).toHaveURL(/\/admin$/);
      const renamedRow = page.getByRole("row").filter({
        hasText: renamedPersonName,
      });
      await expect(renamedRow).toBeVisible();
      await expect(renamedRow).toContainText(renamedPersonSlug);
      await expect(renamedRow).toContainText(personId);

      const summary = await getSq006PersonSummary(renamedPersonSlug);
      expect(summary?.personId).toBe(personId);
      expect(summary?.displayName).toBe(renamedPersonName);
    } finally {
      await cleanupSq006People([personSlug, renamedPersonSlug]);
      await cleanupSq006Account(email);
      await clearBrowserAuth({ context, page });
    }
  });

  test("person editor validation is recoverable", async ({
    context,
    page,
  }) => {
    test.skip(
      !convexUrl,
      "NEXT_PUBLIC_CONVEX_URL is required for provider-backed person editor tests",
    );

    const nonce = `${Date.now()}-${test.info().workerIndex}`;
    const email = `sq006-e2e+validation-${nonce}@example.test`;
    const personName = `SQ006 E2E Validation ${nonce}`;
    const personSlug = `sq006-e2e-validation-${nonce}`;
    const duplicateName = `SQ006 E2E Duplicate ${nonce}`;
    const duplicateSlug = `sq006-e2e-duplicate-${nonce}`;
    const recoveredName = `SQ006 E2E Recovered ${nonce}`;
    const recoveredSlug = `sq006-e2e-recovered-${nonce}`;

    await cleanupSq006Account(email);
    await cleanupSq006People([personSlug, duplicateSlug, recoveredSlug]);

    try {
      const { row } = await createSq006AdminPerson({
        email,
        page,
        personName,
      });

      await page.getByLabel(/person name/i).fill(duplicateName);
      await page.getByRole("button", { name: /^add person$/i }).click();
      await expect(
        page.getByRole("row").filter({ hasText: duplicateName }),
      ).toBeVisible();

      await row.getByRole("link", { name: /^edit$/i }).click();
      await page.getByLabel(/display name/i).fill("   ");
      await page.getByRole("button", { name: /^save person$/i }).click();
      await expect(page.getByText(/enter a person name/i)).toBeVisible();
      await expect(page).toHaveURL(/\/admin\/people\//);

      await page.getByLabel(/display name/i).fill(duplicateName);
      await expect(page.getByText(/enter a person name/i)).not.toBeVisible();
      await page.getByRole("button", { name: /^save person$/i }).click();
      await expect(page.locator("#person-editor-error")).toContainText(
        /already exists/i,
      );

      await page.getByLabel(/display name/i).fill(recoveredName);
      await expect(page.locator("#person-editor-error")).not.toBeVisible();
      await page.getByRole("button", { name: /^save person$/i }).click();
      await expect(page.getByText(/person saved/i)).toBeVisible();
      await expect(
        page.getByRole("heading", { name: recoveredName }),
      ).toBeVisible();
    } finally {
      await cleanupSq006People([personSlug, duplicateSlug, recoveredSlug]);
      await cleanupSq006Account(email);
      await clearBrowserAuth({ context, page });
    }
  });

  test("direct person editor access works for admins", async ({
    context,
    page,
  }) => {
    test.skip(
      !convexUrl,
      "NEXT_PUBLIC_CONVEX_URL is required for provider-backed person editor tests",
    );

    const nonce = `${Date.now()}-${test.info().workerIndex}`;
    const email = `sq006-e2e+direct-${nonce}@example.test`;
    const personName = `SQ006 E2E Direct ${nonce}`;
    const personSlug = `sq006-e2e-direct-${nonce}`;

    await cleanupSq006Account(email);
    await cleanupSq006People([personSlug]);

    try {
      const { personId } = await createSq006AdminPerson({
        email,
        page,
        personName,
      });

      await page.goto(`/admin/people/${personId}`);

      await expect(page).toHaveURL(new RegExp(`/admin/people/${personId}$`));
      await expect(
        page.getByRole("heading", { name: personName }),
      ).toBeVisible();
      await expect(page.getByLabel(/display name/i)).toHaveValue(personName);
    } finally {
      await cleanupSq006People([personSlug]);
      await cleanupSq006Account(email);
      await clearBrowserAuth({ context, page });
    }
  });

  test("person editor unavailable states do not expose person details", async ({
    context,
    page,
  }) => {
    test.skip(
      !convexUrl,
      "NEXT_PUBLIC_CONVEX_URL is required for provider-backed person editor tests",
    );

    const nonce = `${Date.now()}-${test.info().workerIndex}`;
    const email = `sq006-e2e+unavailable-${nonce}@example.test`;
    const archivedName = `SQ006 E2E Archived ${nonce}`;
    const archivedSlug = `sq006-e2e-archived-${nonce}`;
    const deletedName = `SQ006 E2E Deleted ${nonce}`;
    const deletedSlug = `sq006-e2e-deleted-${nonce}`;

    await cleanupSq006Account(email);
    await cleanupSq006People([archivedSlug, deletedSlug]);

    try {
      const archivedPerson = await createSq006AdminPerson({
        email,
        page,
        personName: archivedName,
      });
      await page.goto("/admin");
      await page.getByLabel(/person name/i).fill(deletedName);
      await page.getByRole("button", { name: /^add person$/i }).click();
      const deletedRow = page.getByRole("row").filter({ hasText: deletedName });
      await expect(deletedRow).toBeVisible();
      const deletedPersonId = (await deletedRow.locator("td").nth(2).textContent())
        ?.trim();
      expect(deletedPersonId).toBeTruthy();

      await cleanupSq006People([archivedSlug]);
      await deleteSq006People([deletedSlug]);

      await page.goto(`/admin/people/${archivedPerson.personId}`);
      await expect(
        page.getByRole("heading", { name: /person unavailable/i }),
      ).toBeVisible();
      await expect(page.getByText(archivedName)).not.toBeVisible();
      await expect(page.getByText(archivedSlug)).not.toBeVisible();

      await page.goto(`/admin/people/${deletedPersonId}`);
      await expect(
        page.getByRole("heading", { name: /person unavailable/i }),
      ).toBeVisible();
      await expect(page.getByText(deletedName)).not.toBeVisible();
      await expect(page.getByText(deletedSlug)).not.toBeVisible();
    } finally {
      await cleanupSq006People([archivedSlug, deletedSlug]);
      await cleanupSq006Account(email);
      await clearBrowserAuth({ context, page });
    }
  });

  test("malformed person editor URL is recoverable for admins", async ({
    context,
    page,
  }) => {
    test.skip(
      !convexUrl,
      "NEXT_PUBLIC_CONVEX_URL is required for provider-backed person editor tests",
    );

    const nonce = `${Date.now()}-${test.info().workerIndex}`;
    const email = `sq006-e2e+malformed-${nonce}@example.test`;

    await cleanupSq006Account(email);

    try {
      await createPasswordAccount(page, email);
      await markSq006Admin(email);

      await page.goto("/admin/people/not-a-person-id");

      await expect(
        page.getByRole("heading", { name: /person unavailable/i }),
      ).toBeVisible();
      await expect(page.getByLabel(/display name/i)).not.toBeVisible();
      await page.getByRole("link", { name: /^back to admin$/i }).click();
      await expect(page).toHaveURL(/\/admin$/);
    } finally {
      await cleanupSq006Account(email);
      await clearBrowserAuth({ context, page });
    }
  });

  test("non-admin cannot open a person editor", async ({ context, page }) => {
    test.skip(
      !convexUrl,
      "NEXT_PUBLIC_CONVEX_URL is required for provider-backed person editor tests",
    );

    const nonce = `${Date.now()}-${test.info().workerIndex}`;
    const adminEmail = `sq006-e2e+admin-owner-${nonce}@example.test`;
    const nonAdminEmail = `sq006-e2e+non-admin-${nonce}@example.test`;
    const personName = `SQ006 E2E Hidden ${nonce}`;
    const personSlug = `sq006-e2e-hidden-${nonce}`;

    await cleanupSq006Account(adminEmail);
    await cleanupSq006Account(nonAdminEmail);
    await cleanupSq006People([personSlug]);

    try {
      const { personId } = await createSq006AdminPerson({
        email: adminEmail,
        page,
        personName,
      });
      await clearBrowserAuth({ context, page });

      await createPasswordAccount(page, nonAdminEmail);
      await page.goto(`/admin/people/${personId}`);

      await expect(
        page.getByRole("heading", { name: /access denied|not authorized/i }),
      ).toBeVisible();
      await expect(page.getByText(personName)).not.toBeVisible();
      await expect(page.getByText(personSlug)).not.toBeVisible();
      await expect(page.getByText(personId)).not.toBeVisible();
      await expect(page.getByLabel(/display name/i)).not.toBeVisible();
    } finally {
      await cleanupSq006People([personSlug]);
      await cleanupSq006Account(adminEmail);
      await cleanupSq006Account(nonAdminEmail);
      await clearBrowserAuth({ context, page });
    }
  });

  test("unauthenticated person editor route redirects to sign-in", async ({
    page,
  }) => {
    await page.goto("/admin/people/j000000000000000000000000x");

    await expect(page).toHaveURL(/\/signin$/);
    await expect(
      page.getByRole("heading", { name: /sign in or create an account/i }),
    ).toBeVisible();
  });
});

test.describe("SQ-007 admin person editor images", () => {
  test.afterEach(async ({ context, page }) => {
    await clearBrowserAuth({ context, page });
  });

  test("SQ-007 authenticated admin can upload a person image from the editor page", async ({
    context,
    page,
  }) => {
    test.skip(
      !convexUrl,
      "NEXT_PUBLIC_CONVEX_URL is required for provider-backed person editor image tests",
    );

    const nonce = `${Date.now()}-${test.info().workerIndex}`;
    const email = `sq007-e2e+upload-${nonce}@example.test`;
    const personName = `SQ007 E2E Upload ${nonce}`;
    const personSlug = `sq007-e2e-upload-${nonce}`;

    await cleanupSq007Account(email);
    await cleanupSq007People([personSlug]);

    try {
      const { personId, row } = await createSq007AdminPerson({
        email,
        page,
        personName,
      });

      await row.getByRole("link", { name: /^edit$/i }).click();
      await expect(page).toHaveURL(new RegExp(`/admin/people/${personId}$`));
      const editorImages = getEditorImagesRegion(page);
      await expect(editorImages).toBeVisible();
      await expect(
        editorImages.getByText(/no image is attached/i),
      ).toBeVisible();

      const imageBuffer = await createPngBuffer(page, 1600, 1600);
      await editorImages
        .getByLabel(new RegExp(`image for ${personName}`, "i"))
        .setInputFiles({
          name: "sq007-editor-source.png",
          mimeType: "image/png",
          buffer: imageBuffer,
        });
      await editorImages
        .getByRole("button", { name: /^upload image$/i })
        .click();

      await expect(editorImages.getByText(/image saved/i)).toBeVisible();
      await expect(editorImages.getByText("sq007-editor-source.png")).toBeVisible();
      await expect(editorImages.getByText(/primary image/i)).toBeVisible();
      await expect(page).toHaveURL(new RegExp(`/admin/people/${personId}$`));

      const summary = await getSq007PersonImageSummary(personSlug);
      expect(summary?.personId).toBe(personId);
      expect(summary?.displayName).toBe(personName);
      expect(summary?.slug).toBe(personSlug);
      expect(summary?.primaryImageCount).toBe(1);
      expect(summary?.primaryImage?.originalFileName).toBe(
        "sq007-editor-source.png",
      );
      expect(summary?.primaryImage?.width).toBe(1600);
      expect(summary?.primaryImage?.height).toBe(1600);
    } finally {
      await cleanupSq007People([personSlug]);
      await cleanupSq007Account(email);
      await clearBrowserAuth({ context, page });
    }
  });

  test("SQ-007 authenticated admin can delete a person image from the editor page", async ({
    context,
    page,
  }) => {
    test.skip(
      !convexUrl,
      "NEXT_PUBLIC_CONVEX_URL is required for provider-backed person editor image tests",
    );

    const nonce = `${Date.now()}-${test.info().workerIndex}`;
    const email = `sq007-e2e+delete-${nonce}@example.test`;
    const personName = `SQ007 E2E Delete ${nonce}`;
    const personSlug = `sq007-e2e-delete-${nonce}`;

    await cleanupSq007Account(email);
    await cleanupSq007People([personSlug]);

    try {
      const { personId, row } = await createSq007AdminPerson({
        email,
        page,
        personName,
      });

      await row.getByRole("link", { name: /^edit$/i }).click();
      await expect(page).toHaveURL(new RegExp(`/admin/people/${personId}$`));
      const editorImages = getEditorImagesRegion(page);
      await expect(editorImages).toBeVisible();
      const imageBuffer = await createPngBuffer(page, 1600, 1600);
      await editorImages
        .getByLabel(new RegExp(`image for ${personName}`, "i"))
        .setInputFiles({
          name: "sq007-delete-source.png",
          mimeType: "image/png",
          buffer: imageBuffer,
        });
      await editorImages
        .getByRole("button", { name: /^upload image$/i })
        .click();
      await expect(editorImages.getByText(/image saved/i)).toBeVisible();
      await expect(editorImages.getByText("sq007-delete-source.png")).toBeVisible();

      await editorImages.getByRole("button", { name: /^delete$/i }).click();
      await expect(editorImages.getByText(/^confirm deletion\?$/i)).toBeVisible();
      await editorImages
        .getByRole("button", { name: /^confirm delete$/i })
        .click();

      await expect(editorImages.getByText(/image deleted/i)).toBeVisible();
      await expect(
        editorImages.getByText("sq007-delete-source.png"),
      ).not.toBeVisible();
      await expect(
        editorImages.getByText(/no image is attached/i),
      ).toBeVisible();
      await expect(page.getByRole("heading", { name: personName })).toBeVisible();
      await expect(page.getByText(personSlug)).toBeVisible();
      await expect(page).toHaveURL(new RegExp(`/admin/people/${personId}$`));

      const summary = await getSq007PersonImageSummary(personSlug);
      expect(summary?.personId).toBe(personId);
      expect(summary?.displayName).toBe(personName);
      expect(summary?.slug).toBe(personSlug);
      expect(summary?.status).toBe("published");
      expect(summary?.imageCount).toBe(0);
      expect(summary?.primaryImageCount).toBe(0);
    } finally {
      await cleanupSq007People([personSlug]);
      await cleanupSq007Account(email);
      await clearBrowserAuth({ context, page });
    }
  });

  test("SQ-007 person editor image validation is recoverable", async ({
    context,
    page,
  }) => {
    test.skip(
      !convexUrl,
      "NEXT_PUBLIC_CONVEX_URL is required for provider-backed person editor image tests",
    );

    const nonce = `${Date.now()}-${test.info().workerIndex}`;
    const email = `sq007-e2e+validation-${nonce}@example.test`;
    const personName = `SQ007 E2E Validation ${nonce}`;
    const personSlug = `sq007-e2e-validation-${nonce}`;

    await cleanupSq007Account(email);
    await cleanupSq007People([personSlug]);

    try {
      const { personId, row } = await createSq007AdminPerson({
        email,
        page,
        personName,
      });

      await row.getByRole("link", { name: /^edit$/i }).click();
      await expect(page).toHaveURL(new RegExp(`/admin/people/${personId}$`));
      const editorImages = getEditorImagesRegion(page);
      await expect(editorImages).toBeVisible();

      await editorImages
        .getByLabel(new RegExp(`image for ${personName}`, "i"))
        .setInputFiles({
          name: "not-an-image.txt",
          mimeType: "text/plain",
          buffer: Buffer.from("not an image"),
        });
      await editorImages
        .getByRole("button", { name: /^upload image$/i })
        .click();
      await expect(
        editorImages.getByText(/choose a jpeg, png, or webp/i),
      ).toBeVisible();
      await expect(page).toHaveURL(new RegExp(`/admin/people/${personId}$`));

      const smallImageBuffer = await createPngBuffer(page, 900, 900);
      await editorImages
        .getByLabel(new RegExp(`image for ${personName}`, "i"))
        .setInputFiles({
          name: "too-small.png",
          mimeType: "image/png",
          buffer: smallImageBuffer,
        });
      await editorImages
        .getByRole("button", { name: /^upload image$/i })
        .click();
      await expect(editorImages.getByText(/at least 1000px/i)).toBeVisible();

      const validImageBuffer = await createPngBuffer(page, 1600, 1600);
      await editorImages
        .getByLabel(new RegExp(`image for ${personName}`, "i"))
        .setInputFiles({
          name: "sq007-recovered-source.png",
          mimeType: "image/png",
          buffer: validImageBuffer,
        });
      await expect(editorImages.getByText(/at least 1000px/i)).not.toBeVisible();
      await editorImages
        .getByRole("button", { name: /^upload image$/i })
        .click();

      await expect(editorImages.getByText(/image saved/i)).toBeVisible();
      await expect(
        editorImages.getByText("sq007-recovered-source.png"),
      ).toBeVisible();
      const summary = await getSq007PersonImageSummary(personSlug);
      expect(summary?.primaryImageCount).toBe(1);
      expect(summary?.primaryImage?.originalFileName).toBe(
        "sq007-recovered-source.png",
      );
    } finally {
      await cleanupSq007People([personSlug]);
      await cleanupSq007Account(email);
      await clearBrowserAuth({ context, page });
    }
  });

  test("SQ-007 person editor image deletion preserves person identity", async ({
    context,
    page,
  }) => {
    test.skip(
      !convexUrl,
      "NEXT_PUBLIC_CONVEX_URL is required for provider-backed person editor image tests",
    );

    const nonce = `${Date.now()}-${test.info().workerIndex}`;
    const email = `sq007-e2e+identity-${nonce}@example.test`;
    const personName = `SQ007 E2E Identity ${nonce}`;
    const personSlug = `sq007-e2e-identity-${nonce}`;
    const renamedPersonName = `SQ007 E2E Identity Updated ${nonce}`;
    const renamedPersonSlug = `sq007-e2e-identity-updated-${nonce}`;

    await cleanupSq007Account(email);
    await cleanupSq007People([personSlug, renamedPersonSlug]);

    try {
      const { personId, row } = await createSq007AdminPerson({
        email,
        page,
        personName,
      });

      await row.getByRole("link", { name: /^edit$/i }).click();
      await expect(page).toHaveURL(new RegExp(`/admin/people/${personId}$`));
      const editorImages = getEditorImagesRegion(page);
      await expect(editorImages).toBeVisible();
      const imageBuffer = await createPngBuffer(page, 1600, 1600);
      await editorImages
        .getByLabel(new RegExp(`image for ${personName}`, "i"))
        .setInputFiles({
          name: "sq007-identity-source.png",
          mimeType: "image/png",
          buffer: imageBuffer,
        });
      await editorImages
        .getByRole("button", { name: /^upload image$/i })
        .click();
      await expect(editorImages.getByText(/image saved/i)).toBeVisible();

      await page.getByLabel(/display name/i).fill(renamedPersonName);
      await page.getByRole("button", { name: /^save person$/i }).click();
      await expect(page.getByText(/person saved/i)).toBeVisible();
      await expect(
        page.getByRole("heading", { name: renamedPersonName }),
      ).toBeVisible();
      await expect(page.getByText(renamedPersonSlug)).toBeVisible();
      await expect(page.getByText(personId)).toBeVisible();

      const renamedSummary = await getSq007PersonImageSummary(renamedPersonSlug);
      expect(renamedSummary?.personId).toBe(personId);
      expect(renamedSummary?.primaryImage?.originalFileName).toBe(
        "sq007-identity-source.png",
      );

      await editorImages.getByRole("button", { name: /^delete$/i }).click();
      await editorImages
        .getByRole("button", { name: /^confirm delete$/i })
        .click();
      await expect(editorImages.getByText(/image deleted/i)).toBeVisible();

      const deletedSummary = await getSq007PersonImageSummary(renamedPersonSlug);
      expect(deletedSummary?.personId).toBe(personId);
      expect(deletedSummary?.displayName).toBe(renamedPersonName);
      expect(deletedSummary?.slug).toBe(renamedPersonSlug);
      expect(deletedSummary?.status).toBe("published");
      expect(deletedSummary?.imageCount).toBe(0);
    } finally {
      await cleanupSq007People([personSlug, renamedPersonSlug]);
      await cleanupSq007Account(email);
      await clearBrowserAuth({ context, page });
    }
  });

  test("SQ-007 non-admin cannot manage person editor images", async ({
    context,
    page,
  }) => {
    test.skip(
      !convexUrl,
      "NEXT_PUBLIC_CONVEX_URL is required for provider-backed person editor image tests",
    );

    const nonce = `${Date.now()}-${test.info().workerIndex}`;
    const adminEmail = `sq007-e2e+admin-owner-${nonce}@example.test`;
    const nonAdminEmail = `sq007-e2e+non-admin-${nonce}@example.test`;
    const personName = `SQ007 E2E Hidden ${nonce}`;
    const personSlug = `sq007-e2e-hidden-${nonce}`;

    await cleanupSq007Account(adminEmail);
    await cleanupSq007Account(nonAdminEmail);
    await cleanupSq007People([personSlug]);

    try {
      const { personId } = await createSq007AdminPerson({
        email: adminEmail,
        page,
        personName,
      });
      await clearBrowserAuth({ context, page });

      await createPasswordAccount(page, nonAdminEmail);
      await page.goto(`/admin/people/${personId}`);

      await expect(
        page.getByRole("heading", { name: /access denied|not authorized/i }),
      ).toBeVisible();
      await expect(
        page.getByRole("heading", { name: /person images/i }),
      ).not.toBeVisible();
      await expect(page.getByLabel(/image for/i)).not.toBeVisible();
      await expect(
        page.getByRole("button", { name: /upload image|replace image|delete/i }),
      ).not.toBeVisible();
      await expect(page.getByText(personName)).not.toBeVisible();
      await expect(page.getByText(personSlug)).not.toBeVisible();
    } finally {
      await cleanupSq007People([personSlug]);
      await cleanupSq007Account(adminEmail);
      await cleanupSq007Account(nonAdminEmail);
      await clearBrowserAuth({ context, page });
    }
  });

  test("SQ-007 unauthenticated person editor image workflow redirects to sign-in", async ({
    page,
  }) => {
    await page.goto("/admin/people/j000000000000000000000000x");

    await expect(page).toHaveURL(/\/signin$/);
    await expect(
      page.getByRole("heading", { name: /sign in or create an account/i }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: /person images/i }),
    ).not.toBeVisible();
  });
});

test.describe("SQ-005 admin person images", () => {
  test.afterEach(async ({ context, page }) => {
    await clearBrowserAuth({ context, page });
  });

  test("server image parser decodes lossless WebP dimensions", async ({
    page,
  }) => {
    await page.goto("/");

    expect(
      parseImageDimensions(createLosslessWebpHeader(1600, 1600), "image/webp"),
    ).toEqual({ width: 1600, height: 1600 });
    expect(
      parseImageDimensions(createLosslessWebpHeader(4096, 2048), "image/webp"),
    ).toEqual({ width: 4096, height: 2048 });
  });

  test("authenticated admin can upload a valid person image", async ({
    context,
    page,
  }) => {
    test.skip(
      !convexUrl,
      "NEXT_PUBLIC_CONVEX_URL is required for provider-backed person image tests",
    );

    const nonce = `${Date.now()}-${test.info().workerIndex}`;
    const email = `sq005-e2e+upload-${nonce}@example.test`;
    const personName = `SQ005 E2E Upload ${nonce}`;
    const personSlug = `sq005-e2e-upload-${nonce}`;

    await cleanupSq005Account(email);
    await cleanupSq005People([personSlug]);

    try {
      const row = await createSq005AdminPerson({ email, page, personName });
      await expect(row).toContainText("No image");

      const imageBuffer = await createPngBuffer(page, 1600, 1600);
      await row.getByLabel(new RegExp(`image for ${personName}`, "i")).setInputFiles({
        name: "sq005-valid-source.png",
        mimeType: "image/png",
        buffer: imageBuffer,
      });
      await row.getByRole("button", { name: /^upload image$/i }).click();

      await expect(row.getByText(/image saved/i)).toBeVisible();
      await expect(row).toContainText("Image present");
      await expect(row).toContainText("sq005-valid-source.png");

      const summary = await getSq005PersonImageSummary(personSlug);
      expect(summary?.primaryImageCount).toBe(1);
      expect(summary?.primaryImage?.originalFileName).toBe(
        "sq005-valid-source.png",
      );
      expect(summary?.primaryImage?.width).toBe(1600);
      expect(summary?.primaryImage?.height).toBe(1600);
      await expect(page).toHaveURL(/\/admin$/);
    } finally {
      await cleanupSq005People([personSlug]);
      await cleanupSq005Account(email);
      await clearBrowserAuth({ context, page });
    }
  });

  test("authenticated admin can upload a valid WebP person image", async ({
    context,
    page,
  }) => {
    test.skip(
      !convexUrl,
      "NEXT_PUBLIC_CONVEX_URL is required for provider-backed person image tests",
    );

    const nonce = `${Date.now()}-${test.info().workerIndex}`;
    const email = `sq005-e2e+webp-${nonce}@example.test`;
    const personName = `SQ005 E2E WebP ${nonce}`;
    const personSlug = `sq005-e2e-webp-${nonce}`;

    await cleanupSq005Account(email);
    await cleanupSq005People([personSlug]);

    try {
      const row = await createSq005AdminPerson({ email, page, personName });
      await expect(row).toContainText("No image");

      const imageBuffer = await createWebpBuffer(page, 1600, 1600);
      await row
        .getByLabel(new RegExp(`image for ${personName}`, "i"))
        .setInputFiles({
          name: "sq005-valid-source.webp",
          mimeType: "image/webp",
          buffer: imageBuffer,
        });
      await row.getByRole("button", { name: /^upload image$/i }).click();

      await expect(row.getByText(/image saved/i)).toBeVisible();
      await expect(row).toContainText("Image present");
      await expect(row).toContainText("sq005-valid-source.webp");

      const summary = await getSq005PersonImageSummary(personSlug);
      expect(summary?.primaryImageCount).toBe(1);
      expect(summary?.primaryImage?.originalFileName).toBe(
        "sq005-valid-source.webp",
      );
      expect(summary?.primaryImage?.mimeType).toBe("image/webp");
      expect(summary?.primaryImage?.width).toBe(1600);
      expect(summary?.primaryImage?.height).toBe(1600);
      await expect(page).toHaveURL(/\/admin$/);
    } finally {
      await cleanupSq005People([personSlug]);
      await cleanupSq005Account(email);
      await clearBrowserAuth({ context, page });
    }
  });

  test("admin person image validation is recoverable", async ({
    context,
    page,
  }) => {
    test.skip(
      !convexUrl,
      "NEXT_PUBLIC_CONVEX_URL is required for provider-backed person image tests",
    );

    const nonce = `${Date.now()}-${test.info().workerIndex}`;
    const email = `sq005-e2e+validation-${nonce}@example.test`;
    const personName = `SQ005 E2E Validation ${nonce}`;
    const personSlug = `sq005-e2e-validation-${nonce}`;

    await cleanupSq005Account(email);
    await cleanupSq005People([personSlug]);

    try {
      const row = await createSq005AdminPerson({ email, page, personName });

      await row.getByLabel(new RegExp(`image for ${personName}`, "i")).setInputFiles({
        name: "not-an-image.txt",
        mimeType: "text/plain",
        buffer: Buffer.from("not an image"),
      });
      await row.getByRole("button", { name: /^upload image$/i }).click();
      await expect(row.getByText(/choose a jpeg, png, or webp/i)).toBeVisible();
      await expect(page).toHaveURL(/\/admin$/);

      await row.getByLabel(new RegExp(`image for ${personName}`, "i")).setInputFiles({
        name: "too-large.png",
        mimeType: "image/png",
        buffer: Buffer.alloc(20 * 1024 * 1024 + 1),
      });
      await row.getByRole("button", { name: /^upload image$/i }).click();
      await expect(row.getByText(/20mb or smaller/i)).toBeVisible();

      const smallImageBuffer = await createPngBuffer(page, 900, 900);
      await row.getByLabel(new RegExp(`image for ${personName}`, "i")).setInputFiles({
        name: "too-small.png",
        mimeType: "image/png",
        buffer: smallImageBuffer,
      });
      await row.getByRole("button", { name: /^upload image$/i }).click();
      await expect(row.getByText(/at least 1000px/i)).toBeVisible();

      const validImageBuffer = await createPngBuffer(page, 1600, 1600);
      await row.getByLabel(new RegExp(`image for ${personName}`, "i")).setInputFiles({
        name: "recovered-valid.png",
        mimeType: "image/png",
        buffer: validImageBuffer,
      });
      await expect(row.getByText(/at least 1000px/i)).not.toBeVisible();
      await row.getByRole("button", { name: /^upload image$/i }).click();

      await expect(row.getByText(/image saved/i)).toBeVisible();
      await expect(row).toContainText("Image present");
      const summary = await getSq005PersonImageSummary(personSlug);
      expect(summary?.primaryImageCount).toBe(1);
      expect(summary?.primaryImage?.originalFileName).toBe(
        "recovered-valid.png",
      );
    } finally {
      await cleanupSq005People([personSlug]);
      await cleanupSq005Account(email);
      await clearBrowserAuth({ context, page });
    }
  });

  test("admin can replace a person image explicitly", async ({
    context,
    page,
  }) => {
    test.skip(
      !convexUrl,
      "NEXT_PUBLIC_CONVEX_URL is required for provider-backed person image tests",
    );

    const nonce = `${Date.now()}-${test.info().workerIndex}`;
    const email = `sq005-e2e+replace-${nonce}@example.test`;
    const personName = `SQ005 E2E Replace ${nonce}`;
    const personSlug = `sq005-e2e-replace-${nonce}`;

    await cleanupSq005Account(email);
    await cleanupSq005People([personSlug]);

    try {
      let row = await createSq005AdminPerson({ email, page, personName });
      const personId = (await row.locator("td").nth(2).textContent())?.trim();
      expect(personId).toBeTruthy();

      const firstImageBuffer = await createPngBuffer(page, 1600, 1600);
      await row.getByLabel(new RegExp(`image for ${personName}`, "i")).setInputFiles({
        name: "first-source.png",
        mimeType: "image/png",
        buffer: firstImageBuffer,
      });
      await row.getByRole("button", { name: /^upload image$/i }).click();
      await expect(row.getByText(/image saved/i)).toBeVisible();

      row = page.getByRole("row").filter({ hasText: personName });
      await expect(row).toContainText("Image present");
      const firstSummary = await getSq005PersonImageSummary(personSlug);
      expect(firstSummary?.personId).toBe(personId);

      const replacementBuffer = await createPngBuffer(page, 1800, 1800);
      await row.getByLabel(new RegExp(`image for ${personName}`, "i")).setInputFiles({
        name: "replacement-source.png",
        mimeType: "image/png",
        buffer: replacementBuffer,
      });
      await row.getByRole("button", { name: /^replace image$/i }).click();
      await expect(row.getByText(/^confirm replacement\?$/i)).toBeVisible();
      await row.getByRole("button", { name: /^confirm replace$/i }).click();

      await expect(row.getByText(/image saved/i)).toBeVisible();
      await expect(row).toContainText("replacement-source.png");
      const replacementSummary = await getSq005PersonImageSummary(personSlug);
      expect(replacementSummary?.personId).toBe(personId);
      expect(replacementSummary?.primaryImageCount).toBe(1);
      expect(replacementSummary?.primaryImage?.originalFileName).toBe(
        "replacement-source.png",
      );
      expect(replacementSummary?.primaryImage?.imageId).not.toBe(
        firstSummary?.primaryImage?.imageId,
      );
    } finally {
      await cleanupSq005People([personSlug]);
      await cleanupSq005Account(email);
      await clearBrowserAuth({ context, page });
    }
  });

  test("non-admin cannot manage person images", async ({ context, page }) => {
    test.skip(
      !convexUrl,
      "NEXT_PUBLIC_CONVEX_URL is required for provider-backed person image tests",
    );

    const email = `sq005-e2e+non-admin-${Date.now()}-${test.info().workerIndex}@example.test`;

    await cleanupSq005Account(email);

    try {
      await createPasswordAccount(page, email);

      await page.goto("/admin");

      await expect(
        page.getByRole("heading", { name: /access denied|not authorized/i }),
      ).toBeVisible();
      await expect(page.getByLabel(/image for/i)).not.toBeVisible();
      await expect(
        page.getByRole("button", { name: /upload image|replace image/i }),
      ).not.toBeVisible();
    } finally {
      await cleanupSq005Account(email);
      await clearBrowserAuth({ context, page });
    }
  });

  test("unauthenticated person image route redirects to sign-in", async ({
    page,
  }) => {
    await page.goto("/admin");

    await expect(page).toHaveURL(/\/signin$/);
    await expect(
      page.getByRole("heading", { name: /sign in or create an account/i }),
    ).toBeVisible();
  });
});
