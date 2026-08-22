import { type FormEvent, useState } from 'react';
import type { User, Task } from '../../types/domain';
import { useBoardStore } from '../../store/boardStore';

interface AddTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  users: User[];
}

export function AddTaskModal({ isOpen, onClose, users }: AddTaskModalProps) {
  const addTask = useBoardStore((s) => s.addTask);

  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<Task['priority']>('medium');
  const [assigneeId, setAssigneeId] = useState<number>(users[0]?.id ?? 1);
  const [dueDate, setDueDate] = useState('');

  if (!isOpen) return null;

  function resetAndClose() {
    setTitle('');
    setPriority('medium');
    setDueDate('');
    onClose();
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim() || !dueDate) return;

    addTask({ title: title.trim(), priority, assigneeId, dueDate });
    resetAndClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={resetAndClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-task-title"
        className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 id="add-task-title" className="text-lg font-semibold text-slate-900">Add new task</h2>
          <button
            onClick={resetAndClose}
            aria-label="Close dialog"
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label htmlFor="new-task-title" className="text-sm font-medium text-slate-700">Title</label>
            <input
              id="new-task-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="new-task-priority" className="text-sm font-medium text-slate-700">Priority</label>
            <select
              id="new-task-priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value as Task['priority'])}
              className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="new-task-assignee" className="text-sm font-medium text-slate-700">Assignee</label>
            <select
              id="new-task-assignee"
              value={assigneeId}
              onChange={(e) => setAssigneeId(Number(e.target.value))}
              className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            >
              {users.map((u) => (
                <option key={u.id} value={u.id}>{u.name}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="new-task-due" className="text-sm font-medium text-slate-700">Due date</label>
            <input
              id="new-task-due"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              required
              className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={resetAndClose}
              className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Add task
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}