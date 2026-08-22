interface FullScreenLoaderProps {
  label?: string;
}

export function FullScreenLoader({ label = 'Loading…' }: FullScreenLoaderProps) {
  return (
    <div
      className="flex h-screen w-full flex-col items-center justify-center gap-4 bg-white"
      role="status"
      aria-live="polite"
    >
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-indigo-600" />
      <p className="text-sm text-slate-500">{label}</p>
    </div>
  );
}