import { Stack, Text } from "@mantine/core";
import type { Task } from "../types";
import type { DropZoneId } from "./DroppableColumn";
import { TaskItem } from "./TaskItem";
import { DraggableTaskItem } from "./DraggableTaskItem";

interface TaskListProps {
  tasks: Task[];
  onToggle: (task: Task) => void;
  onDelete: (id: string) => void;
  loading?: boolean;
  disabled?: boolean;
  emptyMessage?: string;
  draggable?: boolean;
  columnId?: DropZoneId;
}

export function TaskList({
  tasks,
  onToggle,
  onDelete,
  loading,
  disabled,
  emptyMessage,
  draggable,
  columnId,
}: TaskListProps) {
  const defaultEmptyMessage =
    "No tasks match the current filters. Add one above or change filters.";

  if (loading) {
    return (
      <Text size="sm" c="dimmed" py="md" aria-live="polite">
        Loading tasks…
      </Text>
    );
  }

  if (tasks.length === 0) {
    return (
      <Text size="sm" c="dimmed" py="md" role="status">
        {emptyMessage ?? defaultEmptyMessage}
      </Text>
    );
  }

  return (
    <Stack
      gap="xs"
      component="ul"
      aria-label="Task list"
      style={{ listStyle: "none", margin: 0, padding: 0 }}
    >
      {tasks.map((task) =>
        draggable && columnId ? (
          <DraggableTaskItem
            key={`${columnId}-${task.id}`}
            task={task}
            columnId={columnId}
            onToggle={onToggle}
            onDelete={onDelete}
            disabled={disabled}
          />
        ) : (
          <TaskItem
            key={task.id}
            task={task}
            onToggle={onToggle}
            onDelete={onDelete}
            disabled={disabled}
          />
        ),
      )}
    </Stack>
  );
}
