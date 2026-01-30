import { test, expect } from '@playwright/test';

test.describe('Create Task - Obligatorio', () => {
  test('Crear tarea válida con título y descripción => debe aparecer en lista', async ({ page }) => {
    await page.goto('/');

    await expect(page.locator('input[placeholder="Write a title"]')).toBeVisible();

    await page.locator('input[placeholder="Write a title"]').fill('E2E Test Task');
    await page.locator('textarea[placeholder="Optional description"]').fill('Task created by Playwright E2E');

    await page.locator('button:has-text("Create")').click();

    await expect(page.locator('text=E2E Test Task')).toBeVisible();
    await expect(page.locator('text=Task created by Playwright E2E')).toBeVisible();

    const titleInput = page.locator('input[placeholder="Write a title"]');
    await expect(titleInput).toHaveValue('');

    const taskItem = page.locator('li.task:has-text("E2E Test Task")');
    await taskItem.locator('button:has-text("Delete")').click();
  });
});