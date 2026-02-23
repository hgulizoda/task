import { Select, Group, Paper, Box } from '@mantine/core';
import { PRIORITIES } from '../types';

export type FilterState = {
  priority: string;
};

interface FilterBarProps {
  filters: FilterState;
  onFilterChange: (filters: FilterState) => void;
  compact?: boolean;
}

const priorityColors: Record<string, string> = {
  '': 'gray',
  low: 'blue',
  medium: 'yellow',
  high: 'orange',
  urgent: 'red',
};

const priorityOptions = [
  { value: '', label: 'All' },
  ...PRIORITIES.map((p) => ({ value: p, label: p })),
];

export function FilterBar({ filters, onFilterChange, compact }: FilterBarProps) {
  const controls = (
    <Group gap="md" wrap="wrap">
      <Select
        label={compact ? undefined : 'Priority'}
        placeholder="Priority"
        data={priorityOptions}
        value={filters.priority}
        onChange={(v) => onFilterChange({ priority: v ?? '' })}
        aria-label="Filter by priority"
        size="sm"
        w={140}
        renderOption={({ option }) => (
          <Group gap="xs">
            <Box
              w={8}
              h={8}
              style={{
                borderRadius: 4,
                backgroundColor: `var(--mantine-color-${priorityColors[option.value] ?? 'gray'}-6)`,
              }}
            />
            <span>{option.label}</span>
          </Group>
        )}
      />
    </Group>
  );

  if (compact) {
    return <Group gap="md">{controls}</Group>;
  }

  return (
    <Paper p="md" withBorder>
      {controls}
    </Paper>
  );
}
