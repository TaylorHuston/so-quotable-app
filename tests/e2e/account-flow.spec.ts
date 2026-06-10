import { expect, test } from "@playwright/test";

test.describe("SQ-002 account entry flow", () => {
  test.afterEach(async ({ context, page }) => {
    await page.evaluate(() => {
      window.localStorage.clear();
      window.sessionStorage.clear();
    });
    await context.clearCookies();
  });

  test("homepage presents So Quoteable account creation copy", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(
      page.getByRole("heading", { name: /so quoteable/i }),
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
    await expect(page.getByRole("button", { name: /github/i })).toBeVisible();
    await expect(page.getByLabel(/email/i)).toBeVisible();
    await expect(
      page.getByRole("button", { name: /send email link instead/i }),
    ).toBeVisible();
  });

  test("unauthenticated product route redirects to sign-in", async ({
    page,
  }) => {
    await page.goto("/product");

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

test.describe("SQ-003 email password auth", () => {
  test.afterEach(async ({ context, page }) => {
    await page.evaluate(() => {
      window.localStorage.clear();
      window.sessionStorage.clear();
    });
    await context.clearCookies();
  });

  test("sign-in page exposes email/password signup and GitHub OAuth", async ({
    page,
  }) => {
    await page.goto("/signin");

    await expect(
      page.getByRole("heading", { name: /^create an account$/i }),
    ).toBeVisible();
    await expect(
      page.getByText(/create an account with email and password/i),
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
    await expect(page.getByRole("button", { name: /github/i })).toBeVisible();
    await expect(
      page.getByRole("button", { name: /send email link instead/i }),
    ).toBeVisible();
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
});
