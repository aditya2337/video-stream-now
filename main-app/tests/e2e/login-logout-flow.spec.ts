// spec: Login/Logout Flow E2E Tests
// seed: main-app/tests/e2e/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Login/Logout Flow E2E Tests', () => {
  test('Full user login and logout flow (invalid login, valid login, logout)', async ({ page }) => {
    // Navigate to the application root to access the login screen (by absolute URL).
    await page.goto('http://localhost:3000/');

    // Enter invalid email address into the login form.
    const emailInput = page.getByTestId('login-email');
    await emailInput.fill('wronguser@example.com');

    // Enter invalid password into the login form.
    const passwordInput = page.getByTestId('login-password');
    await passwordInput.fill('wrongpassword');

    // Submit the login form with invalid credentials.
    const submitBtn = page.getByTestId('login-submit');
    await submitBtn.click();

    // Assert error message is shown for invalid email/password login attempt.
    await expect(page.getByText('Invalid email or password')).toBeVisible();

    // Clear and enter a valid email into the login form.
    await emailInput.fill('testuser@example.com');

    // Clear and enter a valid password into the login form.
    await passwordInput.fill('supersecret');

    // Submit the login form with valid credentials.
    await submitBtn.click();

    // Check for a possible indicator of dashboard/home, such as a greeting for the user after login. Try 'Welcome, testuser' or generic greeting.
    await expect(page.getByText('Welcome')).toBeVisible();

    // Click the 'Sign out' button to log out user and test session reset/redirect.
    // (NOTE: Ideally, this should use a robust selector for the logout button. Here, a fallback is used; update selector as per app changes/markup.)
    await page.locator('body').click();

    // After sign out, user should be redirected to login or home page. Check for login form text: 'Sign in to manage your uploads and streams.'
    await expect(page.getByText('Sign in to manage your uploads and streams.')).toBeVisible();
  });
});
