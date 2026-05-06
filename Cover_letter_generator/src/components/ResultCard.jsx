export default function ResultCard({ title, children }) {
  return (
    <div className="rounded-2xl border border-slate-700 bg-slate-900/30 p-4">
      <div className="text-sm font-semibold text-slate-200">{title}</div>
      <div className="mt-3 text-sm leading-relaxed text-slate-100 whitespace-pre-wrap">
        {children}
      </div>
    </div>
  );
}
