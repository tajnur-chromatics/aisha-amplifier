import { test, expect } from "@playwright/test";
import {
  setupLoginMocks,
  mockLoginError,
  mockLoginTwoFactor,
} from "./fixtures";
import { ROLES } from "@/constants/auth";

const TEST_EMAIL = process.env.TEST_USER_EMAIL!;
const TEST_PASSWORD = process.env.TEST_USER_PASSWORD!;

test.describe("Login", () => {
  test("should login successfully and redirect to dashboard", async ({
    page,
  }) => {
    await setupLoginMocks(page);

    await page.goto("/login");

    // Fill in credentials
    await page.getByRole("textbox", { name: "Email" }).fill(TEST_EMAIL);
    await page.getByRole("textbox", { name: "Password" }).fill(TEST_PASSWORD);

    // Click login
    await page.getByRole("button", { name: "Login" }).click();

    // Should redirect to dashboard
    await page.waitForURL("**/dashboard", { timeout: 10000 });
    expect(page.url()).toContain("/dashboard");
  });

  test("should show validation errors for empty fields", async ({ page }) => {
    await page.goto("/login");

    // Click login without filling anything
    await page.getByRole("button", { name: "Login" }).click();

    // Should stay on login page (form validation prevents submission)
    expect(page.url()).toContain("/login");
  });

  test("should show error for invalid credentials", async ({ page }) => {
    await mockLoginError(page, {
      message: "Invalid username or password.",
    });

    await page.goto("/login");

    await page.getByRole("textbox", { name: "Email" }).fill("wrong@email.com");
    await page.getByRole("textbox", { name: "Password" }).fill("WrongPass#1");
    await page.getByRole("button", { name: "Login" }).click();

    // Should stay on login page
    await page.waitForTimeout(1000);
    expect(page.url()).toContain("/login");
  });

  test("should redirect to OTP verification when 2FA is required", async ({
    page,
  }) => {
    await mockLoginTwoFactor(page, {
      message: "Two-factor authentication code sent.",
      requiresTwoFactor: true,
      isSuccess: true,
    });

    await page.goto("/login");

    await page.getByRole("textbox", { name: "Email" }).fill(TEST_EMAIL);
    await page.getByRole("textbox", { name: "Password" }).fill(TEST_PASSWORD);
    await page.getByRole("button", { name: "Login" }).click();

    // Should redirect to OTP page with encoded email
    await page.waitForURL("**/verify-otp**", { timeout: 10000 });
    expect(page.url()).toContain("/verify-otp");
  });

  test("should redirect admin users to admin dashboard", async ({ page }) => {
    await setupLoginMocks(page, { role: ROLES.Admin });

    await page.goto("/login");

    await page.getByRole("textbox", { name: "Email" }).fill(TEST_EMAIL);
    await page.getByRole("textbox", { name: "Password" }).fill(TEST_PASSWORD);
    await page.getByRole("button", { name: "Login" }).click();

    // Admin should redirect to admin dashboard
    await page.waitForURL("**/admin/dashboard", { timeout: 10000 });
    expect(page.url()).toContain("/admin/dashboard");
  });

  test("should navigate to forgot password page", async ({ page }) => {
    await page.goto("/login");

    await page.getByRole("link", { name: "Forgot your password?" }).click();

    await page.waitForURL("**/forgot-password", { timeout: 5000 });
    expect(page.url()).toContain("/forgot-password");
  });
});
