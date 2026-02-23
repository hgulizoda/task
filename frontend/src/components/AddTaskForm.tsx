import { useState, FormEvent, ChangeEvent } from "react";
import {
  TextInput,
  Textarea,
  Select,
  Button,
  Stack,
  Paper,
  Group,
  Box,
} from "@mantine/core";
import type { Priority } from "../types";
import { PRIORITIES } from "../types";

interface AddTaskFormProps {
  onSubmit: (data: {
    title: string;
    description?: string;
    priority: Priority;
  }) => Promise<unknown>;
  disabled?: boolean;
}

const priorityColors: Record<Priority, string> = {
  low: "blue",
  medium: "yellow",
  high: "orange",
  urgent: "red",
};

const priorityData = PRIORITIES.map((p) => ({ value: p, label: p }));

export function AddTaskForm({ onSubmit, disabled }: AddTaskFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const t = title.trim();
    if (!t) return;
    setSubmitting(true);
    try {
      await onSubmit({
        title: t,
        description: description.trim() || undefined,
        priority,
      });
      setTitle("");
      setDescription("");
      setPriority("medium");
    } catch {
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Paper p="md" withBorder>
      <form onSubmit={handleSubmit}>
        <Stack gap="sm">
          <TextInput
            label="Title"
            placeholder="Task title"
            value={title}
            onChange={(e: ChangeEvent<HTMLInputElement>) =>
              setTitle(e.target.value)
            }
            required
            disabled={disabled}
            aria-required
            size="sm"
          />
          <Textarea
            label="Description"
            placeholder="Optional description"
            value={description}
            onChange={(e: ChangeEvent<HTMLTextAreaElement>) =>
              setDescription(e.target.value)
            }
            disabled={disabled}
            rows={2}
            minRows={2}
            size="sm"
          />
          <Select
            label="Priority"
            data={priorityData}
            value={priority}
            onChange={(v) => setPriority((v ?? "medium") as Priority)}
            disabled={disabled}
            size="sm"
            renderOption={({ option }) => (
              <Group gap="xs">
                <Box
                  w={8}
                  h={8}
                  style={{
                    borderRadius: 4,
                    backgroundColor: `var(--mantine-color-${priorityColors[option.value as Priority] ?? "gray"}-6)`,
                  }}
                />
                <span>{option.label}</span>
              </Group>
            )}
          />
          <Button
            type="submit"
            variant="light"
            color="cyan"
            size="sm"
            disabled={disabled || submitting || !title.trim()}
          >
            {submitting ? "Adding…" : "Add task"}
          </Button>
        </Stack>
      </form>
    </Paper>
  );
}
