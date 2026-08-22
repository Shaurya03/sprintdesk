import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Task, User } from '../../types/domain';

interface TaskCardProps {
  task: Task;
  assignee: User | undefined;
  onOpen: (task: Task) => void;
}

const priorityDot: Record<Task['priority'], string> = {
  low: 'bg-priority-low',
  medium: 'bg-priority-medium',
  high: 'bg-priority-high',
};

export function TaskCard({ task, assignee, onOpen }: TaskCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={() => onOpen(task)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter') onOpen(task);
      }}
      aria-label={`Open task: ${task.title}`}
      className="cursor-grab rounded-md border border-slate-200 bg-white p-3 shadow-sm hover:shadow-md active:cursor-grabbing"
    >
      <div className="mb-2 flex items-center gap-2">
        <span
          className={`h-2 w-2 rounded-full ${priorityDot[task.priority]}`}
          aria-label={`${task.priority} priority`}
        />
        <span className="text-xs uppercase tracking-wide text-slate-400">{task.priority}</span>
      </div>
      <p className="text-sm font-medium text-slate-800">{task.title}</p>
      <div className="mt-3 flex items-center justify-between">
        {assignee && (
          <img
            src={assignee.avatar}
            alt={assignee.name}
            title={assignee.name}
            className="h-6 w-6 rounded-full"
          />
        )}
        <span className="text-xs text-slate-400">
          {new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
        </span>
      </div>
    </div>
  );
}