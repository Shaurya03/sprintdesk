import { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { useBoardStore } from '../store/boardStore';
import { useSprintsQuery } from '../hooks/useTasksQuery';

const STATUS_COLORS: Record<string, string> = {
  backlog: '#94a3b8',
  'in-progress': '#3b82f6',
  review: '#f59e0b',
  done: '#22c55e',
};

const STATUS_LABELS: Record<string, string> = {
  backlog: 'Backlog',
  'in-progress': 'In Progress',
  review: 'Review',
  done: 'Done',
};

export function AnalyticsPage() {
  const tasks = useBoardStore((s) => s.tasks);
  const { data: sprints = [] } = useSprintsQuery();

  const velocityData = useMemo(() => {
    return sprints.map((sprint) => ({
      name: sprint.name,
      completed: tasks.filter((t) => t.sprintId === sprint.id && t.status === 'done').length,
    }));
  }, [sprints, tasks]);

  const statusData = useMemo(() => {
    const counts: Record<string, number> = { backlog: 0, 'in-progress': 0, review: 0, done: 0 };
    for (const task of tasks) {
      counts[task.status] = (counts[task.status] ?? 0) + 1;
    }
    return Object.entries(counts).map(([status, value]) => ({
      name: STATUS_LABELS[status],
      value,
      color: STATUS_COLORS[status],
    }));
  }, [tasks]);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Analytics</h1>
        <p className="text-sm text-slate-500">Live charts derived from the current board state.</p>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="text-sm font-semibold text-slate-800">Sprint Velocity</h2>
        <p className="mb-2 text-xs text-slate-500">Completed tasks per sprint</p>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={velocityData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
            <Tooltip />
            <Bar dataKey="completed" fill="#6366f1" radius={[4, 4, 0, 0]} isAnimationActive />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="text-sm font-semibold text-slate-800">Task Status Distribution</h2>
        <p className="mb-2 text-xs text-slate-500">Where tasks currently sit on the board</p>
        <ResponsiveContainer width="100%" height={280}>
          <PieChart>
            <Pie
              data={statusData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={90}
              isAnimationActive
              label={(entry) => `${entry.name}: ${entry.value}`}
            >
              {statusData.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}