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

export interface TaskStats {
  total: number;
  completed: number;
  pending: number;
  byPriority: Record<Priority, number>;
}

export const PRIORITIES: Priority[] = ['low', 'medium', 'high', 'urgent'];
