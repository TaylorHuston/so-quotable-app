import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import { ConvexHttpClient } from "convex/browser";
import dotenv from "dotenv";
import { api } from "../../convex/_generated/api";

dotenv.config({ path: ".env.local" });

const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;

function createConvexClient() {
  if (!convexUrl) {
    throw new Error("NEXT_PUBLIC_CONVEX_URL is required for auth cleanup");
  }

  return new ConvexHttpClient(convexUrl);
}

async function cleanupSq002Account(email: string) {
  await createConvexClient().mutation(api.testAuthCleanup.cleanupSq002TestAccount, {
    email,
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

test.describe("SQ-002 account entry flow", () => {
  test.afterEach(async ({ context, page }) => {
    await page.evaluate(() => {
      window.localStorage.clear();
      window.sessionStorage.clear();
    });
    await context.clearCookies();
  });

  test("homepage presents So Quotable account creation copy", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(
      page.getByRole("heading", { name: /so quotable/i }),
    ).toBeVisible();
    await expect(page.getByText(/quote/i).first()).toBeVisible();
  });

  test("homepage primary account CTA leads directly to sign-in", async ({
    page,
  }) => {
    await page.goto("/");

    const accountCta = page
      .getByRole("link", { name: /create account|get started|start quoting/i })
      .first();

    await expect(accountCta).toHaveAttribute("href", "/signin");

    await accountCta.click();
    await expect(page).toHaveURL(/\/signin$/);
  });

  test("homepage mobile layout exposes account CTA", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    const accountCtas = page.getByRole("link", { name: /create account/i });

    await expect(accountCtas.first()).toBeVisible();
    await expect(accountCtas.first()).toHaveAttribute("href", "/signin");
  });

  test("sign-in page shows configured account methods", async ({ page }) => {
    await page.goto("/signin");

    await expect(
      page.getByRole("heading", { name: /sign in or create an account/i }),
    ).toBeVisible();
    await expect(page.getByLabel(/email/i)).toBeVisible();
  });

  test("unauthenticated generator route redirects to sign-in", async ({
    page,
  }) => {
    await page.goto("/generator");

    await expect(page).toHaveURL(/\/signin$/);
  });

  test("invalid email submission shows recoverable feedback", async ({
    page,
  }) => {
    await page.goto("/signin");

    const email = page.getByLabel(/email address/i);

    await expect(email).toHaveAttribute("type", "email");

    await email.fill("not-an-email");
    await page.getByRole("button", { name: /^create account$/i }).click();

    await expect(page.getByText(/enter a valid email address/i)).toBeVisible();
  });
});

test.describe("SQ-002 email password auth", () => {
  test.afterEach(async ({ context, page }) => {
    await page.evaluate(() => {
      window.localStorage.clear();
      window.sessionStorage.clear();
    });
    await context.clearCookies();
  });

  test("sign-in page exposes email/password signup only", async ({
    page,
  }) => {
    await page.goto("/signin");

    await expect(
      page.getByRole("heading", { name: /^create an account$/i }),
    ).toBeVisible();
    await expect(
      page.getByText(/create an account or sign in with your email address/i),
    ).toBeVisible();
    await expect(page.getByLabel(/email address/i)).toHaveAttribute(
      "type",
      "email",
    );
    await expect(page.getByLabel(/^password$/i)).toHaveAttribute(
      "type",
      "password",
    );
    await expect(page.getByLabel(/confirm password/i)).toHaveAttribute(
      "type",
      "password",
    );
    await expect(page.getByLabel(/^password$/i)).toHaveAttribute(
      "autocomplete",
      "new-password",
    );
  });

  test("password signup validation is recoverable", async ({ page }) => {
    await page.goto("/signin");

    await page.getByRole("button", { name: /^create account$/i }).click();

    await expect(page.getByText(/enter a valid email address/i)).toBeVisible();
    await expect(
      page.getByText(/password must be at least 8 characters/i),
    ).toBeVisible();

    await page.getByLabel(/email address/i).fill("new-user@example.test");
    await page.getByLabel(/^password$/i).fill("long-enough");
    await page.getByLabel(/confirm password/i).fill("different-password");
    await page.getByRole("button", { name: /^create account$/i }).click();

    await expect(page.getByText(/passwords must match/i)).toBeVisible();
  });

  test("weak non-empty password validation is recoverable", async ({
    page,
  }) => {
    await page.goto("/signin");

    await page.getByLabel(/email address/i).fill("weak-password@example.test");
    await page.getByLabel(/^password$/i).fill("short");
    await page.getByLabel(/confirm password/i).fill("short");
    await page.getByRole("button", { name: /^create account$/i }).click();

    await expect(
      page.getByText(/password must be at least 8 characters/i),
    ).toBeVisible();

    await page.getByLabel(/^password$/i).fill("long-enough");

    await expect(
      page.getByText(/password must be at least 8 characters/i),
    ).not.toBeVisible();
    await expect(page).toHaveURL(/\/signin$/);
  });

  test("signup validation errors clear after correction and mode change", async ({
    page,
  }) => {
    await page.goto("/signin");

    await page.getByRole("button", { name: /^create account$/i }).click();

    await expect(page.getByText(/enter a valid email address/i)).toBeVisible();
    await expect(
      page.getByText(/password must be at least 8 characters/i),
    ).toBeVisible();

    await page.getByLabel(/email address/i).fill("corrected@example.test");

    await expect(
      page.getByText(/enter a valid email address/i),
    ).not.toBeVisible();

    await page.getByRole("button", { name: /^sign in$/i }).click();

    await expect(
      page.getByText(/password must be at least 8 characters/i),
    ).not.toBeVisible();
    await expect(
      page.getByRole("heading", { name: /welcome back/i }),
    ).toBeVisible();
  });

  test("returning email/password login is available", async ({ page }) => {
    await page.goto("/signin");

    await page.getByRole("button", { name: /^sign in$/i }).click();

    await expect(
      page.getByRole("heading", { name: /welcome back/i }),
    ).toBeVisible();
    await expect(page.getByLabel(/email address/i)).toHaveAttribute(
      "type",
      "email",
    );
    await expect(page.getByLabel(/^password$/i)).toHaveAttribute(
      "autocomplete",
      "current-password",
    );
    await expect(
      page.getByLabel(/confirm password/i),
    ).not.toBeVisible();
  });

  test("failed password login shows inline feedback", async ({ page }) => {
    test.skip(
      !convexUrl,
      "NEXT_PUBLIC_CONVEX_URL is required for provider-backed auth cleanup",
    );

    const email = `sq002-e2e+missing-${Date.now()}-${test.info().workerIndex}@example.test`;

    await cleanupSq002Account(email);

    await page.goto("/signin");
    await page.getByRole("button", { name: /^sign in$/i }).click();
    await page.getByLabel(/email address/i).fill(email);
    await page.getByLabel(/^password$/i).fill("not-the-password");
    await page.getByRole("button", { name: /^sign in$/i }).last().click();

    await expect(
      page
        .getByRole("alert")
        .filter({ hasText: /did not match an account|could not sign in/i }),
    ).toBeVisible();
    await expect(page).toHaveURL(/\/signin$/);
  });

  test("duplicate email signup shows recoverable account-exists feedback", async ({
    context,
    page,
  }) => {
    test.skip(
      !convexUrl,
      "NEXT_PUBLIC_CONVEX_URL is required for provider-backed auth cleanup",
    );

    const email = `sq002-e2e+duplicate-${Date.now()}-${test.info().workerIndex}@example.test`;
    const password = "correct-horse-battery-staple";

    await cleanupSq002Account(email);

    try {
      await page.goto("/signin");
      await page.getByLabel(/email address/i).fill(email);
      await page.getByLabel(/^password$/i).fill(password);
      await page.getByLabel(/confirm password/i).fill(password);
      await page.getByRole("button", { name: /^create account$/i }).click();

      await expect(page).toHaveURL(/\/generator$/);

      await page.evaluate(() => {
        window.localStorage.clear();
        window.sessionStorage.clear();
      });
      await context.clearCookies();

      await page.goto("/signin");
      await page.getByLabel(/email address/i).fill(email);
      await page.getByLabel(/^password$/i).fill("different-valid-password");
      await page
        .getByLabel(/confirm password/i)
        .fill("different-valid-password");
      await page.getByRole("button", { name: /^create account$/i }).click();

      await expect(
        page
          .getByRole("alert")
          .filter({ hasText: /account already exists|switch to sign in/i }),
      ).toBeVisible();
      await expect(page).toHaveURL(/\/signin$/);

      await page.getByLabel(/^password$/i).fill("another-valid-password");

      await expect(
        page
          .getByRole("alert")
          .filter({ hasText: /account already exists|switch to sign in/i }),
      ).not.toBeVisible();
    } finally {
      await cleanupSq002Account(email);
    }
  });

  test("password signup and returning login reach generator", async ({
    context,
    page,
  }) => {
    test.skip(
      !convexUrl,
      "NEXT_PUBLIC_CONVEX_URL is required for provider-backed auth cleanup",
    );

    const email = `sq002-e2e+${Date.now()}-${test.info().workerIndex}@example.test`;
    const password = "correct-horse-battery-staple";

    await cleanupSq002Account(email);

    try {
      await page.goto("/signin");
      await page.getByLabel(/email address/i).fill(email);
      await page.getByLabel(/^password$/i).fill(password);
      await page.getByLabel(/confirm password/i).fill(password);
      await page.getByRole("button", { name: /^create account$/i }).click();

      await expect(page).toHaveURL(/\/generator$/);
      await expect(
        page.getByRole("main", { name: /quote generator/i }),
      ).toBeVisible();

      await page.evaluate(() => {
        window.localStorage.clear();
        window.sessionStorage.clear();
      });
      await context.clearCookies();

      await page.goto("/signin");
      await page.getByRole("button", { name: /^sign in$/i }).click();
      await page.getByLabel(/email address/i).fill(email);
      await page.getByLabel(/^password$/i).fill(password);
      await page.getByRole("button", { name: /^sign in$/i }).last().click();

      await expect(page).toHaveURL(/\/generator$/);
      await expect(
        page.getByRole("main", { name: /quote generator/i }),
      ).toBeVisible();

      await page.goto("/signin");
      await expect(page).toHaveURL(/\/generator$/);
    } finally {
      await cleanupSq002Account(email);
    }
  });

  test("signed-in user can sign out completely", async ({
    context,
    page,
  }) => {
    test.skip(
      !convexUrl,
      "NEXT_PUBLIC_CONVEX_URL is required for provider-backed auth cleanup",
    );

    const email = `sq002-e2e+signout-${Date.now()}-${test.info().workerIndex}@example.test`;
    const password = "correct-horse-battery-staple";

    await cleanupSq002Account(email);

    try {
      await page.goto("/signin");
      await page.getByLabel(/email address/i).fill(email);
      await page.getByLabel(/^password$/i).fill(password);
      await page.getByLabel(/confirm password/i).fill(password);
      await page.getByRole("button", { name: /^create account$/i }).click();

      await expect(page).toHaveURL(/\/generator$/);
      await expect(
        page.getByRole("main", { name: /quote generator/i }),
      ).toBeVisible();

      await page.getByRole("button", { name: /^sign out$/i }).click();

      await expect(page).toHaveURL(/\/signin$/);
      await expect(
        page.getByRole("heading", { name: /sign in or create an account/i }),
      ).toBeVisible();

      await page.goto("/generator");

      await expect(page).toHaveURL(/\/signin$/);
    } finally {
      await cleanupSq002Account(email);
      await clearBrowserAuth({ context, page });
    }
  });
});
