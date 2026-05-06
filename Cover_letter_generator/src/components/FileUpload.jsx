export default function FileUpload({ label, accept, file, onChange, helper }) {
  return (
    <div className="rounded-2xl border border-slate-700 bg-slate-900/30 p-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-sm font-semibold text-slate-200">{label}</div>
          {helper ? (
            <div className="mt-1 text-xs text-slate-400">{helper}</div>
          ) : null}
        </div>
        {file ? (
          <div className="text-xs text-slate-200">
            <span className="rounded-lg bg-indigo-500/15 px-2 py-1 text-indigo-200 border border-indigo-500/30">
              {file.name}
            </span>
          </div>
        ) : null}
      </div>

      <input
        className="mt-3 block w-full cursor-pointer rounded-xl border border-slate-700 bg-slate-950/30 px-3 py-2 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-600 file:px-3 file:py-1 file:text-sm file:font-semibold file:text-white hover:file:bg-indigo-500"
        type="file"
        accept={accept}
        onChange={(e) => {
          const f = e.target.files?.[0];
          onChange(f ?? null);
        }}
      />
    </div>
  );
}
