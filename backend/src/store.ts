import type { Task } from './types.js';
import { randomUUID } from 'crypto';

const tasks = new Map<string, Task>();

function isValidPriority(p: string): p is Task['priority'] {
  return ['low', 'medium', 'high', 'urgent'].includes(p);
}

export function getAllTasks(filters?: { priority?: string; completed?: string }): Task[] {
  let list = Array.from(tasks.values());
  if (filters?.priority && isValidPriority(filters.priority)) {
    list = list.filter((t) => t.priority === filters.priority);
  }
  if (filters?.completed === 'true' || filters?.completed === 'false') {
    const completed = filters.completed === 'true';
    list = list.filter((t) => t.completed === completed);
  }
  return list;
}

export function getTaskById(id: string): Task | undefined {
  return tasks.get(id);
}

export function createTask(data: { title: string; description?: string; priority: Task['priority'] }): Task {
  const task: Task = {
    id: randomUUID(),
    title: data.title.trim(),
    description: data.description?.trim(),
    priority: data.priority,
    completed: false,
    createdAt: new Date().toISOString(),
  };
  tasks.set(task.id, task);
  return task;
}

export function updateTask(
  id: string,
  updates: Partial<Pick<Task, 'title' | 'description' | 'priority' | 'completed'>>
): Task | undefined {
  const task = tasks.get(id);
  if (!task) return undefined;

  if (updates.title !== undefined) task.title = updates.title.trim();
  if (updates.description !== undefined) task.description = updates.description?.trim();
  if (updates.priority !== undefined) task.priority = updates.priority;
  if (updates.completed !== undefined) {
    task.completed = updates.completed;
    task.completedAt = updates.completed ? new Date().toISOString() : undefined;
  }
  return task;
}

export function deleteTask(id: string): boolean {
  return tasks.delete(id);
}
