import { useEffect, useState, useMemo } from 'react';
import type { Task, User } from '../../types/domain';
import { useBoardStore } from '../../store/boardStore';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { useToast } from '../../hooks/useToast';

interface TaskDrawerProps {
  task: Task | null;
  users: User[];
  onClose: () => void;
}

export function TaskDrawer({ task, users, onClose }: TaskDrawerProps) {
  const updateTask = useBoardStore((s) => s.updateTask);
  const deleteTask = useBoardStore((s) => s.deleteTask);
  const addComment = useBoardStore((s) => s.addComment);
  const allComments = useBoardStore((s) => s.comments);
  const comments = useMemo(
    () => (task ? allComments.filter((c) => c.taskId === task.id) : []),
    [allComments, task]
  );
  const { showToast } = useToast();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Task['priority']>('medium');
  const [assigneeId, setAssigneeId] = useState<number>(0);
  const [newComment, setNewComment] = useState('');
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  useEffect(() => {
    if (!task) return;
    setTitle(task.title);
    setDescription(task.description);
    setPriority(task.priority);
    setAssigneeId(task.assigneeId);
    setConfirmingDelete(false);
  }, [task]);

  if (!task) return null;

  function handleSave() {
    if (!task) return;
    updateTask(task.id, { title, description, priority, assigneeId });
    showToast('Task updated', 'success');
    onClose();
  }

  function handleDelete() {
    if (!task) return;
    deleteTask(task.id);
    showToast('Task deleted', 'success');
    onClose();
  }

  function handleAddComment() {
    if (!newComment.trim() || !task) return;
    addComment(task.id, newComment.trim());
    setNewComment('');
    showToast('Comment added', 'success');
  }

  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      <div className="flex-1 bg-black/40" onClick={onClose} />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Task details"
        className="flex h-full w-full max-w-md flex-col overflow-y-auto bg-white p-6 shadow-xl"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Task Details</h2>
          <button
            onClick={onClose}
            aria-label="Close task details"
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100"
          >
            ✕
          </button>
        </div>

        <div className="flex flex-col gap-4">
          <Input label="Title" id="task-title" value={title} onChange={(e) => setTitle(e.target.value)} />

          <div className="flex flex-col gap-1">
            <label htmlFor="task-desc" className="text-sm font-medium text-slate-700">Description</label>
            <textarea
              id="task-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <Select
            label="Priority"
            id="task-priority"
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
            id="task-assignee"
            value={assigneeId}
            onChange={(e) => setAssigneeId(Number(e.target.value))}
            options={users.map((u) => ({ value: String(u.id), label: u.name }))}
          />

          <div className="flex gap-2">
            <Button onClick={handleSave}>Save changes</Button>

            {!confirmingDelete ? (
              <Button variant="danger" onClick={() => setConfirmingDelete(true)}>
                Delete
              </Button>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-sm text-slate-600">Are you sure?</span>
                <Button variant="danger" onClick={handleDelete}>
                  Confirm
                </Button>
                <Button variant="secondary" onClick={() => setConfirmingDelete(false)}>
                  Cancel
                </Button>
              </div>
            )}
          </div>

          <hr className="border-slate-200" />

          <div>
            <h3 className="mb-2 text-sm font-semibold text-slate-700">Comments</h3>
            <div className="flex flex-col gap-2">
              {comments.map((c) => (
                <div key={c.id} className="rounded-md bg-slate-50 p-2 text-sm text-slate-700">{c.message}</div>
              ))}
              {comments.length === 0 && <p className="text-sm text-slate-400">No comments yet.</p>}
            </div>

            <div className="mt-3 flex gap-2">
              <input
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Add a comment…"
                aria-label="Add a comment"
                className="flex-1 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              />
              <Button onClick={handleAddComment}>Post</Button>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}