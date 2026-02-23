import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { Group } from "@mantine/core";
import type { Task } from "../types";
import type { DropZoneId } from "./DroppableColumn";
import { TaskItem } from "./TaskItem";

function GripHandle() {
  return (
    <span
      style={{
        display: "inline-flex",
        flexDirection: "column",
        gap: 2,
        cursor: "grab",
        padding: "4px 2px",
        color: "var(--mantine-color-dimmed)",
        touchAction: "none",
      }}
      aria-hidden
    >
      <span style={{ lineHeight: 1 }}>⋮</span>
      <span style={{ lineHeight: 1 }}>⋮</span>
      <span style={{ lineHeight: 1 }}>⋮</span>
    </span>
  );
}

interface DraggableTaskItemProps {
  task: Task;
  columnId: DropZoneId;
  onToggle: (task: Task) => void;
  onDelete: (id: string) => void;
  disabled?: boolean;
}

export function DraggableTaskItem({
  task,
  columnId,
  onToggle,
  onDelete,
  disabled,
}: DraggableTaskItemProps) {
  const dragId = `${columnId}-${task.id}`;
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: dragId,
      data: { task },
    });

  const baseStyle: React.CSSProperties = {
    opacity: isDragging ? 0 : 1,
  };
  const style = transform
    ? { ...baseStyle, transform: CSS.Translate.toString(transform) }
    : baseStyle;

  return (
    <div ref={setNodeRef} style={style}>
      <Group
        wrap="nowrap"
        align="flex-start"
        gap="xs"
        style={{ alignItems: "stretch" }}
      >
        <div
          {...listeners}
          {...attributes}
          style={{ touchAction: "none", display: "flex", alignItems: "center" }}
        >
          <GripHandle />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <TaskItem
            task={task}
            onToggle={onToggle}
            onDelete={onDelete}
            disabled={disabled}
          />
        </div>
      </Group>
    </div>
  );
}
