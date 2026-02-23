import { useEffect, useCallback, useState } from "react";
import {
  DndContext,
  DragOverlay,
  pointerWithin,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { snapCenterToCursor } from "@dnd-kit/modifiers";
import { Container, Title, Alert, Flex, Box, Text } from "@mantine/core";
import type { Task } from "./types";
import { useTaskApi } from "./hooks/useTaskApi";
import { StatsSummary } from "./components/StatsSummary";
import { FilterBar, type FilterState } from "./components/FilterBar";
import { AddTaskForm } from "./components/AddTaskForm";
import { TaskList } from "./components/TaskList";
import { TaskItem } from "./components/TaskItem";
import { DroppableColumn, type DropZoneId } from "./components/DroppableColumn";

function App() {
  const {
    tasks,
    stats,
    loading,
    error,
    filters,
    refresh,
    createTask,
    toggleComplete,
    setCompleted,
    removeTask,
    updateFilters,
  } = useTaskApi();

  const [activeTask, setActiveTask] = useState<Task | null>(null);

  useEffect(() => {
    if (!activeTask) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [activeTask]);

  const handleDragStart = useCallback((event: DragStartEvent) => {
    const task = event.active.data.current?.task as Task | undefined;
    setActiveTask(task ?? null);
  }, []);

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      setActiveTask(null);
      const { active, over } = event;
      if (!over || active.id === over.id) return;
      const dropZoneId = over.id as DropZoneId;
      if (dropZoneId !== "pending" && dropZoneId !== "completed") return;
      const task = active.data.current?.task as Task | undefined;
      if (!task) return;
      const targetCompleted = dropZoneId === "completed";
      if (task.completed !== targetCompleted) {
        setCompleted(task, targetCompleted);
      }
    },
    [setCompleted],
  );

  useEffect(() => {
    refresh();
  }, [filters.priority]);

  function handleFilterChange(newFilters: FilterState) {
    updateFilters({ priority: newFilters.priority });
  }

  return (
    <Box
      style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}
    >
      <Box
        component="header"
        className="app-header"
        py="md"
        px="md"
        style={{ borderBottom: "1px solid var(--mantine-color-dark-4)" }}
      >
        <Container size="xl">
          <Flex justify="space-between" align="center" gap="md" wrap="wrap">
            <Title order={1} size="h3" fw={600}>
              Task Manager
            </Title>
            <Flex align="center" gap="md" wrap="wrap">
              <StatsSummary
                stats={stats}
                loading={loading && tasks.length === 0}
                compact
              />
              <FilterBar
                filters={{ priority: filters.priority ?? "" }}
                onFilterChange={handleFilterChange}
                compact
              />
            </Flex>
          </Flex>
        </Container>
      </Box>

      {error && (
        <Container size="xl" py="xs" px="md">
          <Alert variant="light" color="red" role="alert">
            {error}
          </Alert>
        </Container>
      )}

      <Container
        size="xl"
        className="app-container"
        style={{ flex: 1, width: "100%" }}
        px="md"
        py="lg"
      >
        <Flex
          className="app-main-flex"
          align="stretch"
          wrap="wrap"
          style={{ width: "100%" }}
          gap="md"
        >
          <Box
            component="aside"
            className="panel-3d app-aside"
            aria-labelledby="add-task-heading"
            style={{ width: "25%", minWidth: 200, flexGrow: 0, flexShrink: 0 }}
          >
            <Title order={2} id="add-task-heading" size="h5" fw={600} mb="xs">
              Add task
            </Title>
            <AddTaskForm onSubmit={createTask} disabled={loading} />
          </Box>
          <Box
            component="main"
            className="panel-3d app-main"
            aria-labelledby="tasks-heading"
            style={{
              width: "70%",
              minWidth: 0,
              flexGrow: 1,
              display: "flex",
              flexDirection: "column",
            }}
          >
            <Title order={2} id="tasks-heading" size="h5" fw={600} mb="md">
              Tasks
            </Title>
            <DndContext
              collisionDetection={pointerWithin}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
            >
              <Flex
                className="app-task-columns"
                gap="md"
                style={{ flex: 1, minHeight: 0, overflow: "hidden" }}
              >
                <Box
                  className="app-task-col"
                  style={{
                    flex: 1,
                    minWidth: 0,
                    display: "flex",
                    flexDirection: "column",
                    overflow: "hidden",
                  }}
                >
                  <Text size="sm" fw={600} c="blue.4" mb="xs">
                    All
                  </Text>
                  <DroppableColumn
                    id="all"
                    className="app-task-col-scroll"
                    style={{ overflow: "auto", flex: 1, minHeight: 0 }}
                  >
                    <TaskList
                      tasks={tasks}
                      onToggle={toggleComplete}
                      onDelete={removeTask}
                      loading={loading}
                      disabled={loading}
                      emptyMessage="No tasks."
                      draggable
                      columnId="all"
                    />
                  </DroppableColumn>
                </Box>
                <Box
                  className="app-task-col"
                  style={{
                    flex: 1,
                    minWidth: 0,
                    display: "flex",
                    flexDirection: "column",
                    overflow: "hidden",
                  }}
                >
                  <Text size="sm" fw={600} c="orange.4" mb="xs">
                    Pending
                  </Text>
                  <DroppableColumn
                    id="pending"
                    className="app-task-col-scroll"
                    style={{ overflow: "auto", flex: 1, minHeight: 0 }}
                  >
                    <TaskList
                      tasks={tasks.filter((t) => !t.completed)}
                      onToggle={toggleComplete}
                      onDelete={removeTask}
                      loading={loading}
                      disabled={loading}
                      emptyMessage="No pending tasks."
                      draggable
                      columnId="pending"
                    />
                  </DroppableColumn>
                </Box>
                <Box
                  className="app-task-col"
                  style={{
                    flex: 1,
                    minWidth: 0,
                    display: "flex",
                    flexDirection: "column",
                    overflow: "hidden",
                  }}
                >
                  <Text size="sm" fw={600} c="teal.4" mb="xs">
                    Completed
                  </Text>
                  <DroppableColumn
                    id="completed"
                    className="app-task-col-scroll"
                    style={{ overflow: "auto", flex: 1, minHeight: 0 }}
                  >
                    <TaskList
                      tasks={tasks.filter((t) => t.completed)}
                      onToggle={toggleComplete}
                      onDelete={removeTask}
                      loading={loading}
                      disabled={loading}
                      emptyMessage="No completed tasks."
                      draggable
                      columnId="completed"
                    />
                  </DroppableColumn>
                </Box>
              </Flex>
              <DragOverlay
                modifiers={[snapCenterToCursor]}
                style={{ cursor: "grabbing", pointerEvents: "none" }}
              >
                {activeTask ? (
                  <TaskItem
                    task={activeTask}
                    onToggle={() => {}}
                    onDelete={() => {}}
                    disabled
                  />
                ) : null}
              </DragOverlay>
            </DndContext>
          </Box>
        </Flex>
      </Container>
    </Box>
  );
}

export default App;
