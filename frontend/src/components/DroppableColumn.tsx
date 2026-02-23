import { useDroppable } from '@dnd-kit/core';
import { Box } from '@mantine/core';

export type DropZoneId = 'all' | 'pending' | 'completed';

interface DroppableColumnProps {
  id: DropZoneId;
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

export function DroppableColumn({ id, children, className, style }: DroppableColumnProps) {
  const { setNodeRef } = useDroppable({ id });

  return (
    <Box
      ref={setNodeRef}
      className={className}
      style={{ ...style, minHeight: 60 }}
    >
      {children}
    </Box>
  );
}
