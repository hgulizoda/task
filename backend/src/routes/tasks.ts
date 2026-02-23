import { Router, Request, Response } from 'express';
import type { CreateTaskBody, UpdateTaskBody, TaskStats, Priority } from '../types.js';
import { PRIORITIES } from '../types.js';
import * as store from '../store.js';

const router = Router();

router.get('/stats', (_req: Request, res: Response) => {
  try {
    const all = store.getAllTasks();
    const completed = all.filter((t) => t.completed).length;
    const stats: TaskStats = {
      total: all.length,
      completed,
      pending: all.length - completed,
      byPriority: { low: 0, medium: 0, high: 0, urgent: 0 },
    };
    for (const t of all) {
      const p = t.priority ?? 'medium';
      if (stats.byPriority[p] !== undefined) stats.byPriority[p]++;
    }
    return res.json(stats);
  } catch (err) {
    console.error('GET /api/tasks/stats error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

router.get('/', (req: Request, res: Response) => {
  try {
    const priority = req.query.priority as string | undefined;
    const completed = req.query.completed as string | undefined;
    const list = store.getAllTasks({ priority, completed });
    return res.json(list);
  } catch (err) {
    console.error('GET /api/tasks error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/', (req: Request, res: Response) => {
  try {
    const body = (req.body ?? {}) as CreateTaskBody;
    const title = body?.title;
    const priority = body?.priority;

    if (title === undefined || title === null) {
      return res.status(400).json({ error: 'title is required' });
    }
    if (typeof title !== 'string' || !title.trim()) {
      return res.status(400).json({ error: 'title must be a non-empty string' });
    }
    const pr = priority ?? 'medium';
    if (typeof pr !== 'string' || !PRIORITIES.includes(pr as Priority)) {
      return res.status(400).json({
        error: `priority must be one of: ${PRIORITIES.join(', ')}`,
      });
    }

    const task = store.createTask({
      title: title.trim(),
      description: typeof body?.description === 'string' ? body.description : undefined,
      priority: pr as Priority,
    });
    return res.status(201).json(task);
  } catch (err) {
    console.error('POST /api/tasks error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

router.patch('/:id', (req: Request, res: Response) => {
  const id = req.params.id;
  const existing = store.getTaskById(id);
  if (!existing) {
    return res.status(404).json({ error: 'Task not found' });
  }

  const body = req.body as UpdateTaskBody;
  const updates: Parameters<typeof store.updateTask>[1] = {};

  if (body.title !== undefined) {
    if (typeof body.title !== 'string' || !body.title.trim()) {
      return res.status(400).json({ error: 'title must be a non-empty string' });
    }
    updates.title = body.title.trim();
  }
  if (body.description !== undefined) {
    updates.description = typeof body.description === 'string' ? body.description : undefined;
  }
  if (body.priority !== undefined) {
    if (!PRIORITIES.includes(body.priority)) {
      return res.status(400).json({
        error: `priority must be one of: ${PRIORITIES.join(', ')}`,
      });
    }
    updates.priority = body.priority;
  }
  if (typeof body.completed === 'boolean') {
    updates.completed = body.completed;
  }

  const updated = store.updateTask(id, updates);
  res.json(updated);
});

router.delete('/:id', (req: Request, res: Response) => {
  const id = req.params.id;
  const existed = store.deleteTask(id);
  if (!existed) {
    return res.status(404).json({ error: 'Task not found' });
  }
  res.status(200).json({ message: 'Task deleted' });
});

export default router;
