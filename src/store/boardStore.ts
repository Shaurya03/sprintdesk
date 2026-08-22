import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Task, TaskStatus } from '../types/domain';

interface NewTaskInput {
  title: string;
  priority: Task['priority'];
  assigneeId: number;
  dueDate: string;
  description?: string;
}

interface CommentEntry {
  id: number;
  taskId: number;
  message: string;
}

interface BoardState {
  tasks: Task[];
  comments: CommentEntry[];
  isHydrated: boolean;
  setInitialTasks: (tasks: Task[]) => void;
  setInitialComments: (comments: CommentEntry[]) => void;
  moveTask: (taskId: number, toStatus: TaskStatus, toIndex: number) => void;
  addTask: (input: NewTaskInput) => void;
  deleteTask: (taskId: number) => void;
  updateTask: (taskId: number, changes: Partial<Task>) => void;
  getTasksByStatus: (status: TaskStatus) => Task[];
  addComment: (taskId: number, message: string) => void;
  getCommentsForTask: (taskId: number) => CommentEntry[];
}

export const useBoardStore = create<BoardState>()(
  persist(
    (set, get) => ({
      tasks: [],
      comments: [],
      isHydrated: false,

      setInitialTasks: (tasks) => {
        const current = get().tasks;
        if (current.length === 0) {
          set({ tasks, isHydrated: true });
        } else {
          set({ isHydrated: true });
        }
      },

      setInitialComments: (comments) => {
        const current = get().comments;
        if (current.length === 0) {
          set({ comments });
        }
      },

      moveTask: (taskId, toStatus, toIndex) => {
        set((state) => {
          const task = state.tasks.find((t) => t.id === taskId);
          if (!task) return state;

          const withoutTask = state.tasks.filter((t) => t.id !== taskId);
          const destinationTasks = withoutTask
            .filter((t) => t.status === toStatus)
            .sort((a, b) => a.order - b.order);

          destinationTasks.splice(toIndex, 0, { ...task, status: toStatus });

          const reorderedDestination = destinationTasks.map((t, idx) => ({
            ...t,
            order: idx,
            updatedAt: t.id === taskId ? new Date().toISOString() : t.updatedAt,
          }));

          const otherTasks = withoutTask.filter((t) => t.status !== toStatus);

          return { tasks: [...otherTasks, ...reorderedDestination] };
        });
      },

      addTask: (input) => {
        set((state) => {
          const backlogTasks = state.tasks.filter((t) => t.status === 'backlog');
          const newTask: Task = {
            id: Date.now(),
            title: input.title,
            description: input.description ?? '',
            status: 'backlog',
            priority: input.priority,
            assigneeId: input.assigneeId,
            dueDate: input.dueDate,
            sprintId: 0,
            order: backlogTasks.length,
            createdAt: new Date().toISOString(),
            completedAt: null,
            updatedAt: new Date().toISOString(),
          };
          return { tasks: [...state.tasks, newTask] };
        });
      },

      deleteTask: (taskId) => {
        set((state) => ({ tasks: state.tasks.filter((t) => t.id !== taskId) }));
      },

      updateTask: (taskId, changes) => {
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === taskId ? { ...t, ...changes, updatedAt: new Date().toISOString() } : t
          ),
        }));
      },

      getTasksByStatus: (status) => {
        return get()
          .tasks.filter((t) => t.status === status)
          .sort((a, b) => a.order - b.order);
      },

      addComment: (taskId, message) => {
        set((state) => ({
          comments: [...state.comments, { id: Date.now(), taskId, message }],
        }));
      },

      getCommentsForTask: (taskId) => {
        return get().comments.filter((c) => c.taskId === taskId);
      },
    }),
    {
      name: 'sprintdesk_board_state',
      partialize: (state) => ({ tasks: state.tasks, comments: state.comments }),
    }
  )
);