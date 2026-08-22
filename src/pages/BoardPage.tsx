import { useEffect, useMemo, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  closestCorners,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { useTasksQuery, useUsersQuery, useCommentsQuery } from '../hooks/useTasksQuery';
import { useBoardStore } from '../store/boardStore';
import { Column } from '../components/board/Column';
import { TaskCard } from '../components/board/TaskCard';
import type { Task, TaskStatus } from '../types/domain';
import { TaskDrawer } from '../components/board/TaskDrawer';
import { AddTaskModal } from '../components/board/AddTaskModal';
import { Skeleton } from '../components/ui/Skeleton';

const COLUMNS: { status: TaskStatus; title: string }[] = [
  { status: 'backlog', title: 'Backlog' },
  { status: 'in-progress', title: 'In Progress' },
  { status: 'review', title: 'Review' },
  { status: 'done', title: 'Done' },
];

export function BoardPage() {
  const { data: initialTasks, isLoading } = useTasksQuery();
  const { data: users = [] } = useUsersQuery();
  const { data: initialComments } = useCommentsQuery();
  const setInitialTasks = useBoardStore((s) => s.setInitialTasks);
  const setInitialComments = useBoardStore((s) => s.setInitialComments);
  const tasks = useBoardStore((s) => s.tasks);
  const moveTask = useBoardStore((s) => s.moveTask);

  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isAddOpen, setIsAddOpen] = useState(false);

  useEffect(() => {
    if (initialTasks) setInitialTasks(initialTasks);
    if (initialComments) setInitialComments(initialComments);
  }, [initialTasks, initialComments, setInitialTasks, setInitialComments]);

  const usersById = useMemo(() => new Map(users.map((u) => [u.id, u])), [users]);

  const tasksByStatus = useMemo(() => {
    const map: Record<TaskStatus, Task[]> = { backlog: [], 'in-progress': [], review: [], done: [] };
    for (const task of tasks) {
      map[task.status].push(task);
    }
    for (const status of Object.keys(map) as TaskStatus[]) {
      map[status].sort((a, b) => a.order - b.order);
    }
    return map;
  }, [tasks]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  function handleDragStart(event: DragStartEvent) {
    const task = tasks.find((t) => t.id === event.active.id);
    setActiveTask(task ?? null);
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveTask(null);
    if (!over) return;

    const activeTaskItem = tasks.find((t) => t.id === active.id);
    if (!activeTaskItem) return;

    const overIsColumn = COLUMNS.some((c) => c.status === over.id);
    const targetStatus = overIsColumn
      ? (over.id as TaskStatus)
      : tasks.find((t) => t.id === over.id)?.status;

    if (!targetStatus) return;

    const destinationTasks = tasksByStatus[targetStatus];
    const overIndex = overIsColumn
      ? destinationTasks.length
      : destinationTasks.findIndex((t) => t.id === over.id);

    moveTask(activeTaskItem.id, targetStatus, overIndex === -1 ? destinationTasks.length : overIndex);
  }

  if (isLoading) {
    return (
      <div className="flex gap-4">
        {COLUMNS.map((col) => (
          <div key={col.status} className="flex w-72 flex-shrink-0 flex-col gap-2">
            <Skeleton className="h-6 w-24" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-slate-900">Sprint Board</h1>
        <button
          onClick={() => setIsAddOpen(true)}
          className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          + Add task
        </button>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-4 overflow-x-auto pb-4 md:overflow-visible">
          {COLUMNS.map((col) => (
            <Column
              key={col.status}
              status={col.status}
              title={col.title}
              tasks={tasksByStatus[col.status]}
              usersById={usersById}
              onOpenTask={setSelectedTask}
            />
          ))}
        </div>

        <DragOverlay>
          {activeTask && (
            <TaskCard task={activeTask} assignee={usersById.get(activeTask.assigneeId)} onOpen={() => { }} />
          )}
        </DragOverlay>
      </DndContext>

      <TaskDrawer task={selectedTask} users={users} onClose={() => setSelectedTask(null)} />
      <AddTaskModal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} users={users} />
    </div>
  );
}