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
      page.getByRole("button", { name: /send sign-in link/i }),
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

    const email = page.getByLabel(/email/i);

    await expect(email).toHaveAttribute("type", "email");

    await email.fill("not-an-email");
    await page.getByRole("button", { name: /send sign-in link/i }).click();

    await expect(page.getByText(/enter a valid email address/i)).toBeVisible();
  });
});
