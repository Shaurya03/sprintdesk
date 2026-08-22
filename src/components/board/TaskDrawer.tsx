import { useEffect, useState } from 'react';
import type { Task, User } from '../../types/domain';
import { useBoardStore } from '../../store/boardStore';
import { getCommentsForTask } from '../../services/mockDataSource';

interface TaskDrawerProps {
  task: Task | null;
  users: User[];
  onClose: () => void;
}

export function TaskDrawer({ task, users, onClose }: TaskDrawerProps) {
  const updateTask = useBoardStore((s) => s.updateTask);
  const deleteTask = useBoardStore((s) => s.deleteTask);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Task['priority']>('medium');
  const [assigneeId, setAssigneeId] = useState<number>(0);
  const [comments, setComments] = useState<{ id: number; message: string }[]>([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  useEffect(() => {
    if (!task) return;
    setTitle(task.title);
    setDescription(task.description);
    setPriority(task.priority);
    setAssigneeId(task.assigneeId);
    setConfirmingDelete(false);

    setCommentsLoading(true);
    getCommentsForTask(task.id)
      .then(setComments)
      .finally(() => setCommentsLoading(false));
  }, [task]);

  if (!task) return null;

  function handleSave() {
    if (!task) return;
    updateTask(task.id, { title, description, priority, assigneeId });
    onClose();
  }

  function handleDelete() {
    if (!task) return;
    deleteTask(task.id);
    onClose();
  }

  function handleAddComment() {
    if (!newComment.trim()) return;
    setComments((prev) => [...prev, { id: Date.now(), message: newComment.trim() }]);
    setNewComment('');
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
          <div className="flex flex-col gap-1">
            <label htmlFor="task-title" className="text-sm font-medium text-slate-700">Title</label>
            <input
              id="task-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            />
          </div>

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

          <div className="flex flex-col gap-1">
            <label htmlFor="task-priority" className="text-sm font-medium text-slate-700">Priority</label>
            <select
              id="task-priority"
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
            <label htmlFor="task-assignee" className="text-sm font-medium text-slate-700">Assignee</label>
            <select
              id="task-assignee"
              value={assigneeId}
              onChange={(e) => setAssigneeId(Number(e.target.value))}
              className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            >
              {users.map((u) => (
                <option key={u.id} value={u.id}>{u.name}</option>
              ))}
            </select>
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleSave}
              className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Save changes
            </button>

            {!confirmingDelete ? (
              <button
                onClick={() => setConfirmingDelete(true)}
                className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
              >
                Delete
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-sm text-slate-600">Are you sure?</span>
                <button
                  onClick={handleDelete}
                  className="rounded-md bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-700"
                >
                  Confirm
                </button>
                <button
                  onClick={() => setConfirmingDelete(false)}
                  className="rounded-md px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>

          <hr className="border-slate-200" />

          <div>
            <h3 className="mb-2 text-sm font-semibold text-slate-700">Comments</h3>
            {commentsLoading ? (
              <p className="text-sm text-slate-400">Loading comments…</p>
            ) : (
              <div className="flex flex-col gap-2">
                {comments.map((c) => (
                  <div key={c.id} className="rounded-md bg-slate-50 p-2 text-sm text-slate-700">{c.message}</div>
                ))}
                {comments.length === 0 && <p className="text-sm text-slate-400">No comments yet.</p>}
              </div>
            )}

            <div className="mt-3 flex gap-2">
              <input
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Add a comment…"
                aria-label="Add a comment"
                className="flex-1 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              />
              <button
                onClick={handleAddComment}
                className="rounded-md bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700"
              >
                Post
              </button>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}