import { normalizeText } from "./normalize";

export async function readTextFile(file) {
  const text = await file.text();
  return normalizeText(text);
}

export async function parsePdfText(file) {
  // pdfjs-dist works in the browser.
  // Note: pdfjs-dist must be added as a dependency.
  const { getDocument, GlobalWorkerOptions } = await import("pdfjs-dist");
  const workerModule = await import("pdfjs-dist/build/pdf.worker.mjs");

  // pdfjs expects `workerSrc` to be a string/URL.
  // In Vite, the most reliable approach is to use the worker build as a URL.
  // Importing the worker module sometimes yields an object/function in production.
  // So we set workerSrc to the public path for the worker asset.
  // Note: this requires pdfjs-dist to be bundled by Vite.
  GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/build/pdf.worker.mjs",
    import.meta.url,
  ).toString();

  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = getDocument({ data: arrayBuffer });
  const pdf = await loadingTask.promise;

  let fullText = "";
  const numPages = pdf.numPages;
  for (let pageNum = 1; pageNum <= numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const content = await page.getTextContent();
    const pageText = (content.items || []).map((it) => it.str).join(" ");
    fullText += pageText + "\n";
  }

  return normalizeText(fullText);
}

export async function parseResumeFile(file) {
  if (!file) throw new Error("No file provided");
  const name = file.name.toLowerCase();

  if (name.endsWith(".txt") || file.type.startsWith("text/")) {
    return await readTextFile(file);
  }

  if (name.endsWith(".pdf") || file.type === "application/pdf") {
    return await parsePdfText(file);
  }

  // DOCX parsing requires an additional dependency.
  // For now, fail gracefully.
  if (name.endsWith(".docx")) {
    throw new Error(
      "DOCX parsing is not enabled yet. Please upload a PDF or TXT resume.",
    );
  }

  throw new Error("Unsupported resume file type. Please upload a PDF or TXT.");
}
