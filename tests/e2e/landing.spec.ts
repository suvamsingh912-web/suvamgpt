import { test, expect } from "@playwright/test";

test.describe("Landing Page", () => {
  test("displays all major sections", async ({ page }) => {
    await page.goto("/");

    // Hero section
    await expect(page.locator("text=AI That Works")).toBeVisible();

    // Features section
    await expect(page.locator("text=Everything You Need")).toBeVisible();
    await expect(page.locator("text=Multi-Model Chat")).toBeVisible();
    await expect(page.locator('h3:has-text("File Analysis")')).toBeVisible();

    // Stats section
    await expect(page.locator('div:text-is("AI Models")')).toBeVisible();

    // Pricing section
    await expect(page.locator("text=Simple, Transparent Pricing")).toBeVisible();
    // Scope pricing plan titles to avoid matching nav elements
    await expect(page.locator('h3:text-is("Free")').first()).toBeVisible();
    await expect(page.locator('h3:text-is("Pro")').first()).toBeVisible();
    await expect(page.locator('h3:text-is("Enterprise")').first()).toBeVisible();
  });

  test("navbar has navigation links", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator('nav a:has-text("Features")')).toBeVisible();
    await expect(page.locator('nav a:has-text("Pricing")')).toBeVisible();
    await expect(page.locator('nav a:has-text("Sign In")')).toBeVisible();
    await expect(page.locator('nav a:has-text("Get Started")')).toBeVisible();
  });

  test("sign in link navigates to login page", async ({ page }) => {
    await page.goto("/");
    await page.locator("text=Sign In").first().click();
    await expect(page).toHaveURL("/auth/login");
  });

  test("get started link navigates to signup page", async ({ page }) => {
    await page.goto("/");
    await page.locator("text=Get Started").first().click();
    await expect(page).toHaveURL("/auth/signup");
  });
});
