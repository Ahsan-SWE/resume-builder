import { expect, test } from "@playwright/test";

test("landing page links to account creation", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", {
      name: "Build a resume that only shows what matters.",
    }),
  ).toBeVisible();

  await page.getByRole("link", { name: "Create free account" }).click();
  await expect(page).toHaveURL(/\/signup$/);
  await expect(page.getByRole("heading", { name: "Create your account" })).toBeVisible();
});

test("dashboard redirects unauthenticated users to sign in", async ({ page }) => {
  await page.goto("/dashboard");

  await expect(page).toHaveURL(/\/login\?next=%2Fdashboard$/);
  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
});

test("sign-up form reports client-side validation errors", async ({ page }) => {
  await page.goto("/signup");
  await page.getByRole("button", { name: "Create free account" }).click();

  await expect(page.getByText("Enter your full name.")).toBeVisible();
  await expect(page.getByText("Enter a valid email address.")).toBeVisible();
  await expect(page.getByText("Use at least 10 characters.")).toBeVisible();
});

test("health endpoint checks database readiness", async ({ request }) => {
  test.skip(!process.env.E2E_DATABASE_READY, "Requires a migrated PostgreSQL database");
  const response = await request.get("/api/health");

  expect(response.ok()).toBeTruthy();
  await expect(response.json()).resolves.toMatchObject({
    status: "ok",
  });
});

test("resume API rejects unauthenticated access", async ({ request }) => {
  const response = await request.get("/api/v1/resumes");

  expect(response.status()).toBe(401);
  await expect(response.json()).resolves.toMatchObject({
    error: {
      code: "AUTHENTICATION_REQUIRED",
    },
  });
});
