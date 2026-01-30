import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../../src/App';

type TaskStatus = 'open' | 'in_progress' | 'done';
type Task = {
  id: number;
  title: string;
  description: string;
  status: TaskStatus;
  createdAt: string;
};

function setupMockServer(initial: Task[] = []) {
  let store: Task[] = JSON.parse(JSON.stringify(initial));
  let nextId = store.reduce((m, t) => Math.max(m, t.id), 0) + 1;

  global.fetch = (async (input: RequestInfo, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input.url;
    const method = (init?.method || 'GET').toUpperCase();

    // GET /api/tasks[?status=...]
    if (method === 'GET' && url.includes('/api/tasks')) {
      const u = new URL(url);
      const status = u.searchParams.get('status');
      const result = status ? store.filter((t) => t.status === status) : store;
      return {
        ok: true,
        // return a deep copy to ensure React state updates (new reference)
        json: async () => JSON.parse(JSON.stringify(result))
      } as any;
    }

    // POST /api/tasks
    if (method === 'POST' && url.endsWith('/api/tasks')) {
      const body = init?.body ? JSON.parse(init!.body as string) : {};
      if (!body.title || String(body.title).trim().length < 3) {
        return { ok: false, status: 400 } as any;
      }
      const now = new Date().toISOString();
      const newTask: Task = {
        id: nextId++,
        title: body.title,
        description: body.description ?? '',
        status: 'open',
        createdAt: now
      };
      store.push(newTask);
      return {
        ok: true,
        json: async () => newTask
      } as any;
    }

    // PATCH /api/tasks/:id
    if (method === 'PATCH' && url.includes('/api/tasks/')) {
      const id = Number(url.split('/').pop());
      const body = init?.body ? JSON.parse(init!.body as string) : {};
      const idx = store.findIndex((t) => t.id === id);
      if (idx === -1) return { ok: false, status: 404 } as any;
      const status = body.status as TaskStatus;
      if (!['open', 'in_progress', 'done'].includes(status)) {
        return { ok: false, status: 400 } as any;
      }
      store[idx] = { ...store[idx], status };
      return { ok: true, json: async () => store[idx] } as any;
    }

    // DELETE /api/tasks/:id
    if (method === 'DELETE' && url.includes('/api/tasks/')) {
      const id = Number(url.split('/').pop());
      const before = store.length;
      store = store.filter((t) => t.id !== id);
      if (store.length === before) return { ok: false, status: 404 } as any;
      return { ok: true, json: async () => ({ ok: true }) } as any;
    }

    // Default error
    return { ok: false, status: 500 } as any;
  }) as any;

  return {
    getStore: () => store
  };
}

describe('App component', () => {
  it('renderiza cabecera y secciones principales', async () => {
    setupMockServer([]);
    render(<App />);
    expect(
      screen.getByRole('heading', { name: /QA Technical Test/i })
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Create task/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Tasks/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/Status/i)).toBeInTheDocument();
    // lista vacía visible
    await screen.findByText('No tasks yet.');
  });

  it('valida el título mínimo y habilita el botón al ser válido', async () => {
    const user = userEvent.setup();
    setupMockServer([]);
    render(<App />);

    const titleInput = screen.getByLabelText('Title');
    const createButton = screen.getByRole('button', { name: /Create/i });

    // Inicialmente deshabilitado porque el título está vacío
    expect(createButton).toBeDisabled();

    // Escribir un título corto (<3) muestra el hint y sigue deshabilitado
    await user.type(titleInput, 'ab');
    expect(screen.getByText('Title min 3 chars')).toBeInTheDocument();
    expect(createButton).toBeDisabled();

    // Limpiar y escribir un título válido (>=3) habilita el botón y oculta el hint
    await user.clear(titleInput);
    await user.type(titleInput, 'Valid title');
    expect(createButton).toBeEnabled();
    expect(screen.queryByText('Title min 3 chars')).toBeNull();
  });

  it('crea una tarea válida: aparece en lista y se limpia el formulario', async () => {
    const user = userEvent.setup();
    setupMockServer([]);
    render(<App />);

    const titleInput = screen.getByLabelText('Title');
    const descriptionInput = screen.getByLabelText('Description');
    const createButton = screen.getByRole('button', { name: /Create/i });

    await user.type(titleInput, 'Nueva tarea');
    await user.type(descriptionInput, 'Descripción opcional');
    await user.click(createButton);

    // Debe limpiar inputs
    await waitFor(() => {
      expect(titleInput).toHaveValue('');
      expect(descriptionInput).toHaveValue('');
    });

    // Debe aparecer en la lista
    await screen.findByText('Nueva tarea');
    await screen.findByText('Descripción opcional');
  });

  it('filtra por estado y solo muestra tareas del estado seleccionado', async () => {
    setupMockServer([
      { id: 1, title: 'T1', description: '', status: 'open', createdAt: new Date().toISOString() },
      { id: 2, title: 'T2', description: '', status: 'done', createdAt: new Date().toISOString() }
    ]);
    render(<App />);

    // Inicial: All muestra ambas
    await screen.findByText('T1');
    await screen.findByText('T2');

    // Cambiar filtro a 'open'
    const statusSelect = screen.getByLabelText('Status');
    await userEvent.selectOptions(statusSelect, 'open');

    // Debe mostrar solo T1
    await waitFor(() => {
      expect(screen.queryByText('T2')).toBeNull();
      expect(screen.getByText('T1')).toBeInTheDocument();
    });
  });

  it('cambia el estado de una tarea y se refleja', async () => {
    setupMockServer([
      { id: 1, title: 'T1', description: '', status: 'open', createdAt: new Date().toISOString() }
    ]);
    render(<App />);

    // Esperar la tarea
    await screen.findByText('T1');
    const row = screen.getByText('T1').closest('li')!;
    const rowStatusInitial = within(row).getByRole('combobox');
    expect(rowStatusInitial).toHaveValue('open');

    await userEvent.selectOptions(rowStatusInitial, 'done');

    await waitFor(() => {
      const updatedRow = screen.getByText('T1').closest('li')!;
      const rowStatusUpdated = within(updatedRow).getByRole('combobox');
      expect(rowStatusUpdated).toHaveValue('done');
    }, { timeout: 2000 });
  });

  it('elimina una tarea y desaparece de la lista', async () => {
    setupMockServer([
      { id: 1, title: 'T1', description: '', status: 'open', createdAt: new Date().toISOString() },
      { id: 2, title: 'T2', description: '', status: 'open', createdAt: new Date().toISOString() }
    ]);
    render(<App />);

    await screen.findByText('T1');
    await screen.findByText('T2');

    const deleteButtons = screen.getAllByRole('button', { name: /Delete/i });
    await userEvent.click(deleteButtons[0]);

    await waitFor(() => {
      expect(screen.queryByText('T1')).toBeNull();
      expect(screen.getByText('T2')).toBeInTheDocument();
    });
  });

  it('muestra mensaje de error cuando falla la carga inicial', async () => {
    // Mock que devuelve error en GET
    global.fetch = (async () => ({ ok: false, status: 500 })) as any;
    render(<App />);

    await screen.findByText('Loading...');
    await screen.findByText('Error loading tasks');
  });
});
