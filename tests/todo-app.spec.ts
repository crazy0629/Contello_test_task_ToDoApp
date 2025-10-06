import { test, expect } from '@playwright/test';

test.describe('Todo App Authentication and Functionality', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to the login page before each test
    await page.goto('/');
  });

  test('should successfully login with valid credentials', async ({ page }) => {
    // Fill in login form
    await page.fill('input[type="text"]', 'user');
    await page.fill('input[type="password"]', 'password');

    // Submit form
    await page.click('button[type="submit"]');

    // Wait for navigation to protected page
    await page.waitForURL('/protected');

    // Verify we're on the protected page
    await expect(page.locator('h1')).toContainText('My Todo List');
  });

  test('should fail login with invalid credentials', async ({ page }) => {
    // Fill in login form with wrong credentials
    await page.fill('input[type="text"]', 'wronguser');
    await page.fill('input[type="password"]', 'wrongpass');

    // Submit form
    await page.click('button[type="submit"]');

    // Should show error message
    await expect(page.locator('text=Invalid credentials')).toBeVisible();

    // Should still be on login page
    await expect(page.locator('h1')).toContainText('Login');
  });

  test('should redirect to login when accessing protected page without auth', async ({ page }) => {
    // Try to access protected page directly
    await page.goto('/protected');

    // Should be redirected to login page
    await expect(page).toHaveURL('/');
  });

  test('should add a new todo item', async ({ page }) => {
    // Login first
    await page.fill('input[type="text"]', 'user');
    await page.fill('input[type="password"]', 'password');
    await page.click('button[type="submit"]');
    await page.waitForURL('/protected');

    // Add a new todo
    const todoInput = page.locator('input[placeholder="Add a new todo..."]');
    await todoInput.fill('Buy groceries');
    await page.click('button:has-text("Add")');

    // Verify todo was added
    await expect(page.locator('text=Buy groceries')).toBeVisible();

    // Verify todo count
    await expect(page.locator('text=1 item left')).toBeVisible();
  });

  test('should toggle todo completion', async ({ page }) => {
    // Login
    await page.fill('input[type="text"]', 'user');
    await page.fill('input[type="password"]', 'password');
    await page.click('button[type="submit"]');
    await page.waitForURL('/protected');

    // Add a todo
    await page.fill('input[placeholder="Add a new todo..."]', 'Test task');
    await page.click('button:has-text("Add")');

    // Click checkbox to complete
    const checkbox = page.locator('input[type="checkbox"]').first();
    await checkbox.check();

    // Verify todo is marked as completed (has line-through style)
    const todoText = page.locator('text=Test task');
    await expect(todoText).toHaveCSS('text-decoration', /line-through/);

    // Verify count shows 0 items left
    await expect(page.locator('text=0 items left')).toBeVisible();

    // Uncheck to mark as incomplete
    await checkbox.uncheck();
    await expect(page.locator('text=1 item left')).toBeVisible();
  });

  test('should delete a todo item', async ({ page }) => {
    // Login
    await page.fill('input[type="text"]', 'user');
    await page.fill('input[type="password"]', 'password');
    await page.click('button[type="submit"]');
    await page.waitForURL('/protected');

    // Add a todo
    await page.fill('input[placeholder="Add a new todo..."]', 'Task to delete');
    await page.click('button:has-text("Add")');

    // Verify it exists
    await expect(page.locator('text=Task to delete')).toBeVisible();

    // Delete the todo
    await page.click('button:has-text("Delete")');

    // Verify it's gone
    await expect(page.locator('text=Task to delete')).not.toBeVisible();
    await expect(page.locator('text=No todos yet')).toBeVisible();
  });

  test('should clear all completed todos', async ({ page }) => {
    // Login
    await page.fill('input[type="text"]', 'user');
    await page.fill('input[type="password"]', 'password');
    await page.click('button[type="submit"]');
    await page.waitForURL('/protected');

    // Add multiple todos
    await page.fill('input[placeholder="Add a new todo..."]', 'Task 1');
    await page.click('button:has-text("Add")');
    await page.fill('input[placeholder="Add a new todo..."]', 'Task 2');
    await page.click('button:has-text("Add")');
    await page.fill('input[placeholder="Add a new todo..."]', 'Task 3');
    await page.click('button:has-text("Add")');

    // Complete first two tasks
    const checkboxes = page.locator('input[type="checkbox"]');
    await checkboxes.nth(0).check();
    await checkboxes.nth(1).check();

    // Clear completed
    await page.click('button:has-text("Clear Completed")');

    // Verify only uncompleted task remains
    await expect(page.locator('text=Task 1')).not.toBeVisible();
    await expect(page.locator('text=Task 2')).not.toBeVisible();
    await expect(page.locator('text=Task 3')).toBeVisible();
    await expect(page.locator('text=1 item left')).toBeVisible();
  });

  test('should logout successfully', async ({ page }) => {
    // Login
    await page.fill('input[type="text"]', 'user');
    await page.fill('input[type="password"]', 'password');
    await page.click('button[type="submit"]');
    await page.waitForURL('/protected');

    // Click logout button
    await page.click('button:has-text("Logout")');

    // Should be redirected to login page
    await expect(page).toHaveURL('/');

    // Try to access protected page again
    await page.goto('/protected');

    // Should be redirected to login
    await expect(page).toHaveURL('/');
  });

  test('should handle multiple todos and show correct count', async ({ page }) => {
    // Login
    await page.fill('input[type="text"]', 'user');
    await page.fill('input[type="password"]', 'password');
    await page.click('button[type="submit"]');
    await page.waitForURL('/protected');

    // Add 5 todos
    for (let i = 1; i <= 5; i++) {
      await page.fill('input[placeholder="Add a new todo..."]', `Task ${i}`);
      await page.click('button:has-text("Add")');
    }

    // Verify count
    await expect(page.locator('text=5 items left')).toBeVisible();

    // Complete 2 tasks
    const checkboxes = page.locator('input[type="checkbox"]');
    await checkboxes.nth(0).check();
    await checkboxes.nth(1).check();

    // Verify updated count
    await expect(page.locator('text=3 items left')).toBeVisible();
  });
});
