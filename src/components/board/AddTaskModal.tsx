import { type FormEvent, useState } from 'react';
import type { User, Task } from '../../types/domain';
import { useBoardStore } from '../../store/boardStore';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';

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
          <Input
            label="Title"
            id="new-task-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <Select
            label="Priority"
            id="new-task-priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value as Task['priority'])}
            options={[
              { value: 'low', label: 'Low' },
              { value: 'medium', label: 'Medium' },
              { value: 'high', label: 'High' },
            ]}
          />

          <Select
            label="Assignee"
            id="new-task-assignee"
            value={assigneeId}
            onChange={(e) => setAssigneeId(Number(e.target.value))}
            options={users.map((u) => ({ value: String(u.id), label: u.name }))}
          />

          <Input
            label="Due date"
            id="new-task-due"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            required
          />

          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={resetAndClose}>
              Cancel
            </Button>
            <Button type="submit">Add task</Button>
          </div>
        </form>
      </div>
    </div>
  );
}