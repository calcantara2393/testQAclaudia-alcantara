import { useEffect, useMemo, useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

type TaskStatus = 'open' | 'in_progress' | 'done';

type Task = {
  id: number;
  title: string;
  description: string;
  status: TaskStatus;
  createdAt: string;
};

const STATUSES: TaskStatus[] = ['open', 'in_progress', 'done'];

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [statusFilter, setStatusFilter] = useState<TaskStatus | 'all'>('all');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const filteredTasks = useMemo(() => {
    if (statusFilter === 'all') {
      return tasks;
    }

    return tasks.filter((task) => task.status === statusFilter);
  }, [tasks, statusFilter]);

  async function loadTasks() {
    setLoading(true);
    setError(null);
    const query = statusFilter === 'all' ? '' : `?status=${statusFilter}`;

    try {
      const response = await fetch(`${API_URL}/api/tasks${query}`);
      if (!response.ok) {
        throw new Error('Error loading tasks');
      }
      const data = (await response.json()) as Task[];
      setTasks(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unexpected error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTasks();
  }, [statusFilter]);

  async function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    try {
      const response = await fetch(`${API_URL}/api/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description })
      });

      if (!response.ok) {
        throw new Error('Error creating task');
      }

      setTitle('');
      setDescription('');
      await loadTasks();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unexpected error');
    }
  }

  async function updateStatus(id: number, status: TaskStatus) {
    setError(null);

    try {
      const response = await fetch(`${API_URL}/api/tasks/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });

      if (!response.ok) {
        throw new Error('Error updating status');
      }

      await loadTasks();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unexpected error');
    }
  }

  async function removeTask(id: number) {
    setError(null);

    try {
      const response = await fetch(`${API_URL}/api/tasks/${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        throw new Error('Error deleting task');
      }

      await loadTasks();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unexpected error');
    }
  }

  const titleIsValid = title.trim().length >= 3;

  return (
    <div className="page">
      <header>
        <h1>QA Technical Test</h1>
        <p>Tasks manager (NestJS + React)</p>
      </header>

      <section className="card">
        <h2>Create task</h2>
        <form onSubmit={handleCreate}>
          <label>
            Title
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Write a title"
              required
            />
          </label>
          <label>
            Description
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Optional description"
            />
          </label>
          <button type="submit" disabled={!titleIsValid}>
            Create
          </button>
          {!titleIsValid && <span className="hint">Title min 3 chars</span>}
        </form>
      </section>

      <section className="card">
        <div className="toolbar">
          <h2>Tasks</h2>
          <label>
            Status
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value as TaskStatus | 'all')}
            >
              <option value="all">All</option>
              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>
        </div>

        {loading ? (
          <p>Loading...</p>
        ) : (
          <ul className="task-list">
            {filteredTasks.length === 0 && <li>No tasks yet.</li>}
            {filteredTasks.map((task) => (
              <li key={task.id} className="task">
                <div>
                  <strong>{task.title}</strong>
                  <p>{task.description || 'No description'}</p>
                  <small>{new Date(task.createdAt).toLocaleString()}</small>
                </div>
                <div className="task-actions">
                  <select
                    value={task.status}
                    onChange={(event) =>
                      updateStatus(task.id, event.target.value as TaskStatus)
                    }
                  >
                    {STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                  <button type="button" onClick={() => removeTask(task.id)}>
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
        {error && <p className="error">{error}</p>}
      </section>
    </div>
  );
}
