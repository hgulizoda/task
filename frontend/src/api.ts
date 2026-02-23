import type { Task, TaskStats } from './types';

const API_BASE = '/api/tasks';

async function parseJson<T>(res: Response): Promise<T> {
  const text = await res.text();
  if (!text.trim()) {
    if (!res.ok) throw new Error(res.statusText || 'Request failed');
    return undefined as T;
  }
  try {
    return JSON.parse(text) as T;
  } catch {
    if (!res.ok) throw new Error(res.statusText || 'Request failed');
    throw new Error('Invalid response from server');
  }
}

export async function fetchTasks(params?: {
  priority?: string;
  completed?: string;
}): Promise<Task[]> {
  const search = new URLSearchParams();
  if (params?.priority) search.set('priority', params.priority);
  if (params?.completed === 'true' || params?.completed === 'false') search.set('completed', params.completed);
  const url = search.toString() ? `${API_BASE}?${search}` : API_BASE;
  const res = await fetch(url);
  if (!res.ok) throw new Error(res.statusText || 'Failed to fetch tasks');
  const data = await parseJson<Task[]>(res);
  return Array.isArray(data) ? data : [];
}

export async function fetchStats(): Promise<TaskStats> {
  const res = await fetch(`${API_BASE}/stats`);
  if (!res.ok) throw new Error(res.statusText || 'Failed to fetch stats');
  const data = await parseJson<TaskStats>(res);
  if (!data) throw new Error('Invalid response from server');
  return data;
}

export async function createTask(data: {
  title: string;
  description?: string;
  priority: Task['priority'];
}): Promise<Task> {
  const res = await fetch(API_BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const json = await parseJson<Task & { error?: string }>(res);
  if (!res.ok) throw new Error(json?.error || res.statusText);
  if (!json) throw new Error('Invalid response from server');
  return json as Task;
}

export async function updateTask(
  id: string,
  updates: Partial<Pick<Task, 'title' | 'description' | 'priority' | 'completed'>>
): Promise<Task> {
  const res = await fetch(`${API_BASE}/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  });
  const json = await parseJson<Task & { error?: string }>(res);
  if (!res.ok) throw new Error(json?.error || res.statusText);
  if (!json) throw new Error('Invalid response from server');
  return json as Task;
}

export async function deleteTask(id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/${id}`, { method: 'DELETE' });
  if (!res.ok) {
    const json = await parseJson<{ error?: string }>(res).catch(
      (): { error?: string } => ({})
    );
    throw new Error(json.error || res.statusText);
  }
}
