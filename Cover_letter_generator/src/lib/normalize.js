export function normalizeText(input) {
  return String(input ?? "")
    .replace(/\r\n/g, "\n")
    .replace(/\t/g, " ")
    .replace(/[^\w\s\-+./@#&]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function splitWords(text) {
  const normalized = normalizeText(text);
  if (!normalized) return [];
  return normalized
    .toLowerCase()
    .split(" ")
    .map((w) => w.trim())
    .filter(Boolean);
}

const STOPWORDS = new Set([
  "a",
  "an",
  "and",
  "are",
  "as",
  "at",
  "be",
  "but",
  "by",
  "for",
  "from",
  "has",
  "have",
  "he",
  "her",
  "his",
  "i",
  "if",
  "in",
  "into",
  "is",
  "it",
  "its",
  "me",
  "my",
  "not",
  "of",
  "on",
  "or",
  "our",
  "she",
  "so",
  "that",
  "the",
  "their",
  "them",
  "then",
  "there",
  "these",
  "they",
  "this",
  "to",
  "us",
  "was",
  "we",
  "were",
  "what",
  "when",
  "where",
  "which",
  "who",
  "will",
  "with",
  "you",
  "your",
  "could",
  "should",
  "would",
]);

export function buildKeywordFrequency(text) {
  const words = splitWords(text);
  const freq = new Map();
  for (const w of words) {
    if (w.length < 3) continue;
    if (STOPWORDS.has(w)) continue;
    freq.set(w, (freq.get(w) ?? 0) + 1);
  }
  return freq;
}

export function topKeywords(text, { limit = 18 } = {}) {
  const freq = buildKeywordFrequency(text);
  return [...freq.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([k]) => k);
}

export function overlapScore(jdText, resumeText, candidates) {
  const resumeWords = new Set(splitWords(resumeText));
  const jdWords = new Set(splitWords(jdText));
  let score = 0;
  for (const c of candidates) {
    const lc = c.toLowerCase();
    if (jdWords.has(lc) && resumeWords.has(lc)) score += 1;
  }
  return score;
}
