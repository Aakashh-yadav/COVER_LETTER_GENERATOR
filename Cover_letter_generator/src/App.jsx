import { useMemo, useState } from "react";
import TextAreaInput from "./components/TextAreaInput.jsx";
import FileUpload from "./components/FileUpload.jsx";
import PrimaryButton from "./components/PrimaryButton.jsx";
import Spinner from "./components/Spinner.jsx";
import ResultCard from "./components/ResultCard.jsx";
import { parseResumeFile } from "./lib/fileParsers.js";
import { generateCoverLetter } from "./lib/coverLetterGenerator.js";

function downloadText(filename, text) {
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export default function App() {
  const [applicantName, setApplicantName] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [resumeFile, setResumeFile] = useState(null);

  const [isParsing, setIsParsing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const [error, setError] = useState("");
  const [coverLetter, setCoverLetter] = useState("");
  const [highlights, setHighlights] = useState([]);
  const [role, setRole] = useState("");

  const canGenerate = useMemo(() => {
    return jobDescription.trim().length > 0 && resumeFile;
  }, [jobDescription, resumeFile]);

  async function handleGenerate() {
    setError("");
    setCoverLetter("");
    setHighlights([]);
    setRole("");

    if (!jobDescription.trim()) {
      setError("Please paste the Job Description.");
      return;
    }

    if (!resumeFile) {
      setError("Please upload your resume (PDF or TXT).");
      return;
    }

    try {
      setIsParsing(true);
      const resumeText = await parseResumeFile(resumeFile);
      setIsParsing(false);

      setIsGenerating(true);
      const result = generateCoverLetter({
        jobDescription,
        resumeText,
        applicantName: applicantName.trim() ? applicantName.trim() : undefined,
      });

      setCoverLetter(result.coverLetter);
      setHighlights(result.highlights);
      setRole(result.role);
      setIsGenerating(false);
    } catch (e) {
      setIsParsing(false);
      setIsGenerating(false);
      setError(
        e?.message ? String(e.message) : "Failed to generate cover letter.",
      );
    }
  }

  return (
    <div className="min-h-screen">
      <header className="mx-auto max-w-6xl px-4 py-10">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/25 bg-indigo-500/10 px-4 py-2">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-indigo-400" />
              <span className="text-xs font-semibold tracking-wide text-indigo-200">
                Cover Letter Generator
              </span>
            </div>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white md:text-4xl">
              Paste your JS/JD text + upload resume → generate a tailored cover
              letter
            </h1>
            <p className="mt-3 max-w-2xl text-sm text-slate-300">
              This demo uses client-side parsing + heuristic matching (no
              server). Upload a PDF resume to extract text, then generate.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-700 bg-slate-900/30 p-4">
            <div className="text-xs font-semibold text-slate-300">
              What you’ll get
            </div>
            <div className="mt-2 grid gap-2 text-sm text-slate-200">
              <div className="flex gap-2">
                <span className="mt-1 h-2 w-2 rounded-full bg-emerald-400" />
                <span>Tailored letter structure</span>
              </div>
              <div className="flex gap-2">
                <span className="mt-1 h-2 w-2 rounded-full bg-emerald-400" />
                <span>Matched keyword highlights</span>
              </div>
              <div className="flex gap-2">
                <span className="mt-1 h-2 w-2 rounded-full bg-emerald-400" />
                <span>Copy + download as .txt</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-16">
        {error ? (
          <div className="mb-6 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-100">
            <div className="font-semibold">Error</div>
            <div className="mt-1">{error}</div>
          </div>
        ) : null}

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="space-y-6">
            <div className="rounded-2xl border border-slate-700 bg-slate-900/30 p-5">
              <div className="text-sm font-semibold text-slate-200">Inputs</div>
              <div className="mt-4 grid gap-4">
                <label className="block">
                  <span className="text-sm font-semibold text-slate-200">
                    Applicant Name (optional)
                  </span>
                  <input
                    className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-900/40 p-3 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    value={applicantName}
                    onChange={(e) => setApplicantName(e.target.value)}
                    placeholder="e.g., Yadav"
                    type="text"
                  />
                </label>

                <TextAreaInput
                  label="Job Description"
                  value={jobDescription}
                  onChange={setJobDescription}
                  placeholder="Paste the job description here..."
                  hint="Tip: paste the main responsibilities + requirements"
                  rows={10}
                />

                <FileUpload
                  label="Resume (PDF or TXT)"
                  accept=".pdf,.txt,application/pdf,text/plain"
                  file={resumeFile}
                  onChange={setResumeFile}
                  helper="PDF will be parsed in the browser to extract text"
                />

                <div className="grid gap-3 sm:grid-cols-2">
                  <PrimaryButton
                    onClick={handleGenerate}
                    disabled={!canGenerate || isParsing || isGenerating}
                  >
                    {isParsing ? (
                      <Spinner label="Parsing resume..." />
                    ) : isGenerating ? (
                      <Spinner label="Generating..." />
                    ) : (
                      "Generate Cover Letter"
                    )}
                  </PrimaryButton>

                  <button
                    type="button"
                    onClick={() => {
                      setCoverLetter("");
                      setHighlights([]);
                      setRole("");
                      setError("");
                    }}
                    className="inline-flex w-full items-center justify-center rounded-xl border border-slate-700 bg-slate-900/30 px-4 py-3 text-sm font-semibold text-slate-200 transition hover:bg-slate-900 disabled:opacity-60"
                    disabled={isParsing || isGenerating}
                  >
                    Reset
                  </button>
                </div>

                <div className="rounded-2xl border border-slate-700 bg-slate-950/20 p-4">
                  <div className="text-xs font-semibold text-slate-300">
                    Matched highlights
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {highlights.length ? (
                      highlights.map((h) => (
                        <span
                          key={h}
                          className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs text-indigo-200"
                        >
                          {h}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-slate-400">
                        Generate to see matching keywords.
                      </span>
                    )}
                  </div>
                  {role ? (
                    <div className="mt-3 text-xs text-slate-300">
                      Role detected: {role}
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          </section>

          <section className="space-y-6">
            <div className="rounded-2xl border border-slate-700 bg-slate-900/30 p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-sm font-semibold text-slate-200">
                    Cover Letter Output
                  </div>
                  <div className="mt-1 text-xs text-slate-400">
                    Generated letter will appear here.
                  </div>
                </div>
                {coverLetter ? (
                  <div className="text-xs text-slate-400">Ready</div>
                ) : (
                  <div className="text-xs text-slate-400">Waiting</div>
                )}
              </div>

              <div className="mt-4">
                <ResultCard
                  title={coverLetter ? "Tailored letter" : "No output yet"}
                >
                  {coverLetter
                    ? coverLetter
                    : "Fill the inputs and click Generate."}
                </ResultCard>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  disabled={!coverLetter}
                  onClick={() => {
                    if (!coverLetter) return;
                    navigator.clipboard.writeText(coverLetter);
                  }}
                  className="inline-flex items-center justify-center rounded-xl bg-emerald-500/15 px-4 py-3 text-sm font-semibold text-emerald-200 border border-emerald-500/25 hover:bg-emerald-500/20 disabled:opacity-60"
                >
                  Copy
                </button>

                <button
                  type="button"
                  disabled={!coverLetter}
                  onClick={() => {
                    if (!coverLetter) return;
                    const safeName = (applicantName || "cover-letter")
                      .trim()
                      .replace(/\s+/g, "-")
                      .toLowerCase();
                    downloadText(`${safeName}-cover-letter.txt`, coverLetter);
                  }}
                  className="inline-flex items-center justify-center rounded-xl bg-indigo-500/15 px-4 py-3 text-sm font-semibold text-indigo-200 border border-indigo-500/25 hover:bg-indigo-500/20 disabled:opacity-60"
                >
                  Download .txt
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-700 bg-slate-900/30 p-5">
              <div className="text-sm font-semibold text-slate-200">
                How it matches
              </div>
              <ul className="mt-3 list-disc pl-5 text-sm text-slate-300">
                <li>
                  Extract resume text from your uploaded PDF (client-side).
                </li>
                <li>
                  Extract JD keywords and keep the ones that also appear in your
                  resume.
                </li>
                <li>Insert those into a cover letter template.</li>
              </ul>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
