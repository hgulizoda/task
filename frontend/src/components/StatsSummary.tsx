import { Group, Badge, Text, Paper, Skeleton } from '@mantine/core';
import type { TaskStats } from '../types';
import type { Priority } from '../types';

interface StatsSummaryProps {
  stats: TaskStats | null;
  loading?: boolean;
  compact?: boolean;
}

const priorityColors: Record<Priority, string> = {
  low: 'blue',
  medium: 'yellow',
  high: 'orange',
  urgent: 'red',
};

export function StatsSummary({ stats, loading, compact }: StatsSummaryProps) {
  if (loading && !stats) {
    return (
      <Paper p={compact ? 'xs' : 'md'} withBorder={!compact}>
        <Skeleton height={24} width="60%" mb="xs" />
        <Skeleton height={20} width="40%" />
      </Paper>
    );
  }
  if (!stats) return null;

  const content = (
    <>
      <Group gap="md" mb={compact ? 0 : 'xs'} wrap="nowrap">
        <Text size="sm" c="gray.4">
          <Text span fw={700} c="blue.4" inherit>{stats.total}</Text> total
        </Text>
        <Text size="sm" c="gray.4">
          <Text span fw={700} c="teal.4" inherit>{stats.completed}</Text> completed
        </Text>
        <Text size="sm" c="gray.4">
          <Text span fw={700} c="orange.4" inherit>{stats.pending}</Text> pending
        </Text>
      </Group>
      {!compact && (
        <Group gap="xs">
          {(Object.entries(stats.byPriority) as [Priority, number][]).map(([priority, count]) => (
            <Badge key={priority} variant="light" color={priorityColors[priority]} size="sm">
              {priority}: {count}
            </Badge>
          ))}
        </Group>
      )}
    </>
  );

  if (compact) {
    return (
      <Group component="section" aria-label="Task statistics" gap="md">
        {content}
      </Group>
    );
  }

  return (
    <Paper p="md" withBorder component="section" aria-label="Task statistics">
      {content}
    </Paper>
  );
}
