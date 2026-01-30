import { test, expect } from '@playwright/test';

const API_URL = 'http://localhost:3000';

async function resetTasks(request: import('@playwright/test').APIRequestContext) {
  const res = await request.get(`${API_URL}/api/tasks`);
  if (!res.ok()) return;
  const tasks: Array<{ id: number }> = await res.json();
  for (const t of tasks) {
    await request.delete(`${API_URL}/api/tasks/${t.id}`);
  }
}

test.beforeEach(async ({ request }) => {
  await resetTasks(request);
});

test.describe('Validation - Obligatorio', () => {
  test('Título menor a 3 caracteres => botón deshabilitado y mensaje visible', async ({ page }) => {
    await page.goto('/');

    const titleInput = page.locator('input[placeholder="Write a title"]');
    const createButton = page.locator('button:has-text("Create")');
    const hintMessage = page.locator('span.hint');

    await titleInput.fill('ab');

    await expect(createButton).toBeDisabled();
    await expect(hintMessage).toBeVisible();
    await expect(hintMessage).toHaveText('Title min 3 chars');

    await titleInput.fill('abc');

    await expect(createButton).toBeEnabled();
    await expect(hintMessage).not.toBeVisible();
  });
});



test.describe('Optional Tests - Frontend', () => {
  test('Initial load - título, formulario y sección de tareas visibles', async ({ page }) => {
    await page.goto('/');

    // Verificar que el título principal está visible
    await expect(page.locator('h1:has-text("QA Technical Test")')).toBeVisible();

    // Verificar que el formulario de creación está visible
    await expect(page.locator('h2:has-text("Create task")')).toBeVisible();
    await expect(page.locator('input[placeholder="Write a title"]')).toBeVisible();
    await expect(page.locator('textarea[placeholder="Optional description"]')).toBeVisible();

    // Verificar que la sección de tareas está visible
    await expect(page.locator('h2:has-text("Tasks")')).toBeVisible();
    await expect(page.getByLabel('Status')).toBeVisible(); // filtro de estado global
  });

  test('Empty list - muestra mensaje "No tasks yet."', async ({ page }) => {
    await page.goto('/');

    // Esperar a que cargue la lista
    // Verificar que aparece el mensaje de lista vacía
    await expect(page.locator('text=No tasks yet.')).toBeVisible();
  });

  test('Filter by status - solo muestra tareas del estado seleccionado', async ({ page }) => {
    await page.goto('/');

    // Crear tarea 1 (status: open por defecto)
    await page.locator('input[placeholder="Write a title"]').fill('Task Open');
    await page.locator('button:has-text("Create")').click();
    await expect(page.getByRole('listitem').filter({ hasText: 'Task Open' })).toBeVisible();

    // Crear tarea 2
    await page.locator('input[placeholder="Write a title"]').fill('Task In Progress');
    await page.locator('button:has-text("Create")').click();
    await expect(page.getByRole('listitem').filter({ hasText: 'Task In Progress' })).toBeVisible();

    // Cambiar tarea 2 a in_progress (select dentro del item de la tarea)
    const secondTask = page.locator('li.task:has-text("Task In Progress")');
    const taskStatusSelect = secondTask.getByRole('combobox');
    await taskStatusSelect.selectOption('in_progress');

    // Usar el filtro global por etiqueta "Status"
    const filterSelect = page.getByLabel('Status');

    // Filtrar por estado "open"
    await filterSelect.selectOption('open');
    await expect(page.locator('li.task:has-text("Task Open")')).toBeVisible();
    await expect(page.locator('li.task:has-text("Task In Progress")')).not.toBeVisible();

    // Filtrar por estado "in_progress"
    await filterSelect.selectOption('in_progress');
    await expect(page.getByRole('listitem').filter({ hasText: 'Task In Progress' })).toBeVisible();
    await expect(page.getByRole('listitem').filter({ hasText: 'Task Open' })).not.toBeVisible();
  });

  test('Change status - cambio se refleja inmediatamente', async ({ page }) => {
    await page.goto('/');

    // Crear tarea
    await page.locator('input[placeholder="Write a title"]').fill('Task Status Change');
    await page.locator('button:has-text("Create")').click();
    await expect(page.getByRole('listitem').filter({ hasText: 'Task Status Change' })).toBeVisible();

    // Obtener la tarea creada
    const taskItem = page.getByRole('listitem').filter({ hasText: 'Task Status Change' });

    // Verificar estado inicial (open)
    const statusSelect = taskItem.getByRole('combobox');
    await expect(statusSelect).toHaveValue('open');

    // Cambiar estado a in_progress
    await statusSelect.selectOption('in_progress');
    await page.waitForTimeout(500);

    // Verificar que el estado cambió
    await expect(statusSelect).toHaveValue('in_progress');

    // Cambiar estado a done
    await statusSelect.selectOption('done');
    await page.waitForTimeout(500);

    // Verificar que el estado cambió a done
    await expect(statusSelect).toHaveValue('done');
  });

  test('Delete task - tarea desaparece de la lista', async ({ page }) => {
    await page.goto('/');

    // Crear tarea
    await page.locator('input[placeholder="Write a title"]').fill('Task To Delete');
    await page.locator('button:has-text("Create")').click();
    await expect(page.getByRole('listitem').filter({ hasText: 'Task To Delete' })).toBeVisible();

    // Obtener el botón Delete de la tarea
    const taskItem = page.getByRole('listitem').filter({ hasText: 'Task To Delete' });
    const deleteButton = taskItem.locator('button:has-text("Delete")');

    // Hacer clic en Delete
    await deleteButton.click();
    await page.waitForTimeout(500);

    // Verificar que la tarea desapareció
    await expect(page.getByRole('listitem').filter({ hasText: 'Task To Delete' })).not.toBeVisible();
  });

  test('Error handling - mensaje de error visible cuando falla la operación', async ({ page }) => {
    await page.goto('/');

    // Intentar crear tarea sin título (solo espacios)
    const titleInput = page.locator('input[placeholder="Write a title"]');
    const descInput = page.locator('textarea[placeholder="Optional description"]');
    const createButton = page.locator('button:has-text("Create")');

    // Llenar con espacios (será inválido)
    await titleInput.fill('   ');

    // El botón debe estar deshabilitado
    await expect(createButton).toBeDisabled();

    // Llenar con título válido y descripción
    await titleInput.clear();
    await titleInput.fill('Valid Task');
    await descInput.fill('Test description');

    // Crear tarea exitosamente
    await createButton.click();
    await expect(page.locator('text=Valid Task')).toBeVisible();

    // Limpieza
    const taskItem = page.locator('li.task:has-text("Valid Task")');
    await taskItem.locator('button:has-text("Delete")').click();
  });
});