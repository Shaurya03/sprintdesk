import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTasksQuery } from '../hooks/useTasksQuery';
import { useBoardStore } from '../store/boardStore';
import { Skeleton } from '../components/ui/Skeleton';
import { DataTable, type DataTableColumn } from '../components/ui/DataTable';
import type { Task } from '../types/domain';

const taskColumns: DataTableColumn<Task>[] = [
  { key: 'title', header: 'Title', render: (task) => task.title },
  {
    key: 'status',
    header: 'Status',
    render: (task) => <span className="capitalize">{task.status.replace('-', ' ')}</span>,
  },
  {
    key: 'priority',
    header: 'Priority',
    render: (task) => <span className="capitalize">{task.priority}</span>,
  },
  {
    key: 'dueDate',
    header: 'Due date',
    render: (task) => new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
  },
];

export function DashboardPage() {
  const { data: initialTasks, isLoading } = useTasksQuery();
  const setInitialTasks = useBoardStore((s) => s.setInitialTasks);
  const tasks = useBoardStore((s) => s.tasks);

  useEffect(() => {
    if (initialTasks) setInitialTasks(initialTasks);
  }, [initialTasks, setInitialTasks]);

  const counts = {
    backlog: tasks.filter((t) => t.status === 'backlog').length,
    'in-progress': tasks.filter((t) => t.status === 'in-progress').length,
    review: tasks.filter((t) => t.status === 'review').length,
    done: tasks.filter((t) => t.status === 'done').length,
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-24" />
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Sprint Overview</h1>
        <p className="text-sm text-slate-500">A snapshot of where your current sprint stands.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <SummaryCard label="Backlog" value={counts.backlog} color="bg-slate-100" />
        <SummaryCard label="In Progress" value={counts['in-progress']} color="bg-blue-50" />
        <SummaryCard label="Review" value={counts.review} color="bg-amber-50" />
        <SummaryCard label="Done" value={counts.done} color="bg-green-50" />
      </div>

      <div className="flex gap-3">
        <Link
          to="/board"
          className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          Go to Board
        </Link>
        <Link
          to="/analytics"
          className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          View Analytics
        </Link>
      </div>

      <div>
        <h2 className="mb-2 text-lg font-semibold text-slate-900">All Tasks</h2>
        <DataTable columns={taskColumns} data={tasks} getRowKey={(task) => task.id} emptyMessage="No tasks yet." />
      </div>
    </div>
  );
}

function SummaryCard({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className={`rounded-lg p-4 ${color}`}>
      <p className="text-2xl font-bold text-slate-900">{value}</p>
      <p className="text-sm text-slate-600">{label}</p>
    </div>
  );
}