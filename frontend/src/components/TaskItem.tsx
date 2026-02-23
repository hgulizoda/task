import { useState } from 'react';
import { Checkbox, Group, Text, Badge, Button, Paper, Modal } from '@mantine/core';
import type { Task } from '../types';
import type { Priority } from '../types';

interface TaskItemProps {
  task: Task;
  onToggle: (task: Task) => void;
  onDelete: (id: string) => void;
  disabled?: boolean;
}

const priorityColors: Record<Priority, string> = {
  low: 'blue',
  medium: 'yellow',
  high: 'orange',
  urgent: 'red',
};

export function TaskItem({ task, onToggle, onDelete, disabled }: TaskItemProps) {
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  function handleDeleteClick() {
    setDeleteModalOpen(true);
  }

  function handleConfirmDelete() {
    onDelete(task.id);
    setDeleteModalOpen(false);
  }

  return (
    <>
      <Modal
        opened={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Delete task?"
        centered
      >
        <Text size="sm" c="dimmed">
          Are you sure you want to delete &quot;{task.title}&quot;? This cannot be undone.
        </Text>
        <Group justify="flex-end" gap="xs" mt="md">
          <Button variant="default" onClick={() => setDeleteModalOpen(false)}>
            Cancel
          </Button>
          <Button variant="filled" color="red" onClick={handleConfirmDelete}>
            Delete
          </Button>
        </Group>
      </Modal>
      <Paper component="li" p="sm" withBorder data-priority={task.priority} style={{ position: 'relative' }}>
        <Group justify="space-between" align="flex-start" wrap="nowrap" gap="sm">
          <Group align="flex-start" gap="sm" wrap="nowrap" style={{ minWidth: 0, flex: 1 }}>
            <Checkbox
              checked={task.completed}
              onChange={() => onToggle(task)}
              disabled={disabled}
              aria-label={`Mark "${task.title}" as ${task.completed ? 'incomplete' : 'complete'}`}
              mt={2}
            />
            <div style={{ minWidth: 0, flex: 1 }}>
              <Text
                size="sm"
                fw={500}
                td={task.completed ? 'line-through' : undefined}
                c={task.completed ? 'dimmed' : undefined}
              >
                {task.title}
              </Text>
              {task.description && (
                <Text size="xs" c="dimmed" mt={2}>
                  {task.description}
                </Text>
              )}
              <Badge variant="light" color={priorityColors[task.priority]} size="xs" mt="xs">
                {task.priority}
              </Badge>
            </div>
          </Group>
          <Group gap="xs" wrap="nowrap" align="flex-start">
            <Button
              size="xs"
              variant="subtle"
              color="red"
              onClick={handleDeleteClick}
              disabled={disabled}
              aria-label={`Delete task "${task.title}"`}
            >
              Delete
            </Button>
          </Group>
        </Group>
      {task.createdAt && (
        <Text
          size="xs"
          c="dimmed"
          style={{
            position: 'absolute',
            right: 12,
            bottom: 12,
          }}
        >
          {new Date(task.createdAt).toLocaleString(undefined, {
            dateStyle: 'short',
            timeStyle: 'short',
          })}
        </Text>
      )}
    </Paper>
    </>
  );
}
