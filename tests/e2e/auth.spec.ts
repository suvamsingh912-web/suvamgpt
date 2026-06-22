import { test, expect } from "@playwright/test";

test.describe("Authentication Flows", () => {
  test("landing page loads and shows hero section", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("text=AI That Works")).toBeVisible();
    await expect(page.locator('section a:has-text("Get Started"), button:has-text("Get Started")').first()).toBeVisible();
  });

  test("login page has email and password fields", async ({ page }) => {
    await page.goto("/auth/login");
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
    await expect(page.locator('button:has-text("Sign In")')).toBeVisible();
  });

  test("signup page has name, email, password fields", async ({ page }) => {
    await page.goto("/auth/signup");
    await expect(page.locator('input[type="text"]')).toBeVisible();
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
    await expect(page.locator('button:has-text("Create Account")')).toBeVisible();
  });

  test("navigation between login and signup", async ({ page }) => {
    await page.goto("/auth/login");
    await page.locator('a:has-text("Sign up")').click();
    await expect(page).toHaveURL("/auth/signup");
    await page.locator('a:has-text("Sign in")').click();
    await expect(page).toHaveURL("/auth/login");
  });

  test("unauthenticated users get redirected to login", async ({ page }) => {
    // Clear any existing session cookies to ensure a truly unauthenticated state
    await page.context().clearCookies();
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/auth\/login/);
  });
});
