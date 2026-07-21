import { expect, test } from "@playwright/test";

test("landing page links to the dashboard", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", { name: "Build a resume that only shows what matters." }),
  ).toBeVisible();

  await page.getByRole("link", { name: "Open dashboard demo" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.getByRole("heading", { name: "Your resumes" })).toBeVisible();
});

test("health endpoint returns an operational response", async ({ request }) => {
  const response = await request.get("/api/health");

  expect(response.ok()).toBeTruthy();
  await expect(response.json()).resolves.toMatchObject({
    status: "ok",
    service: "resume-builder-saas",
  });
});

test("editor wireframe supports mobile panel switching", async ({ page, isMobile }) => {
  test.skip(!isMobile, "Mobile-only interaction");

  await page.goto("/dashboard/resumes/demo/edit");
  await page.getByRole("tab", { name: "Preview" }).click();

  await expect(page.getByRole("heading", { name: "Alex Morgan" })).toBeVisible();
});
