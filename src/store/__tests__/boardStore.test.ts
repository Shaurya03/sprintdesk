import { beforeEach, describe, expect, it } from 'vitest';
import { useBoardStore } from '../boardStore';
import type { Task } from '../../types/domain';

function makeTask(overrides: Partial<Task> = {}): Task {
  return {
    id: 1,
    title: 'Sample task',
    description: '',
    status: 'backlog',
    priority: 'medium',
    assigneeId: 1,
    dueDate: '2026-08-25',
    sprintId: 1,
    order: 0,
    createdAt: '2026-08-20T00:00:00Z',
    completedAt: null,
    updatedAt: '2026-08-20T00:00:00Z',
    ...overrides,
  };
}

describe('boardStore', () => {
  beforeEach(() => {
    localStorage.clear();
    useBoardStore.setState({ tasks: [], comments: [], isHydrated: false });
  });

  describe('addTask', () => {
    it('adds a new task to the backlog column', () => {
      useBoardStore.getState().addTask({
        title: 'New feature',
        priority: 'high',
        assigneeId: 2,
        dueDate: '2026-09-01',
      });

      const tasks = useBoardStore.getState().tasks;
      expect(tasks).toHaveLength(1);
      expect(tasks[0]).toMatchObject({
        title: 'New feature',
        status: 'backlog',
        priority: 'high',
        assigneeId: 2,
      });
    });

    it('appends after existing backlog tasks with the correct order', () => {
      useBoardStore.setState({ tasks: [makeTask({ id: 1, status: 'backlog', order: 0 })] });
      useBoardStore.getState().addTask({
        title: 'Second backlog task',
        priority: 'low',
        assigneeId: 1,
        dueDate: '2026-09-01',
      });

      const backlogTasks = useBoardStore.getState().tasks.filter((t) => t.status === 'backlog');
      expect(backlogTasks).toHaveLength(2);
      expect(backlogTasks[1].order).toBe(1);
    });
  });

  describe('deleteTask', () => {
    it('removes the task with the given id', () => {
      useBoardStore.setState({ tasks: [makeTask({ id: 1 }), makeTask({ id: 2 })] });
      useBoardStore.getState().deleteTask(1);

      const tasks = useBoardStore.getState().tasks;
      expect(tasks).toHaveLength(1);
      expect(tasks[0].id).toBe(2);
    });

    it('is a no-op when the id does not exist', () => {
      useBoardStore.setState({ tasks: [makeTask({ id: 1 })] });
      useBoardStore.getState().deleteTask(999);
      expect(useBoardStore.getState().tasks).toHaveLength(1);
    });
  });

  describe('moveTask', () => {
    it('moves a task from one column to another', () => {
      useBoardStore.setState({
        tasks: [
          makeTask({ id: 1, status: 'backlog', order: 0 }),
          makeTask({ id: 2, status: 'in-progress', order: 0 }),
        ],
      });

      useBoardStore.getState().moveTask(1, 'in-progress', 0);

      const task1 = useBoardStore.getState().tasks.find((t) => t.id === 1);
      expect(task1?.status).toBe('in-progress');
    });

    it('reorders tasks within the same column', () => {
      useBoardStore.setState({
        tasks: [
          makeTask({ id: 1, status: 'backlog', order: 0 }),
          makeTask({ id: 2, status: 'backlog', order: 1 }),
          makeTask({ id: 3, status: 'backlog', order: 2 }),
        ],
      });

      useBoardStore.getState().moveTask(3, 'backlog', 0);

      const backlog = useBoardStore
        .getState()
        .tasks.filter((t) => t.status === 'backlog')
        .sort((a, b) => a.order - b.order);

      expect(backlog.map((t) => t.id)).toEqual([3, 1, 2]);
    });

    it('does not mutate state when the task id does not exist', () => {
      const initialTasks = [makeTask({ id: 1, status: 'backlog', order: 0 })];
      useBoardStore.setState({ tasks: initialTasks });

      useBoardStore.getState().moveTask(999, 'done', 0);

      expect(useBoardStore.getState().tasks).toEqual(initialTasks);
    });
  });
});