export default function Spinner({ label = "Working..." }) {
  return (
    <div className="inline-flex items-center gap-2">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-500" />
      <span className="text-sm text-slate-200">{label}</span>
    </div>
  );
}
