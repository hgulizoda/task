export type Priority = 'low' | 'medium' | 'high' | 'urgent';

export interface Task {
  id: string;
  title: string;
  description?: string;
  priority: Priority;
  completed: boolean;
  createdAt: string;
  completedAt?: string;
}

export interface CreateTaskBody {
  title?: string;
  description?: string;
  priority?: string;
}

export interface UpdateTaskBody {
  title?: string;
  description?: string;
  priority?: Priority;
  completed?: boolean;
}

export interface TaskStats {
  total: number;
  completed: number;
  pending: number;
  byPriority: Record<Priority, number>;
}

export const PRIORITIES: Priority[] = ['low', 'medium', 'high', 'urgent'];
