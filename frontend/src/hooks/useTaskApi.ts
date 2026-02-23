import { useState, useCallback } from 'react';
import type { Task, TaskStats } from '../types';
import * as api from '../api';

interface UseTaskApiFilters {
  priority?: string;
  completed?: string;
}

export function useTaskApi(initialFilters?: UseTaskApiFilters) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [stats, setStats] = useState<TaskStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [filters, setFilters] = useState<UseTaskApiFilters>(initialFilters ?? {});

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await api.fetchTasks(filters);
      setTasks(list);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, [filters.priority, filters.completed]);

  const loadStats = useCallback(async () => {
    try {
      const data = await api.fetchStats();
      setStats(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load stats');
    }
  }, []);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [list, statsData] = await Promise.all([
        api.fetchTasks(filters),
        api.fetchStats(),
      ]);
      setTasks(list);
      setStats(statsData);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Request failed');
    } finally {
      setLoading(false);
    }
  }, [filters.priority, filters.completed]);

  const createTask = useCallback(
    async (data: { title: string; description?: string; priority: Task['priority'] }) => {
      setError(null);
      try {
        const created = await api.createTask(data);
        setTasks((prev) => [...prev, created]);
        setStats((prev) =>
          prev
            ? {
                ...prev,
                total: prev.total + 1,
                pending: prev.pending + 1,
                byPriority: {
                  ...prev.byPriority,
                  [created.priority]: prev.byPriority[created.priority] + 1,
                },
              }
            : null
        );
        return created;
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to create task');
        throw e;
      }
    },
    []
  );

  const toggleComplete = useCallback(async (task: Task) => {
    setError(null);
    try {
      const updated = await api.updateTask(task.id, { completed: !task.completed });
      setTasks((prev) =>
        prev.map((t) => (t.id === task.id ? updated : t))
      );
      if (stats) {
        setStats({
          ...stats,
          completed: stats.completed + (updated.completed ? 1 : -1),
          pending: stats.pending + (updated.completed ? -1 : 1),
        });
      }
      return updated;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to update task');
      throw e;
    }
  }, [stats]);

  /** Set task completed state (e.g. when dropping in Pending vs Completed column). No-op if already in that state. */
  const setCompleted = useCallback(
    async (task: Task, completed: boolean) => {
      if (task.completed === completed) return task;
      setError(null);
      try {
        const updated = await api.updateTask(task.id, { completed });
        setTasks((prev) =>
          prev.map((t) => (t.id === task.id ? updated : t))
        );
        if (stats) {
          setStats({
            ...stats,
            completed: stats.completed + (completed ? 1 : -1),
            pending: stats.pending + (completed ? -1 : 1),
          });
        }
        return updated;
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to update task');
        throw e;
      }
    },
    [stats]
  );

  const removeTask = useCallback(async (id: string) => {
    setError(null);
    const removed = tasks.find((t) => t.id === id);
    try {
      await api.deleteTask(id);
      setTasks((prev) => prev.filter((t) => t.id !== id));
      if (stats && removed) {
        setStats({
          ...stats,
          total: stats.total - 1,
          completed: stats.completed - (removed.completed ? 1 : 0),
          pending: stats.pending - (removed.completed ? 0 : 1),
          byPriority: {
            ...stats.byPriority,
            [removed.priority]: stats.byPriority[removed.priority] - 1,
          },
        });
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to delete task');
      throw e;
    }
  }, [tasks, stats]);

  const updateFilters = useCallback((newFilters: UseTaskApiFilters) => {
    setFilters(newFilters);
  }, []);

  return {
    tasks,
    stats,
    loading,
    error,
    filters,
    loadTasks,
    loadStats,
    refresh,
    createTask,
    toggleComplete,
    setCompleted,
    removeTask,
    updateFilters,
  };
}
